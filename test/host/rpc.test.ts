/**
 * `events_list` on the real OpenCode 2.6.7 RPC door.
 *
 * `test/host/plugin.test.ts` calls `status` (whose schema carries no `pattern` keyword) and `probe` (whose refusal runs
 * before the answer is encoded), so neither proves that a populated page validates when the host encodes it. This run
 * calls `events_list` through `host.rpc.call` and requires a page with events, which is the check that failed on
 * `plugin-contract` v0.4.0 with `rpc.invalid_output` at the page schema's `pattern` keyword.
 *
 * Only the vendor is faked, as `test/support/harness.ts` does: `ctx.mcp` lists one connected server and `ctx.tool.list`
 * answers `list_interviews`. Everything else is the real host: the plugin's own `setup`, `register`, the RPC door and
 * the host's output encoding of `PAGE_SCHEMA`.
 */
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { Plugin } from "@opencode/plugin"
import { toolAction } from "@we-the-rebel-alliance/plugin-contract/access"
import { createHost, syntheticProviderFixture, waitForActivation } from "@we-the-rebel-alliance/plugin-contract/kit"
import { createHostRegistration } from "@we-the-rebel-alliance/plugin-contract/register"
import { afterAll, beforeAll, describe, expect, test } from "vitest"
import { createBackend, disposePackedEntry, installFakeFetch, KEY as PACKED_KEY, type PackedRelease, startPackedHost } from "../support/packed-host.ts"

const root = fileURLToPath(new URL("../..", import.meta.url))

const HOME_KEYS = ["HOME", "XDG_CONFIG_HOME", "XDG_CACHE_HOME", "XDG_DATA_HOME", "XDG_STATE_HOME"] as const
type HomeKey = (typeof HOME_KEYS)[number]

let home = ""
const previous = new Map<HomeKey, string | undefined>()

beforeAll(async () => {
  home = await mkdtemp(join(tmpdir(), "ashby-rpc-home-"))
  for (const key of HOME_KEYS) previous.set(key, process.env[key])
  process.env["HOME"] = home
  process.env["XDG_CONFIG_HOME"] = join(home, "config")
  process.env["XDG_CACHE_HOME"] = join(home, "cache")
  process.env["XDG_DATA_HOME"] = join(home, "data")
  process.env["XDG_STATE_HOME"] = join(home, "state")
})

