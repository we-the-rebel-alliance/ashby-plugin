/**
 * The account events of contract §19: one recorder per handler table, and every status list gives it its accounts.
 *
 * An account that becomes ready writes `account.signed_in`, one that was ready and now needs a sign-in writes
 * `account.signed_out`, one that has never signed in writes `account.needs_sign_in`, and a repeated state writes
 * nothing, so reading status often adds no noise. The event carries the alias, the new state and never a credential.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, test } from "vitest"
import { type Harness, startHarness } from "../support/harness.ts"

const NOW = Date.parse("2026-11-20T12:00:00.000Z")

/** One line of the plugin's local event log: its type and its `{ value }` fields. */
interface EventLine {
  readonly type: string
  readonly data: Record<string, { readonly value: unknown }>
}

/** The account events the plugin wrote under this test file's data root, oldest first. */
function accountEvents(): { type: string; account: unknown; state: unknown }[] {
  const path = join(process.env["XDG_DATA_HOME"] ?? "", "opencode", "plugin-data", "ashby", "events.jsonl")
  let text: string
  try {
    text = readFileSync(path, "utf8")
  } catch {
    return []
  }
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as EventLine)
    .filter((event) => event.type.startsWith("account."))
    .map((event) => ({ type: event.type, account: event.data["account"]?.value, state: event.data["state"]?.value }))
}

const status = async (harness: Harness) => {
  const answer = await harness.callTool("status", {})
  if (!answer.ok) throw new Error(`status refused: ${answer.code}: ${answer.message}`)
}

describe("the account event envelope", () => {
  test("writes one event per account whose state changed, and nothing when the state repeats", async () => {
    const harness = await startHarness({ accounts: { work: {}, personal: { status: "needs_auth" } }, now: NOW })
    try {
      await status(harness)
      expect(accountEvents()).toEqual([
        { type: "account.signed_in.v1", account: "work", state: "ready" },
        { type: "account.needs_sign_in.v1", account: "personal", state: "needs_sign_in" },
      ])

      // An unchanged status writes nothing, however often it is read.
      await status(harness)
      await status(harness)
      expect(accountEvents()).toHaveLength(2)

      // A ready account whose sign-in lapses writes its one sign-out, naming the new state.
      harness.setServerState("work", "needs_auth")
      await status(harness)
      expect(accountEvents()).toEqual([
        { type: "account.signed_in.v1", account: "work", state: "ready" },
        { type: "account.needs_sign_in.v1", account: "personal", state: "needs_sign_in" },
        { type: "account.signed_out.v1", account: "work", state: "needs_sign_in" },
      ])

      // And it writes nothing more until it changes again.
      await status(harness)
      expect(accountEvents()).toHaveLength(3)
    } finally {
      await harness.dispose()
    }
  })
})
