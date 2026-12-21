/**
 * The fixture's signed grants: a host key generated once, and the five cases #40 names, written beside the recording.
 *
 * This module is a recorder's helper, never runtime code: the plugin itself verifies grants through `register`'s own
 * wiring, and the key here is a test key that signs nothing but the fixture's recorded cases. The seed is fixed, so
 * recording the fixture twice produces the same bytes: `UPDATE_FIXTURES=1 npx vitest run test/conformance/fixture.test.ts`.
 */
import { createHash, createPrivateKey, createPublicKey } from "node:crypto"
import { signGrant } from "@we-the-rebel-alliance/plugin-contract/grant"

/** The fixture's fixed signing seed: 32 bytes, so the same recording signs the same tokens. */
const SEED = Buffer.alloc(32, 7)
/** An Ed25519 private key in PKCS#8, from a raw 32-byte seed. */
const PKCS8 = Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), SEED])

const key = createPrivateKey({ key: PKCS8, format: "der", type: "pkcs8" })
const publicPem = String(createPublicKey(key).export({ type: "spki", format: "pem" })).trim()

const KID = "host_2026_12"
const AUDIENCE = "@we-the-rebel-alliance/ashby-plugin"
const CONSUMER = "consumer:ashby-fixture"
/** The manifest hash the recorded cases bind: a fixed stand-in, so the bytes do not move with the manifest. */
const MANIFEST = `sha256:${"a".repeat(64)}`
const NOW = 1800000000
const ACCOUNT = "work"
const ACT = "ashby.note"
const CAPABILITY = "ashby.commit_note"

/** The plan input the two cases bind, as a plan's commit carries it. */
const INPUT = { planId: "plan_fixture_note_1" }

const base = {
  key,
  kid: KID,
  audience: AUDIENCE,
  consumer: CONSUMER,
  capability: CAPABILITY,
  account: ACCOUNT,
  act: ACT,
  manifest: MANIFEST,
  cfm: true as const,
}

const valid = signGrant({ ...base, input: INPUT, iat: NOW - 5, exp: NOW + 55, jti: "ashby_note_valid_1" })
const request = {
  act: ACT,
  actions: { [ACT]: "required" },
  audience: AUDIENCE,
  consumer: CONSUMER,
  capability: CAPABILITY,
  account: ACCOUNT,
  scope: {},
  manifest: MANIFEST,
  now: NOW,
}

/** One recorded grant case, as the fixture's `grants.cases` carries it. */
interface GrantCase {
  readonly name: string
  readonly token: string
  readonly input: Readonly<Record<string, unknown>>
  readonly request: Readonly<Record<string, unknown>>
  readonly store: { readonly used: readonly string[] }
  readonly expect: { readonly ok: boolean; readonly code?: string }
}

const cases: readonly GrantCase[] = [
  { name: "valid", token: valid, input: INPUT, request, store: { used: [] }, expect: { ok: true } },
  {
    name: "wrong audience",
    token: signGrant({ ...base, audience: "@we-the-rebel-alliance/other-plugin", input: INPUT, iat: NOW - 5, exp: NOW + 55, jti: "ashby_note_wrong_aud_1" }),
    input: INPUT,
    request,
    store: { used: [] },
    expect: { ok: false, code: "GRANT_AUDIENCE_MISMATCH" },
  },
  { name: "replayed", token: valid, input: INPUT, request, store: { used: ["ashby_note_valid_1"] }, expect: { ok: false, code: "GRANT_REPLAYED" } },
  {
    name: "expired",
    token: signGrant({ ...base, input: INPUT, iat: 1799999000, exp: 1799999060, jti: "ashby_note_expired_1" }),
    input: INPUT,
    request,
    store: { used: [] },
    expect: { ok: false, code: "GRANT_EXPIRED" },
  },
  {
    name: "digest mismatch",
    token: signGrant({ ...base, input: { planId: "plan_fixture_note_2" }, iat: NOW - 5, exp: NOW + 55, jti: "ashby_note_digest_1" }),
    input: INPUT,
    request,
    store: { used: [] },
    expect: { ok: false, code: "GRANT_DIGEST_MISMATCH" },
  },
]

/** The `grants` block the fixture carries. */
export const grants = { publicKey: publicPem, cases }

/** The seed's own digest, so a test can name it without a credential in the source. */
export const KEY_DIGEST = `sha256:${createHash("sha256").update(SEED).digest("hex")}`