afterAll(async () => {
  disposePackedEntry()
  for (const key of HOME_KEYS) {
    const value = previous.get(key)
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  await rm(home, { recursive: true, force: true })
})

/** The interviews the fake `list_interviews` answers, inside the page the plugin reads by default. */
const interviews = (now: number) => [
  {
    interviewEventId: "iv-rpc-1",
    interviewTitle: "Hiring manager screen",
    jobTitle: "Platform Engineer",
    startTime: new Date(now - 2 * 3_600_000).toISOString(),
    candidate: { id: "cand-rpc-1", name: "Casey Example" },
    interviewers: [{ id: "user-rpc-1", name: "Ada Example" }],
  },
  {
    interviewEventId: "iv-rpc-2",
    interviewTitle: "Systems design",
    jobTitle: "Platform Engineer",
    startTime: new Date(now - 3 * 3_600_000).toISOString(),
    candidate: { id: "cand-rpc-2", name: "Drew Sample" },
    interviewers: [{ id: "user-rpc-1", name: "Ada Example" }],
  },
]

/** The `list_interviews` envelope the reader was written against, echoing the window asked for. */
const envelope = (now: number, input: Readonly<Record<string, unknown>>): unknown => ({
  data: {
    interviews: interviews(now),
    returnedCount: 2,
    truncated: false,
    onOrAfterDate: new Date(Date.parse(String(input["onOrAfterDate"]))).toISOString(),
    onOrBeforeDate: new Date(Date.parse(String(input["onOrBeforeDate"]))).toISOString(),
    message: "Found 2 interviews.",
  },
})

/** The vendor is a fake: one connected server and its `list_interviews`, and nothing else differs from the host. */
const vendorProxy = (context: Plugin.Context, server: string, now: number): Plugin.Context =>
  new Proxy(context, {
    get(target, property) {
      if (property === "options") return { access: "all", accounts: { work: {} } }
      if (property === "mcp") {
        return new Proxy(target.mcp, {
          get(mcp, field) {
            if (field === "list") return async () => ({ data: [{ name: server, status: { status: "connected" }, integrationID: server }] })
            const value = Reflect.get(mcp, field)
            return typeof value === "function" ? value.bind(mcp) : value
          },
        })
      }
      if (property === "tool") {
        return new Proxy(target.tool, {
          get(tool, field) {
            if (field === "list") {
              return async () => [
                {
                  id: toolAction(server, "list_interviews"),
                  name: "list_interviews",
                  description: "list_interviews on the fake Ashby server",
                  input: { type: "object", additionalProperties: true },
                  execute: async (input: unknown) => ({ output: envelope(now, (input ?? {}) as Readonly<Record<string, unknown>>) }),
                },
              ]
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
                  if (member === "active") return async () => ({ type: "credential", id: "cred-rpc", label: "Ashby (work)", method: "oauth" })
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
      // `ctx.rpc` is itself a callable that carries `register`; binding it would drop that property, so it passes as is.
      if (property === "rpc") return Reflect.get(target, property)
      const value = Reflect.get(target, property)
      return typeof value === "function" ? value.bind(target) : value
    },
  })

describe("events_list on the OpenCode 2.6.7 RPC door", () => {
  test("answers a populated page, which the host encodes against the page schema", async () => {
    const project = await mkdtemp(join(tmpdir(), "ashby-rpc-project-"))
    const { OpenCode } = await import("@opencode/sdk")
    const loaded = (await import(new URL("../../dist/index.js", import.meta.url).href)) as { readonly default: Plugin.Plugin }
    const now = Date.now()
    const hostRegistration = createHostRegistration({
      authenticateInvocation(request) {
        return { sessionID: request.claimedSessionID, agent: "build", consumer: "build", messageID: "msg_ashby_rpc" }
      },
    })
    const setup = loaded.default.setup as unknown as (context: Plugin.Context, register: typeof hostRegistration.register) => ReturnType<Plugin.Plugin["setup"]>
    const plugin: Plugin.Plugin = {
      id: loaded.default.id,
      setup: (context) => setup(vendorProxy(context, "ashby-work", now), hostRegistration.register),
    }
    const host = await OpenCode.create({
      plugins: [plugin],
      config: { directory: project },
      app: { name: "opencode", version: "2.6.7" },
      log: { level: "error", emit: () => undefined },
    })
    try {
      const session = await host.sessions.create({ location: { directory: project }, agent: "build", permissions: [] })
      await host.sessions.prompt({ sessionID: session.id, text: "activate the rpc test", delivery: "queue" }).catch(() => undefined)
      await waitForActivation({
        isActive: async () => {
          const list = (await host.plugin.list({ location: { directory: project } })) as {
            readonly data: readonly { readonly id?: string; readonly state: { readonly status: string } }[]
          }
          return list.data.some((entry) => entry.id === "ashby" && entry.state.status === "active")
        },
        timeoutMs: 30_000,
      })
      const answer = (await host.rpc.call({
        rpcID: "ashby",
        method: "events_list",
        input: { sessionID: session.id, input: { source: "ashby", account: "work" } },
        location: { directory: project },
      })) as { readonly output?: unknown }
      const page = answer?.output as Record<string, unknown>
      expect(Array.isArray(page["events"])).toBe(true)
      expect((page["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-rpc-2", "iv-rpc-1"])
      expect(page["source"]).toBe("ashby")
      expect(page["account"]).toBe("work")
      expect(typeof page["cursor"]).toBe("string")
      expect(page["trust"]).toBe("untrusted")
      const listedSkills = (await host.skill.list({ location: { directory: project } })) as {
        readonly data: readonly { readonly id: string }[]
      }
      expect(
        listedSkills.data
          .map((skill) => skill.id)
          .filter((id) => id.startsWith("ashby"))
          .sort(),
      ).toEqual(["ashby", "ashby-write"])
    } finally {
      await host.close()
      await rm(project, { recursive: true, force: true })
    }
  }, 90_000)
})

describe("accounts_remove on the OpenCode 2.6.7 RPC door", () => {
  test.each(["0.0.12", "0.0.13"] as const)(
    "refuses declined removable dynamic alias removal then approves it preserving siblings on the packed %s entry",
    async (release: PackedRelease) => {
      const project = await mkdtemp(join(tmpdir(), `ashby-remove-rpc-${release}-`))
      const data = await mkdtemp(join(home, `remove-${release}-`))
      const beforeData = process.env["XDG_DATA_HOME"]
      process.env["XDG_DATA_HOME"] = data
      const backend = createBackend()
      const restoreFetch = installFakeFetch(backend, PACKED_KEY)
      let host: Awaited<ReturnType<typeof startPackedHost>> | undefined
      try {
        host = await startPackedHost(project, backend, { access: "ask-changes", accounts: { work: {}, personal: {} } }, release)
        const added = await host.call("accounts_add", { alias: "temp", label: "Temporary" }, "approve")
        expect(added.ok).toBe(true)
        if (added.ok) expect(added.output).toMatchObject({ alias: "temp", name: "ashby-temp", problems: [] })

        const before = await host.call("accounts_list", {}, "approve")
        expect(before.ok).toBe(true)
        if (before.ok) {
          expect((before.output as { accounts: { account: string }[] }).accounts.map((entry) => entry.account)).toEqual(["work", "personal", "temp"])
        }

        const refused = await host.call("accounts_remove", { alias: "temp" }, "deny")
        expect({ release, ok: refused.ok, code: refused.code }).toEqual({ release, ok: false, code: "PERMISSION_DENIED" })
        expect(host.asked.some((ask) => ask.action === "ashby.accounts_remove" && ask.decision === "deny")).toBe(true)
        const afterRefusal = await host.call("accounts_list", {}, "approve")
        expect(afterRefusal.ok).toBe(true)
        if (afterRefusal.ok) {
          expect((afterRefusal.output as { accounts: { account: string }[] }).accounts.map((entry) => entry.account)).toEqual(["work", "personal", "temp"])
        }

        const approved = await host.call("accounts_remove", { alias: "temp" }, "approve")
        expect(approved.ok).toBe(true)
        if (approved.ok) expect(approved.output).toEqual({ alias: "temp", name: "ashby-temp", removed: true, problems: [] })
        expect(host.asked.some((ask) => ask.action === "ashby.accounts_remove" && ask.decision === "approve")).toBe(true)
        const afterApproval = await host.call("accounts_list", {}, "approve")
        expect(afterApproval.ok).toBe(true)
        if (afterApproval.ok) {
          expect((afterApproval.output as { accounts: { account: string }[] }).accounts.map((entry) => entry.account)).toEqual(["work", "personal"])
        }
        expect(backend.calls).toEqual([])
        expect(backend.effects).toEqual([])
      } finally {
        await host?.close()
        restoreFetch()
        if (beforeData === undefined) delete process.env["XDG_DATA_HOME"]
        else process.env["XDG_DATA_HOME"] = beforeData
        await rm(data, { recursive: true, force: true })
        await rm(project, { recursive: true, force: true })
      }
    },
    120_000,
  )
})

describe("submit_scorecard on the OpenCode 2.6.7 RPC door", () => {
  const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
  const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
  const PERSON = "123e4567-e89b-12d3-a456-426614174000"
  const KEY = "example-synthetic-workspace-key-0123456789"
  const FORM_ANSWER = {
    id: FORM,
    title: "Interview Scorecard",
    formDefinition: {
      sections: [
        {
          title: "Assessment",
          fields: [
            {
              isRequired: true,
              field: {
                id: "550e8400-e29b-41d4-a716-446655440003",
                type: "Score",
                path: "technical_score",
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
                title: "Feedback",
                isNullable: false,
              },
            },
          ],
        },
      ],
    },
  }

  test("asks through the host permission gate with no grant, then refuses a declined ask with no provider write", async () => {
    const project = await mkdtemp(join(tmpdir(), "ashby-scorecard-rpc-project-"))
    const calls: string[] = []
    const fixture = syntheticProviderFixture({
      plugin: "ashby",
      fetch(request) {
        const url = request.url
        if (!url.startsWith("https://api.ashbyhq.com/")) throw new Error(`the scorecard RPC test forbids the fetch ${url}`)
        const method = url.slice("https://api.ashbyhq.com/".length)
        calls.push(method)
        if (method === "feedbackFormDefinition.info") return { status: 200, body: { success: true, results: FORM_ANSWER } }
        if (method === "user.search") return { status: 200, body: { success: true, results: [{ id: PERSON }] } }
        if (method === "applicationFeedback.submit") {
          return { status: 200, body: { success: true, results: { submittedFormInstance: { id: "0209ec12-0611-4c74-8b86-2cce35acfc46" } } } }
        }
        throw new Error(`the scorecard RPC test forbids the API method ${method}`)
      },
    })
    try {
      const run = await createHost({
        directory: root,
        version: "2.6.7",
        pluginId: "ashby",
        options: { access: "ask-changes", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" } } },
        fixture,
      })
      try {
        expect(run.failure).toBeUndefined()
        const rules = [{ action: "*", resource: "*", effect: "allow" as const }]
        const planned = await run.call(
          "plan_scorecard",
          { account: "work", applicationId: APPLICATION, formDefinitionId: FORM, score: 4, text: "Synthetic scorecard." },
          { rules },
        )
        expect(planned.ok).toBe(true)
        const planId = planned.ok ? (planned.output as { readonly planId?: unknown }).planId : undefined
        expect(typeof planId).toBe("string")
        expect(calls).toEqual(["feedbackFormDefinition.info", "user.search"])

        const answer = await run.call("submit_scorecard", { planId }, { rules, askProbe: "refusal" })
        expect(answer.ok).toBe(false)
        if (!answer.ok) {
          expect(answer.code).toBe("PERMISSION_DENIED")
          expect(answer.message).toContain("Do not ask again")
        }
        expect(calls).toEqual(["feedbackFormDefinition.info", "user.search"])
        expect(run.asks.some((ask) => ask.action === "ashby.submit_scorecard")).toBe(true)
        expect(run.promptedAsks.some((ask) => ask.action === "ashby.submit_scorecard" && ask.decision === "deny")).toBe(true)
      } finally {
        await run.close()
      }
    } finally {
      await rm(project, { recursive: true, force: true })
    }
  }, 60_000)
})
