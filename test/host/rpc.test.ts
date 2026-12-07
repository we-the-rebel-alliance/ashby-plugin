/**
 * `events_list` on the real OpenCode 2.4.1 RPC door.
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
import type { Plugin } from "@opencode/plugin"
import { toolAction } from "@we-the-rebel-alliance/plugin-contract/access"
import { waitForActivation } from "@we-the-rebel-alliance/plugin-contract/kit"
import { afterAll, beforeAll, describe, expect, test } from "vitest"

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

describe("events_list on the OpenCode 2.4.1 RPC door", () => {
  test("answers a populated page, which the host encodes against the page schema", async () => {
    const project = await mkdtemp(join(tmpdir(), "ashby-rpc-project-"))
    const { OpenCode } = await import("@opencode/sdk")
    const loaded = (await import(new URL("../../dist/index.js", import.meta.url).href)) as { readonly default: Plugin.Plugin }
    const now = Date.now()
    const plugin: Plugin.Plugin = {
      id: loaded.default.id,
      setup: (context) => loaded.default.setup(vendorProxy(context, "ashby-work", now)),
    }
    const host = await OpenCode.create({
      plugins: [plugin],
      config: { directory: project },
      app: { name: "opencode", version: "2.4.1" },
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
    } finally {
      await host.close()
      await rm(project, { recursive: true, force: true })
    }
  }, 90_000)
})
