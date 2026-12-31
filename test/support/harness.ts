/**
 * A faithful fake of the OpenCode host, for the plugin's own tests.
 *
 * The real code runs: `assertHost`, `readSkills`, `registerSkills`, `registerAccounts`, the provider,
 * `createHandlers` and `register` (doors 1-3). Only OpenCode is faked: `ctx.mcp`, `ctx.skill`, `ctx.tool.list()`,
 * `ctx.integration.connection.active`, the agent rules and the RPC registration. The fake MCP transport answers the way
 * Ashby's server does: the recorded `list_interviews` envelope, its request/answer shape, and its own `Tool.Error` for
 * a rate limit, a provider failure or a permission refusal. A test never fakes the plugin's own code.
 */
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { evaluate, type PermissionRule, toolAction } from "@we-the-rebel-alliance/plugin-contract/access"
import {
  type AccountProfile,
  type AccountSignal,
  accountName,
  accountStatuses,
  accountsOf,
  createQuietSurface,
  hasConnectedAccount,
  type QuietSurface,
} from "@we-the-rebel-alliance/plugin-contract/accounts"
import { createHostExecution, openExecutionJournal } from "@we-the-rebel-alliance/plugin-contract/execution"
import type { Manifest } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { assertHost, createHostRegistration } from "@we-the-rebel-alliance/plugin-contract/register"
import { accountDetailsFor, registerAshbyAccounts } from "../../src/accounts.ts"
import { createHandlers } from "../../src/handlers/index.ts"
import { signalOf } from "../../src/handlers/status.ts"
import { manifest as installed } from "../../src/manifest.ts"
import { createApiClient } from "../../src/provider/api.ts"
import { createProvider, serverConfig } from "../../src/provider/index.ts"
import { revokeAlias } from "../../src/revoke.ts"
import { readSkills, registerSkills } from "../../src/skills.ts"
import { createWorkspace } from "../../src/workspace.ts"

/** One interview as Ashby's `list_interviews` answers it: the shape the reader was written against. */
export interface InterviewRecord {
  readonly interviewEventId: string
  readonly interviewTitle?: string
  readonly jobTitle?: string
  readonly startTime: string
  readonly status?: string
  readonly applicationId?: string
  readonly candidate?: { readonly id?: string; readonly name?: string; readonly email?: string; readonly phone?: string }
  readonly interviewers?: readonly { readonly id?: string; readonly name?: string; readonly email?: string }[]
  readonly url?: string
  readonly feedback?: string
  readonly transcript?: string
}

/** How a fake account's `list_interviews` fails, when it does. */
type Failure = "rate-limit" | "unavailable" | "permission" | "empty" | "text"

/** The tools Ashby's MCP server lists to a signed-in account, as `test/unit/ashby-tools.json` records them. */
const ASHBY_TOOLS: readonly string[] = [
  "add_note_to_candidate",
  "change_application_stage",
  "consider_candidate_for_job",
  "create_ai_interviewer",
  "create_ai_interviewer_version",
  "create_candidate",
  "describe_object_fields",
  "filter_records",
  "get_ai_interviewer_details",
  "get_ai_screening_interview_analytics",
  "get_ai_screening_interview_results",
  "get_candidate",
  "get_interview_details",
  "get_interview_plan",
  "get_job_pipeline",
  "get_pending_tasks",
  "get_record_details",
  "get_submitted_feedback",
  "list_interviews",
  "search_records_by_name",
  "submit_mcp_feedback",
  "update_ai_interviewer_outline",
]

