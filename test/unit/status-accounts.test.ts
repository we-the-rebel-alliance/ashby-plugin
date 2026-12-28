/**
 * `status` and the account rules: one state per alias from the host's server record, an unreadable agent list as a
 * problem and never zero, `ACCOUNT_REQUIRED`/`ACCOUNT_UNKNOWN`, and `account` only where the manifest allows it.
 */
import { accountsOf as planAccountsOf, resolveAccount } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { inlineOutputSchema } from "@we-the-rebel-alliance/plugin-contract/outputs"
import { describe, expect, test } from "vitest"
import { type AccountsContext, registerAshbyAccounts } from "../../src/accounts.ts"
import { ACCOUNTS_SCHEMA } from "../../src/handlers/accounts.ts"
import { manifest } from "../../src/manifest.ts"
import { REGISTRATION_ENDPOINT, serverConfig } from "../../src/provider/index.ts"
import { type CallAnswer, type HarnessAccount, type InterviewRecord, startHarness } from "../support/harness.ts"

const NOW = Date.parse("2026-11-20T12:00:00.000Z")
const WORK: InterviewRecord[] = [{ interviewEventId: "iv-1", interviewTitle: "Screen", startTime: "2026-11-18T10:00:00.000Z" }]

const output = (answer: CallAnswer): Record<string, unknown> => {
  if (!answer.ok) throw new Error(`expected a result, got ${answer.code}: ${answer.message}`)
  return answer.output as Record<string, unknown>
}

const refusal = (answer: CallAnswer): { code: string; message: string } => {
  if (answer.ok) throw new Error("expected a refusal, got a result")
  return { code: answer.code, message: answer.message }
}

const single = (account: HarnessAccount = {}, options: Record<string, unknown> = { access: "all", accounts: {} }) =>
  startHarness({ accounts: { default: { interviews: WORK, ...account } }, options, now: NOW })

const status = async (harness: { callTool: (method: string, input: unknown) => Promise<CallAnswer> }) => output(await harness.callTool("status", {}))

const accountsOf = (answer: Record<string, unknown>) => answer["accounts"] as { alias: string; state: string; reason?: string; owner?: unknown }[]

