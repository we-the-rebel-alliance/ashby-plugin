/**
 * The conformance recording: the real handlers, provider and register, with a faithful fake of Ashby's MCP transport.
 *
 * Every answer in `fixtures/conformance.json` is produced here, for two synthetic aliases (`work` and `personal`), by
 * the same code OpenCode runs: the tool door validates the input, resolves the account, asserts the method's permission,
 * runs the handler, checks the output and maps a refusal. The fixture is regenerated deterministically and the test
 * fails on drift; `UPDATE_FIXTURES=1` writes it. Every person, job, id and link is invented.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { eventHash, probeResultProblems, resultProblems, type SourceEvent } from "@we-the-rebel-alliance/plugin-contract/events"
import { redactValue } from "@we-the-rebel-alliance/plugin-contract/kit"
import { describe, expect, test } from "vitest"
import { packageName } from "../../src/manifest.ts"
import { type InterviewRecord, startHarness } from "../support/harness.ts"

const FILE = new URL("../../fixtures/conformance.json", import.meta.url)
const NOW = Date.parse("2026-11-20T12:00:00.000Z")
const SINCE = "2026-11-17T00:00:00Z"
const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
const PERSON = "123e4567-e89b-12d3-a456-426614174000"

/** One form, as Ashby answers `feedbackFormDefinition.info`; every id and title is invented. */
const FORM_ANSWER = {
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

/** The submission Ashby answers, with the instance its own example names. */
const SUBMITTED = {
  submittedFormInstance: {
    id: "0209ec12-0611-4c74-8b86-2cce35acfc46",
    formDefinition: FORM_ANSWER.formDefinition,
    submittedValues: { technical_score: { score: 4 }, feedback: { type: "text/plain", value: "Strong systems design, clear trade-offs." } },
  },
}

const isEvent = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  typeof (value as Record<string, unknown>)["external_id"] === "string" &&
  typeof (value as Record<string, unknown>)["hash"] === "string" &&
  Array.isArray((value as Record<string, unknown>)["actors"])
const withoutHash = (event: Record<string, unknown>) => Object.fromEntries(Object.entries(event).filter(([key]) => key !== "hash"))

/**
 * The kit's own redaction, then its hash-repair walk: `redactValue` replaces credentials and personal data, and an
 * event whose redacted fields changed gets a hash of the redacted content, because the recorded hash covered the raw
 * one. The fixture is written and compared redacted, so `plugin-kit record --check` has nothing left to do.
 */
const redact = <T>(value: T): T => {
  const redacted = redactValue(value) as T
  const walk = (before: unknown, after: unknown): unknown => {
    if (Array.isArray(before) && Array.isArray(after)) return after.map((item, index) => walk(before[index], item))
    if (typeof before !== "object" || before === null || Array.isArray(before)) return after
    if (typeof after !== "object" || after === null || Array.isArray(after)) return after
    const source = before as Record<string, unknown>
    const result = after as Record<string, unknown>
    for (const key of Object.keys(source)) result[key] = walk(source[key], result[key])
    if (!isEvent(source) || !isEvent(result)) return result
    if (eventHash(source as Omit<SourceEvent, "hash">) !== source["hash"]) {
      throw new Error(`the event ${source["external_id"]} records a hash that does not match its content`)
    }
    if (JSON.stringify(withoutHash(source)) !== JSON.stringify(withoutHash(result))) {
      result["hash"] = eventHash(result as Omit<SourceEvent, "hash">)
    }
    return result
  }
  return walk(value, redacted) as T
}

/** Work's interviews: three listed (one with contact details to mask), one cancelled, one too recent to settle. */
const WORK: InterviewRecord[] = [
  {
    interviewEventId: "iv-1005",
    interviewTitle: "Screen with ana@example.test",
    jobTitle: "Call +1 (415) 555-0100",
    startTime: "2026-11-17T12:00:00.000Z",
    candidate: { id: "cand-1005", name: "Eli Example", email: "eli@example.test", phone: "+1 415 555 0100" },
    interviewers: [{ id: "user-1001", name: "Ada Example", email: "ada@example.test" }],
    feedback: "strong hire",
    transcript: "a transcript that must never reach an event",
  },
  {
    interviewEventId: "iv-1001",
    interviewTitle: "Hiring manager screen",
    jobTitle: "Platform Engineer",
    startTime: "2026-11-18T10:00:00.000Z",
    candidate: { id: "cand-1001", name: "Casey Example" },
    interviewers: [{ id: "user-1001", name: "Ada Example" }],
    url: "https://app.ashbyhq.com/interviews/iv-1001?token=SECRET-1&utm_source=mail#top",
  },
  {
    interviewEventId: "iv-1002",
    interviewTitle: "Systems design",
    jobTitle: "Platform Engineer",
    startTime: "2026-11-19T09:00:00.000Z",
    candidate: { id: "cand-1002", name: "Drew Sample" },
    interviewers: [
      { id: "user-1001", name: "Ada Example" },
      { id: "user-1002", name: "Bo Example" },
    ],
  },
  { interviewEventId: "iv-1003", interviewTitle: "Debrief", startTime: "2026-11-18T15:00:00.000Z", status: "Cancelled" },
  { interviewEventId: "iv-1004", interviewTitle: "Too recent", startTime: "2026-11-20T11:45:00.000Z" },
]

const PERSONAL: InterviewRecord[] = [
  {
    interviewEventId: "iv-2001",
    interviewTitle: "Values interview",
    jobTitle: "Data Analyst",
    startTime: "2026-11-18T15:00:00.000Z",
    candidate: { id: "cand-2001", name: "Frankie Example" },
    interviewers: [{ id: "user-2001", name: "Gus Sample" }],
  },
]

const page = (answer: { ok: true; output: unknown } | { ok: false; code: string; message: string }): Record<string, unknown> => {
  if (!answer.ok) throw new Error(`expected a page, got ${answer.code}: ${answer.message}`)
  return answer.output as Record<string, unknown>
}

const refusal = (answer: { ok: true } | { ok: false; code: string; message: string }): { code: string; message: string } => {
  if (answer.ok) throw new Error("expected a refusal, got a result")
  return { code: answer.code, message: answer.message }
}

describe("the conformance recording", () => {
  test("records two aliases, their pages, probe, status and no bus event, and matches the committed fixture", async () => {
    const harness = await startHarness({
      accounts: {
        work: { interviews: WORK },
        personal: { interviews: PERSONAL },
      },
      emails: { work: "ana@example.test" },
      now: NOW,
      options: {
        access: "all",
        accounts: {
          work: { apiKeyEnv: "ASHBY_WORK_API_KEY" },
          personal: { apiKeyEnv: "ASHBY_PERSONAL_API_KEY" },
        },
      },
      env: { ASHBY_WORK_API_KEY: "fixture-example-key-work-0123456789", ASHBY_PERSONAL_API_KEY: "fixture-example-key-personal-01" },
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
    })
    try {
      // The two account refusals, before any provider read.
      const required = refusal(await harness.callTool("events_list", {}))
      expect(required.code).toBe("ACCOUNT_REQUIRED")
      expect(required.message).toContain("Next step: ")
      expect(required.message).toContain("work")
      expect(required.message).toContain("personal")
      const unknown = refusal(await harness.callTool("events_list", { account: "nobodyhere" }))
      expect(unknown.code).toBe("ACCOUNT_UNKNOWN")
      expect(unknown.message).toContain("Next step: ")

      const status = page(await harness.callTool("status", {}))
      expect(status).toMatchObject({ name: "ashby", state: "ready", unguardedAgents: [], nextStep: null })

      // The full page, then the same read one event at a time, then nothing new.
      const full = page(await harness.callTool("events_list", { source: "ashby", account: "work", since: SINCE }))
      expect(resultProblems(full, 100, 65_536)).toEqual([])
      expect((full["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-1005", "iv-1001", "iv-1002"])
      expect((full["events"] as { text: string }[]).every((event) => event.text === "")).toBe(true)
      expect((full["events"] as { title: string }[])[0]!.title).toBe("Screen with [email] — Call [phone]")
      expect((full["events"] as { url: string | null }[])[1]!.url).toBe("https://app.ashbyhq.com/interviews/iv-1001")
      const text = JSON.stringify(full)
      for (const absent of ["ana@example.test", "eli@example.test", "415", "555-0100", "strong hire", "a transcript", "SECRET-1", "utm_source"]) {
        expect({ absent, found: text.includes(absent) }).toEqual({ absent, found: false })
      }

      const one = page(await harness.callTool("events_list", { account: "work", since: SINCE, limit: 1 }))
      expect((one["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-1005"])
      expect(one["more"]).toBe(true)
      const two = page(await harness.callTool("events_list", { account: "work", cursor: one["cursor"], limit: 1 }))
      expect((two["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-1001"])
      expect(two["more"]).toBe(true)
      const three = page(await harness.callTool("events_list", { account: "work", cursor: two["cursor"], limit: 1 }))
      expect((three["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-1002"])
      expect(three["more"]).toBe(false)
      const nothing = page(await harness.callTool("events_list", { account: "work", cursor: three["cursor"] }))
      expect(nothing["events"]).toEqual([])
      expect(nothing["more"]).toBe(false)

      // A cursor is bound to its account: work's third cursor under personal is foreign.
      const crossed = refusal(await harness.callTool("events_list", { account: "personal", cursor: three["cursor"] }))
      expect(crossed.code).toBe("CURSOR_INVALID")
      expect(crossed.message).toContain("Next step: ")

      const personal = page(await harness.callTool("events_list", { since: SINCE, account: "personal" }))
      expect((personal["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-2001"])

      const probe = await harness.callTool("probe", { account: "work" })
      if (!probe.ok) throw new Error(`probe refused: ${probe.code}: ${probe.message}`)
      expect(probeResultProblems(probe.output, { source: "ashby", account: "work" })).toEqual([])
      expect(probe.output).toEqual({
        source: "ashby",
        account: "work",
        owner: { id: "ashby:credential:cred-work", label: "Ashby (work)", verified: false },
        trust: "untrusted",
      })

      const form = page(await harness.callTool("feedback_form", { account: "work", feedbackFormDefinitionId: FORM }))
      expect(form).toMatchObject({ account: "work", id: FORM, ratingPath: "technical_score", textPath: "feedback" })
      const preview = page(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          interviewEventId: EVENT,
          score: 4,
          text: "Strong systems design, clear trade-offs.",
        }),
      )
      expect(preview["method"]).toBe("submit_scorecard")
      const scorecard = page(await harness.callTool("submit_scorecard", { planId: preview["planId"] }))
      // Every write carries the person: the submission names them in userId and X-On-Behalf-Of.
      const submit = harness.apiCalls.find((call) => call.method === "applicationFeedback.submit")
      expect(submit?.onBehalfOf).toBe(PERSON)
      expect(submit?.args["userId"]).toBe(PERSON)
      // No key reaches an answer: the fixture records no value, only the method and the args.
      const everything = JSON.stringify([form, preview, scorecard])
      for (const secret of ["fixture-example-key-work", "fixture-example-key-personal"])
        expect({ secret, found: everything.includes(secret) }).toEqual({ secret, found: false })

      // The plugin installs no per-request hook. Its one write, the scorecard commit, emits changed for the source.
      expect(harness.skillIds).toEqual(["ashby", "ashby-write"])

      const raw = {
        $comment:
          "Recorded by test/conformance/fixture.test.ts through the plugin's real handlers, provider and register, over a fake Ashby MCP transport and a fake Ashby public API. This is a synthetic recording: two mcp accounts (work and personal), one events source, its probe, status, one feedback form, a scorecard preview and its attributed commit, with every person, job, id, link, key and message invented.",
        plugin: packageName,
        accounts: {
          real: false,
          aliases: ["work", "personal"],
          required: { method: "events_list", code: "ACCOUNT_REQUIRED" },
          unknown: { method: "events_list", account: "nobodyhere", code: "ACCOUNT_UNKNOWN" },
          cursors: [{ method: "events_list", account: "work", other: "personal", code: "CURSOR_INVALID" }],
        },
        sources: {
          "ashby.interviews": {
            cases: [
              { name: "the work account from since", input: { source: "ashby", account: "work", since: SINCE }, expect: "page", answer: full },
              { name: "the first event of work, one at a time", input: { account: "work", since: SINCE, limit: 1 }, expect: "page", answer: one },
              { name: "the second, from its cursor", input: { account: "work", cursor: one["cursor"], limit: 1 }, expect: "page", answer: two },
              { name: "the third, from its cursor", input: { account: "work", cursor: two["cursor"], limit: 1 }, expect: "page", answer: three },
              { name: "nothing new from its cursor", input: { account: "work", cursor: three["cursor"] }, expect: "page", answer: nothing },
              { name: "the personal account from since", input: { account: "personal", since: SINCE }, expect: "page", answer: personal },
              {
                name: "work's cursor under the personal account",
                input: { account: "personal", cursor: three["cursor"] },
                expect: "CURSOR_INVALID",
                refuses: crossed.message,
              },
            ],
            probe: { input: { account: "work" }, answer: probe.output },
          },
        },
        // The preview and its attributed commit are methods, not an action, so the fixture records the RPC inputs T1
        // replays and the commit refused without an answered ask (LD-5).
        rpc: {
          inputs: {
            plan_scorecard: {
              applicationId: APPLICATION,
              formDefinitionId: FORM,
              score: 4,
              text: "Strong systems design, clear trade-offs.",
            },
          },
          calls: [{ method: "submit_scorecard", ask: "denied", expect: { code: "PERMISSION_DENIED" } }],
        },
        events: { emitted: ["changed"], status },
        namespace: harness.manifest.plugin.summary,
      }

      const expected = redact(raw)
      const serialised = `${JSON.stringify(expected, null, 2)}\n`
      if (process.env["UPDATE_FIXTURES"] === "1") {
        writeFileSync(FILE, serialised)
        return
      }
      const committed = readFileSync(FILE, "utf8")
      expect(committed).toBe(serialised)
    } finally {
      await harness.dispose()
    }
  })
})