/** One alias's fake server and its answer. */
export interface HarnessAccount {
  /** The host's server state; `missing` means `registerAccounts` set it but the host does not list it. */
  readonly status?: "connected" | "pending" | "disabled" | "failed" | "needs_auth" | "missing" | undefined
  readonly reason?: string | undefined
  /** The active sign-in; `null` means the server has no credential. */
  readonly credential?: { readonly id: string; readonly label: string } | null | undefined
  readonly interviews?: readonly InterviewRecord[] | undefined
  /** `false` makes a connected server list no `list_interviews` at all. */
  readonly listTool?: boolean | undefined
  /** Replace `list_interviews`' answer for the found interviews. */
  readonly answer?: ((found: readonly InterviewRecord[], input: Readonly<Record<string, unknown>>) => unknown) | undefined
  /**
   * Extra MCP tools this alias's server lists, each with the answer it gives: a fixed value, or a function of the call's
   * input for a tool whose answer depends on what it was asked, such as `get_job_pipeline` with its `jobIds`.
   */
  readonly tools?: Readonly<Record<string, unknown | ((input: Readonly<Record<string, unknown>>) => unknown | Promise<unknown>)>> | undefined
  /** Optional live input schemas advertised for individual MCP tools. */
  readonly toolSchemas?: Readonly<Record<string, Readonly<Record<string, unknown>>>> | undefined
  /** Tools this alias's server does not list, though the plugin may ask for them. */
  readonly absentTools?: readonly string[] | undefined
  readonly fail?: Failure | undefined
  /** The message a `text` answer carries, or a failure's own line. */
  readonly message?: string | undefined
  /** How many interviews one `list_interviews` call returns; more than that is marked truncated. */
  readonly cap?: number | undefined
}

interface HarnessOptions {
  readonly accounts?: Readonly<Record<string, HarnessAccount>> | undefined
  readonly options?: Readonly<Record<string, unknown>> | undefined
  readonly now?: number | undefined
  /** A second agent whose own `* allow` comes after the generated rules, so status names it. */
  readonly looseAgent?: boolean | undefined
  /** Make `ctx.agent.list()` throw, so status's unguarded-agent read is unknown. */
  readonly agentListThrows?: boolean | undefined
  /** The fake Ashby public API, one answer set for every alias. */
  readonly api?: HarnessApi | undefined
  /** The email OpenCode's sign-in reports per alias, as a hosted sign-in label does; a status page never shows it. */
  readonly emails?: Readonly<Record<string, string | undefined>> | undefined
  /** The environment the workspace reads a key from, instead of the process's own. */
  readonly env?: Readonly<Record<string, string | undefined>> | undefined
  /** The OpenCode host version the fake context reports; 2.6.7 unless a test is proving a refusal. */
  readonly hostVersion?: string | undefined
  /** Answer an ask with an allow, as a person clicking yes does; the default declines. */
  readonly answerAsks?: boolean | undefined
  /** Reuse a directory for the durable execution journal, so a fresh harness can replay plans after a restart. */
  readonly executionDirectory?: string | undefined
  /** Reuse host storage across a restart, so dynamic account records survive a fresh harness. */
  readonly storage?: Map<string, unknown> | undefined
}

/** One recorded call the fake MCP server received. */
interface RecordedCall {
  readonly alias: string
  readonly tool: string
  /** The request id the fake MCP transport assigned this call; an error's line carries it, as a support ticket would. */
  readonly request: string
  readonly input: Readonly<Record<string, unknown>>
}

/** One recorded call the fake Ashby public API received. */
export interface RecordedApiCall {
  readonly method: string
  readonly args: Readonly<Record<string, unknown>>
  /** The `Authorization` header as the fake saw it, so a test can prove the key never travels outside it. */
  readonly authorization: string
  /** The `X-On-Behalf-Of` value the fake saw, or undefined when the call carried none. */
  readonly onBehalfOf: string | undefined
}

/** One alias's fake Ashby public API answers: the form, the users and the submission. */
/** One API list answer: a plain results array, or a page with its continuation flags. */
export type HarnessApiList = readonly unknown[] | { readonly results: readonly unknown[]; readonly moreDataAvailable?: boolean; readonly nextCursor?: string }