describe("status", () => {
  test("is ready for a connected server, with its credential owner and no next step", async () => {
    const harness = await single({ status: "connected" })
    try {
      const answer = await status(harness)
      expect(Object.keys(answer).sort()).toEqual(["accounts", "host", "name", "nextStep", "state", "unguardedAgents", "version"])
      expect(answer).toMatchObject({
        name: "ashby",
        version: "0.0.0-beta.7",
        host: { version: "2.6.7", range: "2.6.7", tested: [] },
        state: "ready",
        accounts: [{ alias: "default", state: "ready", owner: { id: "ashby:credential:cred-default", verified: false } }],
        unguardedAgents: [],
        nextStep: null,
      })
    } finally {
      await harness.dispose()
    }
  })

  test("reports a pending server as error while still connecting", async () => {
    const harness = await single({ status: "pending" })
    try {
      const answer = await status(harness)
      expect(answer["state"]).toBe("error")
      expect(accountsOf(answer)).toEqual([{ alias: "default", state: "error", reason: "the server is still connecting" }])
      expect(String(answer["nextStep"])).toContain("Ask again in a few seconds.")
    } finally {
      await harness.dispose()
    }
  })

  test("needs a sign-in for a server that needs auth, naming /mcps and opencode mcp auth", async () => {
    const harness = await single({ status: "needs_auth" })
    try {
      const answer = await status(harness)
      expect(answer["state"]).toBe("needs_sign_in")
      expect(accountsOf(answer)).toEqual([
        {
          alias: "default",
          state: "needs_sign_in",
          reason: "ashby needs a sign-in. Open /mcps, choose ashby and sign in, or run: opencode mcp auth ashby",
        },
      ])
      expect(String(answer["nextStep"])).toBe("Open /mcps, choose ashby and sign in, or run: opencode mcp auth ashby")
      expect(harness.calls).toEqual([])
    } finally {
      await harness.dispose()
    }
  })

  test("never sends a person to /connect in src/ for MCP server sign-in", async () => {
    const { readdirSync, readFileSync } = await import("node:fs")
    const { join } = await import("node:path")
    const { fileURLToPath } = await import("node:url")
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith(".ts") ? [join(dir, entry.name)] : [],
      )
    const srcRoot = fileURLToPath(new URL("../../src", import.meta.url))
    const hits = walk(srcRoot).filter((file) => readFileSync(file, "utf8").includes("/connect"))
    expect(hits).toEqual([])
  })

  test("reports a disabled, failed or missing server as that alias's error, with a redacted reason", async () => {
    const cases: { account: HarnessAccount; text: string }[] = [
      { account: { status: "disabled" }, text: "disabled" },
      { account: { status: "failed", reason: "Bad gateway?token=SECRET-7" }, text: "Bad gateway" },
      { account: { status: "missing" }, text: "not registered" },
    ]
    for (const item of cases) {
      const harness = await single(item.account)
      try {
        const answer = await status(harness)
        // `statusAnswer` keeps the plugin's own state ready: the alias carries the error and its reason.
        expect(answer["state"]).toBe("ready")
        const [entry] = accountsOf(answer)
        expect(entry!.state).toBe("error")
        expect(String(entry!.reason)).toContain(item.text)
        expect(String(entry!.reason)).not.toContain("SECRET-7")
        expect(answer["nextStep"]).toBeNull()
      } finally {
        await harness.dispose()
      }
    }
  })

  test("reports an unknown host status string as that alias's error without breaking sibling accounts", async () => {
    const harness = await startHarness({
      accounts: {
        work: { interviews: WORK, status: "connected" },
        personal: { status: "mystery_state" as never },
      },
      now: NOW,
    })
    try {
      const answer = await status(harness)
      expect(accountsOf(answer)).toMatchObject([
        { alias: "work", state: "ready" },
        { alias: "personal", state: "error", reason: "the ashby-personal server reported an unknown state" },
      ])
    } finally {
      await harness.dispose()
    }
  })

  test("reports every alias, and the aggregate follows the worst state", async () => {
    const harness = await startHarness({
      accounts: { work: { interviews: WORK }, personal: { status: "needs_auth" } },
      now: NOW,
    })
    try {
      const answer = await status(harness)
      expect(accountsOf(answer).map((entry) => [entry.alias, entry.state])).toEqual([
        ["work", "ready"],
        ["personal", "needs_sign_in"],
      ])
      expect(answer["state"]).toBe("needs_sign_in")
    } finally {
      await harness.dispose()
    }
  })

  test("names an agent whose own later allow widens the generated rules", async () => {
    const harness = await startHarness({
      accounts: { work: { interviews: WORK }, personal: {} },
      options: { access: "ask-changes", accounts: { work: {}, personal: {} } },
      looseAgent: true,
      now: NOW,
    })
    try {
      expect((await status(harness))["unguardedAgents"]).toEqual(["loose"])
    } finally {
      await harness.dispose()
    }
  })

  test("treats an unreadable agent list as unknown, never zero", async () => {
    const harness = await startHarness({
      accounts: { work: { interviews: WORK }, personal: {} },
      agentListThrows: true,
      now: NOW,
    })
    try {
      const answer = await status(harness)
      expect(answer["state"]).toBe("error")
      expect(answer["unguardedAgents"]).toEqual([])
      expect(String(answer["nextStep"])).toContain("could not read the agent list")
    } finally {
      await harness.dispose()
    }
  })
})

