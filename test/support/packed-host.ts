/**
 * The packed server entry on the real embedded OpenCode 2.6.7 host, with an independent stateful synthetic Ashby.
 *
 * The test extracts the actual `npm pack` tarball and imports its `dist/index.js` entry. The vendor is a fake with real
 * target records for every write: scorecards, notes, stage moves, created candidates, considered applications, AI
 * screening interviewers and versions, outline updates and MCP feedback. Every approved operation mutates its own
 * stored record and records its exact operation, account and target; no handler returns a canned answer.
 */
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import type { Plugin } from "@opencode/plugin"
import { toolAction } from "@we-the-rebel-alliance/plugin-contract/access"
import { waitForActivation } from "@we-the-rebel-alliance/plugin-contract/kit"
import { createHostRegistration } from "@we-the-rebel-alliance/plugin-contract/register"

export const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
export const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
export const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
export const PERSON = "123e4567-e89b-12d3-a456-426614174000"
export const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
export const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"
export const KEY = "example-key-for-tests-0123456789"

export const FORM_ANSWER = {
  id: FORM,
  organizationId: "ec647f56-f27a-49a1-84af-021ad0a19f21",
  title: "Interview Scorecard",
  isArchived: false,
  isDefaultForm: true,
  interviewId: null,
  formDefinition: {
    sections: [
      {
        title: "Assessment",
        fields: [
          {
            isRequired: true,
            field: {
              id: "dbf36925-0161-4f40-8a04-fcb49e5bbdb0",
              type: "Score",
              path: "technical_score",
              humanReadablePath: "Technical Score",
              title: "Technical Score",
              isNullable: false,
            },
          },
          {
            isRequired: false,
            field: {
              id: "550e8400-e29b-41d4-a716-446655440002",
              type: "RichText",
              path: "feedback",
              humanReadablePath: "Feedback",
              title: "Feedback",
              isNullable: false,
            },
          },
        ],
      },
    ],
  },
}

export interface FixtureEffect {
  readonly operation: string
  readonly account: string
  readonly target: string
}

export interface FixtureBackend {
  readonly scorecards: Record<string, Record<string, unknown>>
  readonly notes: Record<string, Record<string, unknown>>
  readonly stages: Record<string, Record<string, unknown>>
  readonly candidates: Record<string, Record<string, unknown>>
  readonly applications: Record<string, Record<string, unknown>>
  readonly aiInterviewers: Record<string, Record<string, unknown>>
  readonly aiVersions: Record<string, Record<string, unknown>>
  readonly aiOutlines: Record<string, Record<string, unknown>[]>
  readonly mcpFeedback: Record<string, Record<string, unknown>>
  readonly effects: FixtureEffect[]
  readonly calls: { readonly account: string; readonly operation: string; readonly args: Readonly<Record<string, unknown>> }[]
  readonly failAfterEffect: Set<string>
  readonly next: Record<string, number>
  readonly interviews: readonly {
    readonly interviewEventId: string
    readonly interviewTitle: string
    readonly jobTitle: string
    readonly startTime: string
    readonly applicationId: string
    readonly candidate: { readonly id: string; readonly name: string }
  }[]
}

export const createBackend = (now = Date.now()): FixtureBackend => ({
  scorecards: {},
  notes: {},
  stages: { [APPLICATION]: { stageId: "stage-review", account: "work" } },
  candidates: {},
  applications: {},
  aiInterviewers: {},
  aiVersions: {},
  aiOutlines: {},
  mcpFeedback: {},
  effects: [],
  calls: [],
  failAfterEffect: new Set(),
  next: {},
  interviews: [
    {
      interviewEventId: "iv-packed-1",
      interviewTitle: "Hiring manager screen",
      jobTitle: "Platform Engineer",
      startTime: new Date(now - 2 * 3_600_000).toISOString(),
      applicationId: APPLICATION,
      candidate: { id: CANDIDATE, name: "Casey Example" },
    },
    {
      interviewEventId: "iv-packed-2",
      interviewTitle: "Hiring manager screen",
      jobTitle: "Platform Engineer",
      startTime: new Date(now - 3 * 3_600_000).toISOString(),
      applicationId: APPLICATION,
      candidate: { id: CANDIDATE, name: "Casey Example" },
    },
  ],
})