export interface HarnessApi {
  /** The form `feedbackFormDefinition.info` answers, or `"refuse"` for an authorisation failure. */
  readonly form?: unknown
  /** The `user.search` results, keyed by email; a miss answers an empty list. */
  readonly users?: Readonly<Record<string, { readonly id: string; readonly firstName?: string; readonly lastName?: string }>> | undefined
  /** The `applicationFeedback.submit` answer, `"refuse"`, or a scripted handler that may apply an effect before failing. */
  readonly submit?:
    | unknown
    | ((
        args: Readonly<Record<string, unknown>>,
        call: { readonly authorization: string; readonly onBehalfOf: string | undefined },
      ) => unknown | Promise<unknown>)
  /** The `candidate.list` answer. */
  readonly candidates?: HarnessApiList | undefined
  /** The `job.list` answer. */
  readonly jobs?: HarnessApiList | undefined
  /** The `feedbackFormDefinition.list` answer. */
  readonly forms?: HarnessApiList | undefined
  /** Make one method answer a given HTTP status and body instead. */
  readonly failures?: Readonly<Record<string, { readonly status: number; readonly body: unknown }>> | undefined
}

/** What `callTool` answers: the door's value, or its refusal code and message. */
export type CallAnswer = { readonly ok: true; readonly output: unknown } | { readonly ok: false; readonly code: string; readonly message: string }

/** A tool `register` added, as the fake editor captured it. */
interface CapturedTool {
  readonly name: string
  execute(
    input: unknown,
    context: {
      readonly sessionID: string
      readonly agent: string
      readonly messageID: string
      readonly id: string
      readonly signal: AbortSignal
      readonly progress: (update?: Readonly<Record<string, unknown>>) => Promise<void>
    },
  ): Promise<{ readonly output: unknown; readonly content: string }>
}

export interface Harness {
  readonly manifest: Manifest
  readonly tools: readonly CapturedTool[]
  readonly skillIds: readonly string[]
  readonly serverConfigs: Readonly<Record<string, unknown>>
  readonly calls: readonly RecordedCall[]
  /** Every call the fake Ashby public API received, in order. */
  readonly apiCalls: readonly RecordedApiCall[]
  /** Every bus nudge the plugin emitted through the host's RPC event emitter, in order. */
  readonly emitted: readonly { readonly name: string; readonly data: Readonly<Record<string, unknown>> }[]
  callTool(method: string, input: unknown, options?: { readonly signal?: AbortSignal }): Promise<CallAnswer>
  callsOf(alias: string): readonly RecordedCall[]
  /** Change one alias's host state after setup, as the host does when a sign-in finishes or lapses. */
  setServerState(alias: string, state: NonNullable<HarnessAccount["status"]>): void
  /** Replace one alias's active sign-in credential after setup, as the host does when an account is swapped. */
  setCredential(alias: string, credential: { readonly id: string; readonly label: string } | null): void
  /** Revoke one alias's cached per-alias state without affecting other aliases. */
  revokeAlias(alias: string): Promise<void>
  /** Every connection status the plugin reported, in order, so a revoke is visible where the host sees it. */
  readonly statuses: readonly { readonly integrationID: string; readonly status?: { readonly status: string; readonly message?: string } }[]
  dispose(): Promise<void>
}

const toolError = (message: string, cause?: Error): Error => {
  const error = new Error(message) as Error & { _tag?: string; error?: unknown }
  error._tag = "Tool.Error"
  if (cause !== undefined) error.error = cause
  return error
}

const iso = (value: unknown): string => new Date(Date.parse(String(value))).toISOString()

/** The recorded envelope around `found`, echoing the window asked for. */
function envelope(found: readonly InterviewRecord[], input: Readonly<Record<string, unknown>>, extra: Record<string, unknown> = {}): unknown {
  return {
    data: {
      interviews: found,
      returnedCount: found.length,
      truncated: false,
      onOrAfterDate: iso(input["onOrAfterDate"]),
      onOrBeforeDate: iso(input["onOrBeforeDate"]),
      message: found.length === 0 ? "No interviews found." : `Found ${found.length} interviews.`,
      ...extra,
    },
  }
}