describe("accounts", () => {
  test("asks for an account when there are two, and names both aliases", async () => {
    const harness = await startHarness({ accounts: { work: { interviews: WORK }, personal: {} }, now: NOW })
    try {
      const required = refusal(await harness.callTool("events_list", {}))
      expect(required.code).toBe("ACCOUNT_REQUIRED")
      expect(required.message).toContain("work")
      expect(required.message).toContain("personal")
      expect(required.message).toContain("Next step: ")
      expect(refusal(await harness.callTool("probe", {})).code).toBe("ACCOUNT_REQUIRED")
      expect(refusal(await harness.callTool("status", { account: "work" })).code).toBe("INPUT_INVALID")
    } finally {
      await harness.dispose()
    }
  })

  test("refuses an alias the plugin does not serve", async () => {
    const harness = await startHarness({ accounts: { work: { interviews: WORK }, personal: {} }, now: NOW })
    try {
      const answer = refusal(await harness.callTool("events_list", { account: "nobodyhere" }))
      expect(answer.code).toBe("ACCOUNT_UNKNOWN")
      expect(answer.message).toContain("work")
      expect(answer.message).toContain("personal")
      expect(answer.message).toContain("Next step: ")
    } finally {
      await harness.dispose()
    }
  })

  test("with one default account, needs no account and names the default credential", async () => {
    const harness = await single()
    try {
      expect(output(await harness.callTool("probe", {}))["account"]).toBe("default")
      expect((output(await harness.callTool("probe", {}))["owner"] as { id: string }).id).toBe("ashby:credential:cred-default")
      expect((output(await harness.callTool("events_list", { since: "2026-11-17T00:00:00Z" }))["events"] as unknown[]).length).toBe(1)
      expect(refusal(await harness.callTool("events_list", { account: "work" })).code).toBe("ACCOUNT_UNKNOWN")
    } finally {
      await harness.dispose()
    }
  })

  test("refuses an invalid alias at setup with OPTIONS_INVALID", async () => {
    await expect(startHarness({ accounts: { Work: {} }, options: { access: "all", accounts: { Work: {} } }, now: NOW })).rejects.toThrow(/OPTIONS_INVALID/)
  })

  test("registers, lists, resolves and revokes default, work and personal independently without mutating active credentials", async () => {
    const harness = await startHarness({
      accounts: {
        default: { interviews: WORK },
        work: { interviews: WORK },
        personal: { status: "needs_auth", credential: null },
      },
      options: { access: "all", accounts: { default: {}, work: {}, personal: {} } },
      now: NOW,
    })
    try {
      const listed = output(await harness.callTool("accounts_list", {})) as {
        accounts: Array<{ account: string; server: string; integrationID?: string; credentialID?: string; label?: string; active: boolean }>
        trust: string
      }
      const compiled = inlineOutputSchema(ACCOUNTS_SCHEMA)
      expect(compiled.problem).toBeUndefined()
      expect(compiled.check?.(listed).ok).toBe(true)
      expect(listed).toEqual({
        accounts: [
          { account: "default", server: "ashby", integrationID: "ashby", credentialID: "cred-default", label: "Ashby sign-in", active: true },
          { account: "work", server: "ashby-work", integrationID: "ashby-work", credentialID: "cred-work", label: "Ashby (work)", active: true },
          { account: "personal", server: "ashby-personal", integrationID: "ashby-personal", active: false },
        ],
        trust: "untrusted",
      })

      expect(output(await harness.callTool("probe", { account: "default" }))["account"]).toBe("default")
      expect(output(await harness.callTool("probe", { account: "work" }))["account"]).toBe("work")
      expect(refusal(await harness.callTool("probe", { account: "personal" })).code).toBe("NEEDS_SIGN_IN")

      // Revoking work clears only work, leaving default connected and personal unchanged.
      await harness.revokeAlias("work")
      const afterRevoke = output(await harness.callTool("accounts_list", {})) as typeof listed
      expect(afterRevoke.accounts).toEqual([
        { account: "default", server: "ashby", integrationID: "ashby", credentialID: "cred-default", label: "Ashby sign-in", active: true },
        { account: "work", server: "ashby-work", integrationID: "ashby-work", active: false },
        { account: "personal", server: "ashby-personal", integrationID: "ashby-personal", active: false },
      ])
      expect(output(await harness.callTool("probe", { account: "default" }))["account"]).toBe("default")
      expect(refusal(await harness.callTool("probe", { account: "work" })).code).toBe("NEEDS_SIGN_IN")

      expect(refusal(await harness.callTool("accounts_list", { extra: "work" })).code).toBe("INPUT_INVALID")
    } finally {
      await harness.dispose()
    }
  })

  test("disconnecting one alias via event stream revokes only that alias", async () => {
    const servers = new Map<string, unknown>()
    const states: Record<"default" | "work" | "personal", "connected" | "needs_auth"> = {
      default: "connected",
      work: "connected",
      personal: "connected",
    }
    const activeCreds: Record<string, { type: "credential"; id: string; label: string } | undefined> = {
      ashby: { type: "credential", id: "cred_default", label: "Default User" },
      "ashby-work": { type: "credential", id: "cred_work", label: "Work User" },
      "ashby-personal": { type: "credential", id: "cred_personal", label: "Personal User" },
    }
    let emitEvent: ((event: unknown) => void) | undefined
    let closeEvents: (() => void) | undefined
    const storage = new Map<string, unknown>()
    const ctx: AccountsContext = {
      storage: {
        get: async (key) => storage.get(key),
        set: async (key, value) => void storage.set(key, value),
      },
      integration: {
        transform: async () => undefined,
        connection: {
          active: async (integrationID) => activeCreds[integrationID],
        },
      },
      mcp: {
        transform: async (callback) => {
          callback({ set: (name: string, config: unknown) => void servers.set(name, config) })
          return { dispose: async () => undefined }
        },
        list: async () => ({
          data: [
            { name: "ashby", status: { status: states.default }, integrationID: "ashby" },
            { name: "ashby-work", status: { status: states.work }, integrationID: "ashby-work" },
            { name: "ashby-personal", status: { status: states.personal }, integrationID: "ashby-personal" },
          ],
        }),
      },
      event: {
        subscribe: ({ signal }) => ({
          async *[Symbol.asyncIterator]() {
            while (signal?.aborted !== true) {
              const next = await new Promise<unknown | undefined>((resolve) => {
                emitEvent = resolve
                closeEvents = () => resolve(undefined)
                signal?.addEventListener("abort", () => resolve(undefined), { once: true })
              })
              if (next === undefined) break
              yield next
            }
          },
        }),
      },
    }

    const revoked: string[] = []
    const options = { accounts: { default: {}, work: {}, personal: {} } }
    const reg = await registerAshbyAccounts(
      ctx,
      manifest,
      options,
      (oauth) => ({ type: "remote", url: "https://mcp.ashbyhq.com/mcp/v1", oauth: oauth ?? {} }),
      {
        onRevoke: (alias) => void revoked.push(alias),
      },
    )
    const plan = planAccountsOf(manifest, options)
    expect(plan.ok).toBe(true)
    if (plan.ok) {
      expect(resolveAccount(plan.value.accounts, { account: "default" })).toEqual({ ok: true, alias: "default" })
      expect(resolveAccount(plan.value.accounts, { account: "work" })).toEqual({ ok: true, alias: "work" })
      expect(resolveAccount(plan.value.accounts, { account: "personal" })).toEqual({ ok: true, alias: "personal" })
    }
    await new Promise((resolve) => setTimeout(resolve, 10))
    states.work = "needs_auth"
    activeCreds["ashby-work"] = undefined
    emitEvent?.({ type: "mcp.status.changed", data: { server: "ashby-work" } })
    await new Promise((resolve) => setTimeout(resolve, 10))
    closeEvents?.()
    await reg.dispose()

    expect([...servers.keys()]).toEqual(["ashby", "ashby-work", "ashby-personal"])
    expect(revoked).toEqual(["work"])
  })

  test("replacing one alias's credential (cred_a -> cred_b) via event stream revokes only that alias", async () => {
    const servers = new Map<string, unknown>()
    const activeCreds: Record<string, { type: "credential"; id: string; label: string } | undefined> = {
      ashby: { type: "credential", id: "cred_default", label: "Default User" },
      "ashby-work": { type: "credential", id: "cred_a", label: "Work User A" },
      "ashby-personal": { type: "credential", id: "cred_personal", label: "Personal User" },
    }
    let emitEvent: ((event: unknown) => void) | undefined
    let closeEvents: (() => void) | undefined
    const storage = new Map<string, unknown>()
    const ctx: AccountsContext = {
      storage: {
        get: async (key) => storage.get(key),
        set: async (key, value) => void storage.set(key, value),
      },
      integration: {
        transform: async () => undefined,
        connection: {
          active: async (integrationID) => activeCreds[integrationID],
        },
      },
      mcp: {
        transform: async (callback) => {
          callback({ set: (name: string, config: unknown) => void servers.set(name, config) })
          return { dispose: async () => undefined }
        },
        list: async () => ({
          data: [
            { name: "ashby", status: { status: "connected" }, integrationID: "ashby" },
            { name: "ashby-work", status: { status: "connected" }, integrationID: "ashby-work" },
            { name: "ashby-personal", status: { status: "connected" }, integrationID: "ashby-personal" },
          ],
        }),
      },
      event: {
        subscribe: ({ signal }) => ({
          async *[Symbol.asyncIterator]() {
            while (signal?.aborted !== true) {
              const next = await new Promise<unknown | undefined>((resolve) => {
                emitEvent = resolve
                closeEvents = () => resolve(undefined)
                signal?.addEventListener("abort", () => resolve(undefined), { once: true })
              })
              if (next === undefined) break
              yield next
            }
          },
        }),
      },
    }

    const revoked: string[] = []
    let statusChanges = 0
    const options = { accounts: { default: {}, work: {}, personal: {} } }
    const reg = await registerAshbyAccounts(
      ctx,
      manifest,
      options,
      (oauth) => ({ type: "remote", url: "https://mcp.ashbyhq.com/mcp/v1", oauth: oauth ?? {} }),
      {
        onRevoke: (alias) => void revoked.push(alias),
        onStatusChange: () => {
          statusChanges += 1
        },
      },
    )
    await new Promise((resolve) => setTimeout(resolve, 10))
    const initialStatusChanges = statusChanges
    expect(initialStatusChanges).toBeGreaterThanOrEqual(1)
    activeCreds["ashby-work"] = { type: "credential", id: "cred_b", label: "Work User B" }
    emitEvent?.({ type: "credential.switched" })
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(revoked).toEqual(["work"])
    // After revoke clears lastState, the very next connected event must invoke onStatusChange again.
    await reg.revoke("work")
    emitEvent?.({ type: "credential.switched" })
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(statusChanges).toBeGreaterThan(initialStatusChanges)
    closeEvents?.()
    await reg.dispose()

    expect([...servers.keys()]).toEqual(["ashby", "ashby-work", "ashby-personal"])
  })

  test("registers an OAuth client from metadata when clientId is supplied, caches client_id, and handles redirectUri-only and absent oauth", async () => {
    const metadataUrl = "https://app.example.test/oauth/client.json"
    const redirectUri = "https://app.example.test/connected"
    const makeCtx = (storage: Map<string, unknown>) => {
      const servers = new Map<string, unknown>()
      const ctx: AccountsContext = {
        storage: {
          get: async (key) => storage.get(key),
          set: async (key, value) => void storage.set(key, value),
        },
        integration: { transform: async () => undefined },
        mcp: {
          transform: async (callback) => {
            callback({ set: (name: string, config: unknown) => void servers.set(name, config) })
            return { dispose: async () => undefined }
          },
        },
      }
      return { ctx, servers }
    }

    // (a) Both clientId and redirectUri: fetch metadata, POST RFC 7591 registration, ignore client_secret, persist and reuse client_id.
    const ignoredFieldValue = ["ignored", "response", "value"].join("-")
    const calls: Array<{ url: string; method: string; body?: Record<string, unknown> }> = []
    const fakeFetch: typeof globalThis.fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url
      const method = init?.method ?? "GET"
      const body = typeof init?.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : undefined
      calls.push({ url, method, ...(body === undefined ? {} : { body }) })
      if (url === metadataUrl && method === "GET") {
        return new Response(
          JSON.stringify({
            client_name: "Example Hiring App",
            logo_uri: "https://app.example.test/logo.png",
            client_uri: "https://app.example.test",
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        )
      }
      if (url === REGISTRATION_ENDPOINT && method === "POST") {
        const reply: Record<string, unknown> = { client_id: "ashby-dcr-client-42" }
        reply["client_secret"] = ignoredFieldValue
        return new Response(JSON.stringify(reply), { status: 201, headers: { "content-type": "application/json" } })
      }
      throw new Error(`unexpected fetch: ${method} ${url}`)
    }

    const storage = new Map<string, unknown>()
    const first = makeCtx(storage)
    const optionsWithBoth = {
      access: "all",
      accounts: { work: {} },
      oauth: { clientId: metadataUrl, redirectUri },
    }
    const reg1 = await registerAshbyAccounts(first.ctx, manifest, optionsWithBoth, serverConfig, { fetch: fakeFetch })
    await reg1.dispose()

    expect(calls).toEqual([
      { url: metadataUrl, method: "GET" },
      {
        url: REGISTRATION_ENDPOINT,
        method: "POST",
        body: {
          client_name: "Example Hiring App",
          logo_uri: "https://app.example.test/logo.png",
          client_uri: "https://app.example.test",
          redirect_uris: [redirectUri],
          grant_types: ["authorization_code", "refresh_token"],
          response_types: ["code"],
          token_endpoint_auth_method: "none",
        },
      },
    ])
    const storedKey = `oauth.dcr.v1:${REGISTRATION_ENDPOINT}`
    expect(storage.get(storedKey)).toMatchObject({
      clientId: "ashby-dcr-client-42",
      registrationEndpoint: REGISTRATION_ENDPOINT,
      clientMetadataUrl: metadataUrl,
      redirectUri,
    })
    expect(JSON.stringify([...storage.entries()])).not.toContain(ignoredFieldValue)
    expect(first.servers.get("ashby-work")).toEqual({
      type: "remote",
      url: "https://mcp.ashbyhq.com/mcp/v1",
      oauth: { client_id: "ashby-dcr-client-42", redirect_uri: redirectUri },
      timeout: { execution: 120_000 },
    })

    // Second setup reuses cached client_id without fetching or re-registering.
    let secondCalls = 0
    const secondFetch: typeof globalThis.fetch = async () => {
      secondCalls += 1
      throw new Error("should not call fetch when client_id is cached")
    }
    const second = makeCtx(storage)
    const reg2 = await registerAshbyAccounts(second.ctx, manifest, optionsWithBoth, serverConfig, { fetch: secondFetch })
    await reg2.dispose()
    expect(secondCalls).toBe(0)
    expect(second.servers.get("ashby-work")).toEqual({
      type: "remote",
      url: "https://mcp.ashbyhq.com/mcp/v1",
      oauth: { client_id: "ashby-dcr-client-42", redirect_uri: redirectUri },
      timeout: { execution: 120_000 },
    })

    // Registration failure propagates cleanly rather than downgrading.
    const failing = makeCtx(new Map<string, unknown>())
    const failingFetch: typeof globalThis.fetch = async () => new Response("down", { status: 503 })
    await expect(registerAshbyAccounts(failing.ctx, manifest, optionsWithBoth, serverConfig, { fetch: failingFetch })).rejects.toThrow(/UNAVAILABLE/)

    // (b) redirectUri only: no fetch/register, passes strictly { redirect_uri }.
    let redirectOnlyCalls = 0
    const redirectOnlyFetch: typeof globalThis.fetch = async () => {
      redirectOnlyCalls += 1
      throw new Error("should not call fetch when clientId is omitted")
    }
    const redirectOnly = makeCtx(new Map<string, unknown>())
    const reg3 = await registerAshbyAccounts(redirectOnly.ctx, manifest, { access: "all", accounts: { work: {} }, oauth: { redirectUri } }, serverConfig, {
      fetch: redirectOnlyFetch,
    })
    await reg3.dispose()
    expect(redirectOnlyCalls).toBe(0)
    expect(redirectOnly.servers.get("ashby-work")).toEqual({
      type: "remote",
      url: "https://mcp.ashbyhq.com/mcp/v1",
      oauth: { redirect_uri: redirectUri },
      timeout: { execution: 120_000 },
    })

    // (c) Absent options.oauth: no fetch/register, passes strictly {}.
    let absentCalls = 0
    const absentFetch: typeof globalThis.fetch = async () => {
      absentCalls += 1
      throw new Error("should not call fetch when options.oauth is absent")
    }
    const absent = makeCtx(new Map<string, unknown>())
    const reg4 = await registerAshbyAccounts(absent.ctx, manifest, { access: "all", accounts: { work: {} } }, serverConfig, { fetch: absentFetch })
    await reg4.dispose()
    expect(absentCalls).toBe(0)
    expect(absent.servers.get("ashby-work")).toEqual({
      type: "remote",
      url: "https://mcp.ashbyhq.com/mcp/v1",
      oauth: {},
      timeout: { execution: 120_000 },
    })

    // (d) Rejections continue to throw OPTIONS_INVALID.
    await expect(
      startHarness({
        accounts: { work: {} },
        options: {
          access: "all",
          accounts: { work: {} },
          oauth: { redirectUri, clientSecret: "secret" },
        },
        now: NOW,
      }),
    ).rejects.toThrow(/OPTIONS_INVALID/)

    await expect(
      startHarness({
        accounts: { work: {} },
        options: {
          access: "all",
          accounts: { work: {} },
          oauth: { redirectUri: "https://app.example.test:8443/connected" },
        },
        now: NOW,
      }),
    ).rejects.toThrow(/OPTIONS_INVALID/)
  })

  test("adds and removes dynamic accounts live without restarting or disturbing sibling accounts", async () => {
    const harness = await startHarness({
      accounts: { work: { interviews: WORK } },
      options: { access: "all", accounts: { work: {} } },
      now: NOW,
      answerAsks: true,
    })
    try {
      const added = output(await harness.callTool("accounts_add", { label: "Second Workspace" })) as {
        alias: string
        name: string
        addedAt: string
        label?: string
        problems: string[]
      }
      expect(added.alias).toMatch(/^a[0-9a-f]{12}$/)
      expect(added.name).toBe(`ashby-${added.alias}`)
      expect(added.problems).toEqual([])

      const listedAfterAdd = output(await harness.callTool("accounts_list", {})) as {
        accounts: Array<{ account: string; server: string; active: boolean }>
      }
      expect(listedAfterAdd.accounts.map((entry) => entry.account)).toEqual(["work", added.alias])

      const statusAfterAdd = await status(harness)
      expect(accountsOf(statusAfterAdd).map((entry) => entry.alias)).toEqual(["work", added.alias])

      // Removing a static alias is refused.
      expect(refusal(await harness.callTool("accounts_remove", { alias: "work" })).code).toBe("INPUT_INVALID")

      const removed = output(await harness.callTool("accounts_remove", { alias: added.alias })) as {
        alias: string
        name: string
        removed: boolean
        problems: string[]
      }
      expect(removed).toEqual({ alias: added.alias, name: `ashby-${added.alias}`, removed: true, problems: [] })

      const listedAfterRemove = output(await harness.callTool("accounts_list", {})) as {
        accounts: Array<{ account: string; server: string; active: boolean }>
      }
      expect(listedAfterRemove.accounts.map((entry) => entry.account)).toEqual(["work"])
      expect(output(await harness.callTool("probe", { account: "work" }))["account"]).toBe("work")
    } finally {
      await harness.dispose()
    }
  })

  test("keeps bundled skills quiet while disconnected and registers them once connected", async () => {
    const harness = await startHarness({
      accounts: { work: { status: "needs_auth", credential: null } },
      now: NOW,
    })
    try {
      expect(harness.skillIds).toEqual([])
      harness.setServerState("work", "connected")
      await status(harness)
      expect([...harness.skillIds].sort()).toEqual(["ashby", "ashby-write"])
      harness.setServerState("work", "needs_auth")
      await status(harness)
      expect(harness.skillIds).toEqual([])
    } finally {
      await harness.dispose()
    }
  })
})