const nextId = (backend: FixtureBackend, kind: string): number => {
  const value = (backend.next[kind] ?? 0) + 1
  backend.next[kind] = value
  return value
}

const uuidLike = (value: number): string => `00000000-0000-4000-8000-${String(value).padStart(12, "0")}`

const recordEffect = (backend: FixtureBackend, operation: string, account: string, target: string): void => {
  backend.effects.push({ operation, account, target })
  if (backend.failAfterEffect.has(operation)) throw new Error(`synthetic connection lost after ${operation} was accepted`)
}

const listTool = (backend: FixtureBackend, input: Readonly<Record<string, unknown>>): unknown => {
  const from = Date.parse(String(input["onOrAfterDate"]))
  const to = Date.parse(String(input["onOrBeforeDate"]))
  const selected = backend.interviews.filter((entry) => {
    const at = Date.parse(entry.startTime)
    return at >= from && at <= to
  })
  return {
    output: {
      data: {
        interviews: selected,
        returnedCount: selected.length,
        truncated: false,
        onOrAfterDate: new Date(from).toISOString(),
        onOrBeforeDate: new Date(to).toISOString(),
        message: selected.length === 0 ? "No interviews found." : `Found ${selected.length} interviews.`,
      },
    },
  }
}

const toolExecute = (backend: FixtureBackend, account: string, tool: string, input: Readonly<Record<string, unknown>>): { readonly output: unknown } => {
  backend.calls.push({ account, operation: tool, args: input })
  if (tool === "list_interviews") {
    backend.calls.pop()
    return listTool(backend, input) as { readonly output: unknown }
  }
  if (tool === "add_note_to_candidate") {
    const candidateId = String(input["candidateId"])
    const noteId = `note-${nextId(backend, "note")}`
    backend.notes[noteId] = {
      account,
      candidateId,
      noteText: input["noteText"],
      ...(input["replyToNoteId"] === undefined ? {} : { replyToNoteId: input["replyToNoteId"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "add_note_to_candidate", account, `candidate:${candidateId}`)
    return { output: { candidateId, noteId } }
  }
  if (tool === "change_application_stage") {
    const applicationId = String(input["applicationId"])
    const stageId = String(input["stageId"])
    backend.stages[applicationId] = {
      account,
      previousStageId: String(backend.stages[applicationId]?.["stageId"] ?? "unknown"),
      stageId,
      ...(input["archiveReasonId"] === undefined ? {} : { archiveReasonId: input["archiveReasonId"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "change_application_stage", account, `application:${applicationId}`)
    return { output: { applicationId, stageId } }
  }
  if (tool === "create_candidate") {
    const candidateId = `cand-${nextId(backend, "candidate")}`
    backend.candidates[candidateId] = {
      account,
      name: input["name"],
      ...(input["email"] === undefined ? {} : { email: input["email"] }),
      ...(input["phoneNumber"] === undefined ? {} : { phoneNumber: input["phoneNumber"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "create_candidate", account, `candidate:${candidateId}`)
    return { output: { candidateId } }
  }
  if (tool === "consider_candidate_for_job") {
    const candidateId = String(input["candidateId"])
    const jobId = String(input["jobId"])
    const key = `${candidateId}:${jobId}`
    backend.applications[key] = { account, candidateId, jobId, stageId: "stage-first", reason: input["reason"] }
    recordEffect(backend, "consider_candidate_for_job", account, `application:${key}`)
    return { output: { candidateId, jobId, applicationId: key } }
  }
  if (tool === "create_ai_interviewer") {
    const aiInterviewerId = `ai-${nextId(backend, "aiInterviewer")}`
    backend.aiInterviewers[aiInterviewerId] = {
      account,
      internalTitle: input["internalTitle"],
      ...(input["externalTitle"] === undefined ? {} : { externalTitle: input["externalTitle"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "create_ai_interviewer", account, `aiInterviewer:${aiInterviewerId}`)
    return { output: { aiInterviewerId } }
  }
  if (tool === "create_ai_interviewer_version") {
    const versionId = `ver-${nextId(backend, "aiVersion")}`
    backend.aiVersions[versionId] = {
      account,
      aiInterviewerId: input["aiInterviewerId"],
      source: input["source"],
      ...(input["copyFromVersionId"] === undefined ? {} : { copyFromVersionId: input["copyFromVersionId"] }),
      ...(input["label"] === undefined ? {} : { label: input["label"] }),
      ...(input["allowAdditionalDraft"] === undefined ? {} : { allowAdditionalDraft: input["allowAdditionalDraft"] }),
      reason: input["reason"],
    }
    backend.aiOutlines[versionId] = []
    recordEffect(backend, "create_ai_interviewer_version", account, `aiVersion:${versionId}`)
    return { output: { versionId } }
  }
  if (tool === "update_ai_interviewer_outline") {
    const versionId = String(input["versionId"])
    const operations = Array.isArray(input["operations"]) ? (input["operations"] as Record<string, unknown>[]) : []
    const outline = backend.aiOutlines[versionId] ?? []
    outline.push(...operations.map((operation) => ({ ...operation, account, reason: input["reason"] })))
    backend.aiOutlines[versionId] = outline
    recordEffect(backend, "update_ai_interviewer_outline", account, `aiVersion:${versionId}`)
    return { output: { versionId, operationCount: operations.length } }
  }
  if (tool === "submit_mcp_feedback") {
    const feedbackId = `feedback-${nextId(backend, "mcpFeedback")}`
    backend.mcpFeedback[feedbackId] = { account, feedback: input["feedback"], reason: input["reason"] }
    recordEffect(backend, "submit_mcp_feedback", account, `feedback:${feedbackId}`)
    return { output: { feedbackId, sent: true } }
  }
  return { output: { tool, input } }
}

const TOOLS = [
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
] as const

function basicAuth(secret: string): string {
  return `Basic ${Buffer.from(`${secret}:`, "utf8").toString("base64")}`
}

/** A fake Ashby public API for the work alias, installed as the process fetch for the duration of one host. */
export function installFakeFetch(backend: FixtureBackend, workKey: string): () => void {
  const original = globalThis.fetch
  const authorization = basicAuth(workKey)
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = input instanceof Request ? input.url : input instanceof URL ? input.href : String(input)
    if (!url.startsWith("https://api.ashbyhq.com/")) return original(input, init)
    const method = url.slice("https://api.ashbyhq.com/".length)
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined))
    const body = typeof init?.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : {}
    const account = headers.get("Authorization") === authorization ? "work" : "unknown"
    backend.calls.push({ account, operation: method, args: body })
    if (method === "feedbackFormDefinition.info") {
      return new Response(JSON.stringify({ success: true, results: FORM_ANSWER }), { status: 200 })
    }
    if (method === "user.search") {
      const email = String(body["email"] ?? "")
      const id = email === "ana@example.test" ? PERSON : undefined
      return new Response(JSON.stringify({ success: true, results: id === undefined ? [] : [{ id }] }), { status: 200 })
    }
    if (method === "applicationFeedback.submit") {
      const instanceId = uuidLike(nextId(backend, "scorecard"))
      const form = body["feedbackForm"] as { readonly fieldSubmissions?: unknown } | undefined
      backend.scorecards[instanceId] = {
        account,
        applicationId: body["applicationId"],
        formDefinitionId: body["formDefinitionId"],
        ...(body["interviewEventId"] === undefined ? {} : { interviewEventId: body["interviewEventId"] }),
        userId: body["userId"],
        onBehalfOf: headers.get("X-On-Behalf-Of") ?? undefined,
        fieldSubmissions: form?.fieldSubmissions,
      }
      recordEffect(backend, "applicationFeedback.submit", account, `application:${String(body["applicationId"])}`)
      return new Response(
        JSON.stringify({ success: true, results: { submittedFormInstance: { id: instanceId, formDefinitionId: body["formDefinitionId"] } } }),
        { status: 200 },
      )
    }
    return new Response(JSON.stringify({ success: false, errorInfo: { code: "not_found", message: `${method} is not scripted` } }), { status: 404 })
  }) as typeof fetch
  return () => {
    globalThis.fetch = original
  }
}

const hostContext = (context: Plugin.Context, backend: FixtureBackend, pluginOptions: Readonly<Record<string, unknown>>): Plugin.Context =>
  new Proxy(context, {
    get(target, property) {
      if (property === "options") return pluginOptions
      if (property === "mcp") {
        return new Proxy(target.mcp, {
          get(mcp, field) {
            if (field === "list") {
              return async () => ({
                data: [
                  { name: "ashby-work", status: { status: "connected" }, integrationID: "ashby-work" },
                  { name: "ashby-personal", status: { status: "connected" }, integrationID: "ashby-personal" },
                ],
              })
            }
            const value = Reflect.get(mcp, field)
            return typeof value === "function" ? value.bind(mcp) : value
          },
        })
      }
      if (property === "tool") {
        return new Proxy(target.tool, {
          get(tool, field) {
            if (field === "list") {
              return async () =>
                (["ashby-work", "ashby-personal"] as const).flatMap((server) => {
                  const account = server === "ashby-work" ? "work" : "personal"
                  return TOOLS.map((name) => ({
                    id: toolAction(server, name),
                    name,
                    description: `${name} on ${server}`,
                    input: { type: "object", additionalProperties: true },
                    execute: async (input: unknown) => toolExecute(backend, account, name, (input ?? {}) as Readonly<Record<string, unknown>>),
                  }))
                })
            }
            const value = Reflect.get(tool, field)
            return typeof value === "function" ? value.bind(tool) : value
          },
        })
      }
      if (property === "integration") {
        return new Proxy(target.integration, {
          get(integration, field) {
            if (field === "connection") {
              return new Proxy(integration.connection, {
                get(connection, member) {
                  if (member === "active") {
                    return async (integrationID: string) => {
                      const alias = integrationID === "ashby-personal" ? "personal" : "work"
                      return { type: "credential", id: `cred-${alias}`, label: `Ashby (${alias})`, method: "oauth" }
                    }
                  }
                  const value = Reflect.get(connection, member)
                  return typeof value === "function" ? value.bind(connection) : value
                },
              })
            }
            const value = Reflect.get(integration, field)
            return typeof value === "function" ? value.bind(integration) : value
          },
        })
      }
      if (property === "rpc") return Reflect.get(target, property)
      const value = Reflect.get(target, property)
      return typeof value === "function" ? value.bind(target) : value
    },
  })

const root = fileURLToPath(new URL("../../", import.meta.url))
let loadedEntry: { readonly default: Plugin.Plugin } | undefined
let packedStage: string | undefined
let packedTarball: string | undefined

/** Extract the actual `npm pack` tarball and import its server entry, the bytes a tag installs. */
const packedEntry = async (): Promise<Plugin.Plugin> => {
  if (loadedEntry !== undefined) return loadedEntry.default
  packedStage = mkdtempSync(join(root, ".packed-entry-"))
  const packed = JSON.parse(execFileSync("npm", ["pack", "--json"], { cwd: root, encoding: "utf8" })) as { readonly filename: string }[]
  if (packed[0] === undefined) throw new Error("npm pack answered no tarball")
  packedTarball = join(root, packed[0].filename)
  execFileSync("tar", ["-xzf", packedTarball, "-C", packedStage], { cwd: root })
  loadedEntry = (await import(pathToFileURL(join(packedStage, "package", "dist", "index.js")).href)) as { readonly default: Plugin.Plugin }
  return loadedEntry.default
}

export function disposePackedEntry(): void {
  if (packedStage !== undefined) rmSync(packedStage, { recursive: true, force: true })
  if (packedTarball !== undefined) rmSync(packedTarball, { force: true })
}

export interface RpcAnswer {
  readonly ok: boolean
  readonly code?: string
  readonly message?: string
  readonly output?: unknown
}

export interface PackedHost {
  readonly asked: { readonly action: string; readonly decision: "approve" | "deny" }[]
  call(method: string, input: Record<string, unknown>, decision?: "approve" | "deny"): Promise<RpcAnswer>
  close(): Promise<void>
}

/** Start one fresh embedded OpenCode 2.6.7 host from the built packed entry over the shared fixture backend. */
export async function startPackedHost(directory: string, backend: FixtureBackend, pluginOptions: Readonly<Record<string, unknown>>): Promise<PackedHost> {
  const { OpenCode } = await import("@opencode/sdk")
  const entry = await packedEntry()
  const hostRegistration = createHostRegistration({
    authenticateInvocation(request) {
      return { sessionID: request.claimedSessionID, agent: "build", consumer: "build", messageID: "msg_ashby_packed" }
    },
  })
  const setup = entry.setup as unknown as (context: Plugin.Context, register: typeof hostRegistration.register) => ReturnType<Plugin.Plugin["setup"]>
  const plugin: Plugin.Plugin = {
    id: entry.id,
    setup: (context) => setup(hostContext(context, backend, pluginOptions), hostRegistration.register),
  }
  const host = await OpenCode.create({
    plugins: [plugin],
    config: { directory },
    app: { name: "opencode", version: "2.6.7" },
    log: { level: "error", emit: () => undefined },
  })
  const session = await host.sessions.create({ location: { directory }, agent: "build", permissions: [] })
  await host.sessions.prompt({ sessionID: session.id, text: "activate the packed evidence host", delivery: "queue" }).catch(() => undefined)
  await waitForActivation({
    isActive: async () => {
      const list = (await host.plugin.list({ location: { directory } })) as {
        readonly data: readonly { readonly id?: string; readonly state: { readonly status: string } }[]
      }
      return list.data.some((item) => item.id === "ashby" && item.state.status === "active")
    },
    timeoutMs: 30_000,
  })
  let closed = false
  const asked: { readonly action: string; readonly decision: "approve" | "deny" }[] = []
  return {
    asked,
    async call(method, input, decision = "approve") {
      let done = false
      const seen = new Set<string>()
      const loop = (async () => {
        while (!done) {
          const listed = await host.permission.list({ sessionID: session.id }).catch(() => [])
          const rows = Array.isArray(listed)
            ? listed
            : listed && Array.isArray((listed as { data?: unknown[] }).data)
              ? (listed as { data: unknown[] }).data
              : []
          for (const raw of rows) {
            if (typeof raw !== "object" || raw === null) continue
            const request = raw as { readonly id?: unknown; readonly action?: unknown }
            if (typeof request.id !== "string" || seen.has(request.id)) continue
            seen.add(request.id)
            asked.push({
              action: typeof request.action === "string" ? request.action : "(unknown)",
              decision,
            })
            await host.permission
              .reply({
                sessionID: session.id,
                requestID: request.id,
                decision: decision === "approve" ? "once" : "reject",
                ...(decision === "deny" ? { message: "The synthetic fixture denied this ask." } : {}),
              })
              .catch(() => undefined)
          }
          if (!done) await new Promise((resolve) => setTimeout(resolve, 2))
        }
      })()
      try {
        const answer = (await host.rpc.call({
          rpcID: "ashby",
          method,
          input: { sessionID: session.id, input },
          location: { directory },
        })) as { readonly output?: unknown }
        return { ok: true, output: answer?.output }
      } catch (cause) {
        const error = cause as {
          readonly type?: unknown
          readonly code?: unknown
          readonly message?: unknown
          readonly data?: { readonly code?: unknown }
        }
        const code =
          typeof error.data?.code === "string"
            ? error.data.code
            : typeof error.code === "string"
              ? error.code
              : typeof error.type === "string"
                ? error.type
                : "UNAVAILABLE"
        return { ok: false, code, message: typeof error.message === "string" ? error.message : String(cause) }
      } finally {
        done = true
        await loop.catch(() => undefined)
      }
    },
    async close() {
      if (closed) return
      closed = true
      await host.close()
    },
  }
}
