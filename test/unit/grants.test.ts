/**
 * The fixture's recorded grants: the host key verifies the recorded cases, and each refusal is the one the recording
 * names. The recording is the plugin's evidence that a host-signed, single-use grant reaches a commit, so this test reads
 * it exactly as the conformance kit does and proves every case, without a credential: the key is the fixture's own.
 */
import { readFileSync } from "node:fs"
import { verifyGrant } from "@we-the-rebel-alliance/plugin-contract/grant"
import { describe, expect, test } from "vitest"

interface Case {
  readonly name: string
  readonly token: string
  readonly input: Readonly<Record<string, unknown>>
  readonly request: Readonly<Record<string, unknown>>
  readonly store: { readonly used: readonly string[] }
  readonly expect: { readonly ok: boolean; readonly code?: string }
}

const fixture = JSON.parse(readFileSync(new URL("../../fixtures/conformance.json", import.meta.url), "utf8")) as {
  readonly grants: { readonly publicKey: string; readonly cases: readonly Case[] }
}

/** Verify one case as the contract's verifier does, with a store seeded by the recording. */
async function outcome(item: Case) {
  const used = new Set(item.store.used)
  const request = item.request as {
    readonly act: string
    readonly actions: Readonly<Record<string, string>>
    readonly audience: string
    readonly consumer: string
    readonly capability: string
    readonly account: string
    readonly scope: Readonly<Record<string, readonly string[]>>
    readonly manifest: string
    readonly now: number
  }
  return verifyGrant({
    grant: item.token,
    input: item.input,
    act: request.act,
    actions: request.actions as Readonly<Record<string, "required">>,
    keys: { keys: { host_2026_12: fixture.grants.publicKey } },
    audience: request.audience,
    consumer: request.consumer,
    capability: request.capability,
    account: request.account,
    scope: request.scope,
    manifest: request.manifest,
    now: request.now,
    store: {
      async consume(claims) {
        if (used.has(claims.jti)) return false
        used.add(claims.jti)
        return true
      },
    },
  })
}

describe("the recorded grants", () => {
  test("records a host public key, a valid grant and the four refusals #40 names", () => {
    expect(fixture.grants.publicKey.startsWith("-----BEGIN PUBLIC KEY-----")).toBe(true)
    expect(fixture.grants.cases.map((item) => item.name)).toEqual(["valid", "wrong audience", "replayed", "expired", "digest mismatch"])
    expect(fixture.grants.cases.map((item) => item.expect)).toEqual([
      { ok: true },
      { ok: false, code: "GRANT_AUDIENCE_MISMATCH" },
      { ok: false, code: "GRANT_REPLAYED" },
      { ok: false, code: "GRANT_EXPIRED" },
      { ok: false, code: "GRANT_DIGEST_MISMATCH" },
    ])
  })

  test("every case verifies or is refused exactly as it is recorded", async () => {
    for (const item of fixture.grants.cases) {
      const answer = await outcome(item)
      expect({ name: item.name, ok: answer.ok }).toEqual({ name: item.name, ok: item.expect.ok })
      if (!answer.ok) expect({ name: item.name, code: answer.code }).toEqual({ name: item.name, code: item.expect.code })
    }
  })

  test("the recorded cases bind the note action's commit", () => {
    for (const item of fixture.grants.cases) {
      expect(item.request["act"]).toBe("ashby.note")
      expect(item.request["capability"]).toBe("ashby.commit_note")
      expect(item.request["account"]).toBe("work")
    }
  })
})