/** Start the plugin against the fake host. */
export async function startHarness(options: HarnessOptions = {}): Promise<Harness> {
  const manifest = installed
  const entries = Object.entries(options.accounts ?? { work: {}, personal: {} })
  const pluginOptions: Record<string, unknown> = options.options ?? { access: "all", accounts: Object.fromEntries(entries.map(([alias]) => [alias, {}])) }
  const fixedNow = options.now ?? Date.now()

  const accounts = new Map<string, HarnessAccount>(entries)
  const servers: { name: string; alias: string; state: NonNullable<HarnessAccount["status"]>; reason?: string; integrationID: string; config: unknown }[] = []
  const credentials = new Map<string, { id: string; label: string }>()
  /** Every connection status the plugin reported, in order, so a revoke is visible where the host sees it. */
  const statuses: { integrationID: string; status?: { status: string; message?: string } }[] = []
  const calls: RecordedCall[] = []
  let requests = 0
  const requestId = (tool: string) => {
    requests += 1
    return `req_ashby_${String(requests).padStart(4, "0")}_${tool}`
  }
  const skillIds: string[] = []
  const storageMap = options.storage ?? new Map<string, unknown>()
  const aliasFromServerName = (name: string): string =>
    name === manifest.plugin.name ? "default" : name.startsWith(`${manifest.plugin.name}-`) ? name.slice(manifest.plugin.name.length + 1) : "default"
  const agents: { id: string; permissions: PermissionRule[] }[] = [
    { id: "build", permissions: [{ action: "*", resource: "*", effect: "allow" }] },
    { id: "plan", permissions: [{ action: "*", resource: "*", effect: "allow" }] },
    ...(options.looseAgent === true
      ? [
          {
            id: "loose",
            permissions: [{ action: "*", resource: "*", effect: "allow" } as PermissionRule, { action: "*", resource: "*", effect: "allow" } as PermissionRule],
          },
        ]
      : []),
  ]
  const sessions = new Map<string, { agent: string; permissions: readonly PermissionRule[] }>()
  const tools: CapturedTool[] = []
  const apiCalls: RecordedApiCall[] = []
  const emitted: { readonly name: string; readonly data: Readonly<Record<string, unknown>> }[] = []
  let disposed = false

  const accountOf = (alias: string): HarnessAccount => accounts.get(alias) ?? {}

  const serverOf = (name: string) => servers.find((server) => server.name === name)

  /** The fake Ashby public API: one fetch that answers a method's `results`, or a scripted failure. */
  const fakeFetch = (async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const method = String(input).replace("https://api.ashbyhq.com/", "")
    const headers = new Headers(init?.headers ?? {})
    const args = typeof init?.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : {}
    const onBehalf = headers.get("X-On-Behalf-Of") ?? undefined
    apiCalls.push({ method, args, authorization: headers.get("Authorization") ?? "", onBehalfOf: onBehalf })
    const api = options.api ?? {}
    const failure = api.failures?.[method]
    if (failure !== undefined) return new Response(JSON.stringify(failure.body), { status: failure.status })
    if (method === "user.search") {
      const email = String(args["email"] ?? "")
      const match = api.users?.[email]
      return new Response(JSON.stringify({ success: true, results: match === undefined ? [] : [match] }), { status: 200 })
    }
    if (method === "feedbackFormDefinition.info") {
      if (api.form === "refuse")
        return new Response(JSON.stringify({ success: false, errorInfo: { code: "unauthorized", message: "Invalid API key" } }), { status: 401 })
      return new Response(JSON.stringify({ success: true, results: api.form }), { status: 200 })
    }
    if (method === "applicationFeedback.submit") {
      if (api.submit === "refuse")
        return new Response(JSON.stringify({ success: false, errorInfo: { code: "unauthorized", message: "Invalid API key" } }), { status: 401 })
      const results =
        typeof api.submit === "function"
          ? await (
              api.submit as (
                args: Readonly<Record<string, unknown>>,
                call: { readonly authorization: string; readonly onBehalfOf: string | undefined },
              ) => unknown
            )(args, { authorization: headers.get("Authorization") ?? "", onBehalfOf: onBehalf })
          : api.submit
      return new Response(JSON.stringify({ success: true, results }), { status: 200 })
    }
    const listAnswer = (value: HarnessApiList | undefined) => {
      const isArray = (candidate: HarnessApiList | undefined): candidate is readonly unknown[] => Array.isArray(candidate)
      const page: { readonly results: readonly unknown[]; readonly moreDataAvailable?: boolean; readonly nextCursor?: string } | undefined = isArray(value)
        ? { results: value, moreDataAvailable: false }
        : value
      return new Response(
        JSON.stringify({
          success: true,
          results: page?.results ?? [],
          ...(page?.moreDataAvailable === undefined ? {} : { moreDataAvailable: page.moreDataAvailable }),
          ...(page?.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
        }),
        { status: 200 },
      )
    }
    if (method === "candidate.list") return listAnswer(api.candidates)
    if (method === "job.list") return listAnswer(api.jobs)
    if (method === "feedbackFormDefinition.list") return listAnswer(api.forms)
    return new Response(JSON.stringify({ success: false, errorInfo: { code: "not_found", message: `${method} is not scripted` } }), { status: 404 })
  }) as typeof fetch

  const answerFor = (alias: string, request: string, input: Readonly<Record<string, unknown>>): { readonly output?: unknown; readonly content?: unknown } => {
    const account = accountOf(alias)
    if (account.fail === "empty") return {}
    if (account.fail === "text") return { content: [{ type: "text", text: account.message ?? "" }] }
    if (account.fail === "rate-limit")
      throw toolError(account.message ?? `Rate limit exceeded: too many requests, try again in 60 seconds (request ${request})`)
    if (account.fail === "unavailable") throw toolError(account.message ?? `Ashby had an internal error (request ${request})`)
    if (account.fail === "permission") throw toolError(account.message ?? `Permission denied for this Ashby account (request ${request})`, new Error("blocked"))
    const from = Date.parse(String(input["onOrAfterDate"]))
    const to = Date.parse(String(input["onOrBeforeDate"]))
    const found = (account.interviews ?? []).filter((interview) => {
      const at = Date.parse(interview.startTime)
      return at >= from && at <= to
    })
    const cap = account.cap ?? found.length
    const listed = found.slice(0, cap)
    if (account.answer !== undefined) return { output: account.answer(listed, input) }
    return { output: envelope(listed, input, { truncated: found.length > listed.length }) }
  }

  /** The tool list this server offers: Ashby's own 22 tools, less any the account says are absent. */
  const toolNames = (account: HarnessAccount): string[] => {
    const names = account.listTool === false ? [] : [...ASHBY_TOOLS]
    for (const tool of Object.keys(account.tools ?? {})) if (!names.includes(tool)) names.push(tool)
    return names.filter((name) => !(account.absentTools ?? []).includes(name))
  }

  const allTools = () => {
    const list: { id: string; server: string; alias: string; tool: string }[] = []
    for (const server of servers) {
      if (server.state !== "connected") continue
      const account = accountOf(server.alias)
      for (const tool of toolNames(account)) {
        list.push({ id: toolAction(server.name, tool), server: server.name, alias: server.alias, tool })
      }
    }
    return list
  }

  const context: any = {
    app: { version: options.hostVersion ?? "2.6.7" },
    options: pluginOptions,
    storage: {
      async get(key: string) {
        return storageMap.get(key)
      },
      async set(key: string, value: unknown) {
        storageMap.set(key, value)
      },
    },
    mcp: {
      async reload() {},
      async list() {
        return {
          data: servers
            .filter((server) => server.state !== "missing")
            .map((server) => ({
              name: server.name,
              status: server.state === "failed" ? { status: "failed", error: server.reason ?? "connection failed" } : { status: server.state },
              integrationID: server.integrationID,
            })),
        }
      },
      async transform(callback: (editor: unknown) => void) {
        callback({
          list: () => servers.map((server) => [server.name, server.config] as const),
          get: (name: string) => serverOf(name)?.config,
          set: (name: string, config: unknown) => {
            const alias = aliasFromServerName(name)
            const held = accountOf(alias)
            const state = held.status ?? "connected"
            const record = { name, alias, state, config, integrationID: name, ...(held.reason === undefined ? {} : { reason: held.reason }) }
            const index = servers.findIndex((server) => server.name === name)
            if (index === -1) servers.push(record)
            else servers[index] = record
            if (state !== "missing") {
              credentials.set(
                name,
                held.credential === null
                  ? { id: "", label: "" }
                  : (held.credential ?? { id: `cred-${alias}`, label: alias === "default" ? "Ashby sign-in" : `Ashby (${alias})` }),
              )
            }
          },
          update: () => undefined,
          remove: (name: string) => {
            const index = servers.findIndex((server) => server.name === name)
            if (index !== -1) servers.splice(index, 1)
            credentials.delete(name)
          },
        })
        return { async dispose() {} }
      },
    },
    integration: {
      async reload() {},
      connection: {
        async active(integrationID: string) {
          const server = servers.find((entry) => entry.integrationID === integrationID)
          if (server === undefined) return undefined
          const held = credentials.get(server.name)
          if (held === undefined || held.id === "") return undefined
          return { type: "credential" as const, id: held.id, label: held.label, method: "oauth" as const }
        },
        /** Record every status the plugin reports on a connection, so a revoke can be seen where the host sees it. */
        async status(input: { readonly integrationID: string; readonly status?: { readonly status: string; readonly message?: string } }) {
          statuses.push({ integrationID: input.integrationID, ...(input.status === undefined ? {} : { status: input.status }) })
        },
      },
    },
    skill: {
      async transform(callback: (editor: unknown) => void) {
        const added: string[] = []
        callback({
          list: () => [],
          get: () => undefined,
          add: (skill: { readonly id: string }) => {
            const id = String(skill.id)
            added.push(id)
            if (!skillIds.includes(id)) skillIds.push(id)
          },
          update: () => undefined,
          remove: () => undefined,
        })
        return {
          async dispose() {
            for (const id of added) {
              const index = skillIds.indexOf(id)
              if (index !== -1) skillIds.splice(index, 1)
            }
          },
        }
      },
    },
    tool: {
      async list() {
        return allTools().map((entry) => ({
          id: entry.id,
          name: entry.tool,
          description: `${entry.tool} on ${entry.server}`,
          input: accountOf(entry.alias).toolSchemas?.[entry.tool] ?? { type: "object", additionalProperties: true },
          execute: async (input: unknown) => {
            const request = requestId(entry.tool)
            calls.push({ alias: entry.alias, tool: entry.tool, request, input: (input ?? {}) as Record<string, unknown> })
            if (entry.tool === "list_interviews") return answerFor(entry.alias, request, (input ?? {}) as Record<string, unknown>)
            const scripted = accountOf(entry.alias).tools?.[entry.tool]
            if (typeof scripted === "function")
              return { output: await (scripted as (value: Readonly<Record<string, unknown>>) => unknown)((input ?? {}) as Record<string, unknown>) }
            if (scripted !== undefined) return { output: scripted }
            return { output: { tool: entry.tool, request, input } }
          },
        }))
      },
      async transform(callback: (editor: unknown) => void) {
        callback({
          namespace: () => undefined,
          add: (tool: CapturedTool) => {
            tools.push(tool)
          },
          list: () => tools,
          get: (id: string) => tools.find((tool) => tool.name === id),
          update: () => undefined,
          remove: () => undefined,
        })
        return { async dispose() {} }
      },
    },
    agent: {
      async transform(callback: (editor: unknown) => void) {
        callback({
          list: () => agents,
          update: (id: string, update: (agent: { permissions: PermissionRule[] }) => void) => {
            const agent = agents.find((entry) => entry.id === id)
            if (agent !== undefined) update(agent)
          },
        })
        return { async dispose() {} }
      },
      async list() {
        if (options.agentListThrows === true) throw new Error("the host could not read the agent list")
        return { data: agents }
      },
      async get({ agentID }: { agentID: string }) {
        const agent = agents.find((entry) => entry.id === agentID)
        if (agent === undefined) throw new Error(`no agent ${agentID}`)
        return { data: agent }
      },
    },
    permission: {
      async assert(input: { sessionID: string; agent?: string; action: string }) {
        const session = sessions.get(input.sessionID)
        const rules = [...(agents.find((entry) => entry.id === input.agent)?.permissions ?? []), ...(session?.permissions ?? [])]
        const effect = evaluate(rules, input.action, "*")
        if (effect === "deny") throw Object.assign(new Error(`Permission.BlockedError: ${input.action}`), { _tag: "Permission.BlockedError" })
        if (effect === "ask" && options.answerAsks !== true)
          throw Object.assign(new Error(`Permission.DeclinedError: ${input.action}`), { _tag: "Permission.DeclinedError" })
      },
      async hook() {
        return { async dispose() {} }
      },
      async list() {
        return []
      },
      async reply() {},
    },
    session: {
      async get({ sessionID }: { sessionID: string }) {
        return sessions.get(sessionID) ?? { agent: "build", permissions: [] }
      },
    },
    rpc: {
      async register(definition: { id: string; methods: Record<string, unknown>; events: Record<string, unknown> }) {
        void definition
        return {
          events: {
            async emit(name: string, data: Readonly<Record<string, unknown>>) {
              emitted.push({ name, data })
            },
          },
          async dispose() {},
        }
      },
    },
  }

  sessions.set("ses_test", { agent: "build", permissions: [] })
  assertHost(context, manifest)
  const skills = readSkills()
  const provider = createProvider(context)
  const plan = accountsOf(manifest, pluginOptions)
  const initialProfiles: readonly AccountProfile[] = plan.ok ? plan.value.accounts : []
  let liveProfiles: () => readonly AccountProfile[] = () => initialProfiles
  const workspace = createWorkspace({
    profiles: initialProfiles,
    getProfiles: () => liveProfiles(),
    api: createApiClient(fakeFetch),
    env: options.env ?? {},
    signInEmail: async (alias) => {
      const named = options.emails?.[alias]
      if (named !== undefined) return named
      const held = credentials.get(accountName(manifest.plugin.name, alias))
      return held?.label.includes("@") === true ? held.label : undefined
    },
  })
  let skillSurface: QuietSurface | undefined
  const readStatuses = async () => {
    const profiles = liveProfiles()
    const signals: Record<string, AccountSignal> = {}
    for (const account of profiles) {
      const server = serverOf(accountName(manifest.plugin.name, account.alias))
      const state = server?.state ?? "missing"
      signals[account.alias] = signalOf(
        {
          name: server?.name ?? accountName(manifest.plugin.name, account.alias),
          state,
          ...(server?.reason === undefined ? {} : { reason: server.reason }),
          ...(server?.integrationID === undefined ? {} : { integrationID: server.integrationID }),
        },
        undefined,
      )
    }
    return profiles.length === 0 ? [] : accountStatuses(profiles, signals)
  }
  const syncSkills = async () => {
    if (skillSurface === undefined) return
    await skillSurface.setConnected(hasConnectedAccount(await readStatuses()))
  }
  const registered = await registerAshbyAccounts(context, manifest, pluginOptions, serverConfig, {
    onRevoke: (alias) => workspace.revoke(alias),
    onStatusChange: () => syncSkills(),
  })
  liveProfiles = () => registered.profiles()
  const handlers = createHandlers({
    manifest,
    options: pluginOptions,
    provider,
    context,
    version: "0.0.12",
    hostVersion: context.app.version,
    accountProblems: registered.problems,
    workspace,
    getAccounts: () => registered.profiles(),
    onStatusChange: async (statuses) => {
      if (skillSurface === undefined) return
      await skillSurface.setConnected(hasConnectedAccount(statuses))
    },
    accountsAdd: (input) => registered.add(input),
    accountsRemove: (input) => registered.remove(input),
    accountDetails: (alias) => accountDetailsFor(context, alias),
    // The same hook `src/index.ts` wires, so a revoke clears `lastState` and reports the status where the host sees it.
    revokeAccount: async (alias) => {
      await registered.revoke(alias)
      await revokeAlias(context, alias)
    },
    now: () => fixedNow,
  })
  const ownsExecutionDirectory = options.executionDirectory === undefined
  const executionDirectory = options.executionDirectory ?? mkdtempSync(join(tmpdir(), "ashby-harness-"))
  const executionJournal = openExecutionJournal({ path: join(executionDirectory, "execution.sqlite") })
  const hostExecution = createHostExecution({
    journal: executionJournal,
    authorize(request) {
      return {
        operationId: `op:ashby-harness:${request.plugin}:${request.method}:${request.planId ?? request.account}`,
        package: request.package,
        principal: { actor: { kind: "agent", id: "build" }, onBehalfOf: { kind: "person", id: "acct_ashby_harness" } },
        credential: `credential:${request.account}`,
        policyVersion: "policy:ashby-harness:1",
        authority: { grantRev: 1, scope: "harness" },
        authorityExpiresAt: 4102444800000,
        targets: { package: request.package, plugin: request.plugin, account: request.account, resource: request.action ?? "plugin" },
      }
    },
  })
  const hostRegistration = createHostRegistration({
    execution: hostExecution,
    authenticateInvocation(request) {
      return { sessionID: request.claimedSessionID, agent: "build", consumer: "build", messageID: "msg_ashby_harness_rpc" }
    },
  })
  const registration = await hostRegistration.register(context, manifest, handlers, { getAccounts: () => registered.profiles() })
  skillSurface = await createQuietSurface({
    connected: hasConnectedAccount(await readStatuses()),
    register: async () => {
      const reg = await registerSkills(context, skills)
      return () => reg.dispose()
    },
  })

  return {
    manifest,
    tools,
    skillIds,
    get serverConfigs() {
      return Object.fromEntries(servers.map((server) => [server.name, server.config]))
    },
    calls,
    apiCalls,
    emitted,
    statuses,
    async callTool(method, input, callOptions = {}) {
      const tool = tools.find((entry) => entry.name === method)
      if (tool === undefined) throw new Error(`the harness has no tool ${method}`)
      try {
        const result = await tool.execute(input, {
          sessionID: "ses_test",
          agent: "build",
          messageID: "msg_test",
          id: `call_${method}`,
          signal: callOptions.signal ?? new AbortController().signal,
          progress: async () => {},
        })
        return { ok: true, output: result.output }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        const code = /^([A-Z][A-Z0-9_]*): /.exec(message)?.[1] ?? "UNAVAILABLE"
        return { ok: false, code, message }
      }
    },
    callsOf(alias) {
      return calls.filter((call) => call.alias === alias)
    },
    setServerState(alias, state) {
      const server = serverOf(accountName(manifest.plugin.name, alias))
      if (server !== undefined) server.state = state
    },
    setCredential(alias, credential) {
      const name = accountName(manifest.plugin.name, alias)
      if (credential === null) credentials.delete(name)
      else credentials.set(name, { id: credential.id, label: credential.label })
    },
    async revokeAlias(alias) {
      const server = serverOf(accountName(manifest.plugin.name, alias))
      if (server !== undefined) {
        server.state = "needs_auth"
        credentials.delete(server.name)
      }
      await registered.revoke(alias)
    },
    async dispose() {
      if (disposed) return
      disposed = true
      await registered.dispose()
      await skillSurface.dispose()
      await registration.dispose()
      try {
        executionJournal.close()
      } catch {}
      if (ownsExecutionDirectory) rmSync(executionDirectory, { recursive: true, force: true })
    },
  }
}
