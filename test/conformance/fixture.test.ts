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
import { grants } from "../support/grants.ts"
import { type InterviewRecord, startHarness } from "../support/harness.ts"

const FILE = new URL("../../fixtures/conformance.json", import.meta.url)
const NOW = Date.parse("2026-11-20T12:00:00.000Z")
const SINCE = "2026-11-17T00:00:00Z"
const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
const PERSON = "123e4567-e89b-12d3-a456-426614174000"
const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"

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

/**
 * The answers the fake `get_pending_tasks` and `get_job_pipeline` tools give, in the envelopes Ashby's recorded live
 * schema describes: tasks grouped by category, and jobs grouped by the interview plan they share. Every id, title and
 * count is invented.
 */
const TASKS_ANSWER = {
  data: {
    groups: [
      {
        category: "Scorecards",
        tasks: [
          { taskId: "task-1001", title: "Submit the systems design scorecard", done: false, dueDate: "2026-11-21T17:00:00.000Z" },
          { taskId: "task-1002", title: "Review the platform engineer application", completed: false },
        ],
      },
      {
        category: "Approvals",
        tasks: [{ taskId: "task-1003", title: "Approve the offer for the data analyst", done: true, dueDate: "2026-11-19" }],
      },
    ],
  },
}

/** The stages a plan shares, and each job's counts by stage id, as `get_job_pipeline` records them. */
const PIPELINE_ANSWER = {
  interviewPlans: [
    {
      interviewPlanName: "Platform Engineer plan",
      stages: [
        { stageId: "stage-review", stageName: "Application Review" },
        { stageId: "stage-screen", stageName: "Hiring Manager Screen" },
        { stageId: "stage-onsite", stageName: "Onsite" },
      ],
      jobs: [{ jobId: "job-platform", jobTitle: "Platform Engineer", stageCounts: { "stage-review": 12, "stage-screen": 5, "stage-onsite": 2 } }],
    },
    {
      interviewPlanName: "Data Analyst plan",
      stages: [
        { stageId: "stage-review", stageName: "Application Review" },
        { stageId: "stage-offer", stageName: "Offer" },
      ],
      jobs: [{ jobId: "job-data", jobTitle: "Data Analyst", stageCounts: { "stage-review": 8, "stage-offer": 1 } }],
    },
  ],
}

/** The active job ids `filter_records` answers, which the pipeline read discovers when it is given none. */
const JOBS_ANSWER = { results: [{ id: "job-platform" }, { id: "job-data" }] }

/** The candidates, jobs and forms the public API list endpoints answer for the directory snapshots. */
const CANDIDATES_ANSWER = [
  {
    id: CANDIDATE,
    name: "Robin Example",
    primaryEmailAddress: { value: "robin@example.test", type: "Personal", isPrimary: true },
    company: "Example Co",
    position: "Engineer",
    createdAt: "2026-11-01T10:00:00.000Z",
  },
]
const JOBS_LIST_ANSWER = [
  {
    id: JOB,
    title: "Platform Engineer",
    status: "Open",
    employmentType: "FullTime",
    confidential: false,
    createdAt: "2026-11-01T10:00:00.000Z",
    updatedAt: "2026-11-02T10:00:00.000Z",
  },
]
const FORMS_ANSWER = [
  {
    id: FORM,
    title: "Interview Scorecard",
    isArchived: false,
    isDefaultForm: true,
    interviewId: null,
  },
]

/** The plan inputs each action's preview is recorded from. */
const ACTION_INPUTS = {
  plan_scorecard: { applicationId: APPLICATION, formDefinitionId: FORM, score: 4, text: "Strong systems design, clear trade-offs." },
  plan_note: { candidateId: CANDIDATE, note: "Strong systems background; keep for the platform role." },
  plan_stage_change: { applicationId: APPLICATION, stageId: "stage-onsite-01" },
  plan_candidate_create: { name: "Robin Example", email: "robin@example.test" },
  plan_candidate_consider: { candidateId: CANDIDATE, jobId: JOB },
  plan_ai_screening_create: { internalTitle: "Platform screening", externalTitle: "Platform role screen" },
  plan_ai_screening_version: { aiInterviewerId: "ai-1001", source: "blank" },
  plan_ai_screening_update: { versionId: "ver-2002", operations: [{ action: "add_section", name: "Scale" }] },
  plan_mcp_feedback: { feedback: "The filter_records tool needs a clearer date example." },
  plan_revoke: {},
} as const

/** A refusal's message, as the handler wrote it. */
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
  test("records two aliases, their pages, probe, status and bus event, and matches the committed fixture", async () => {
    const harness = await startHarness({
      accounts: {
        work: { interviews: WORK, tools: { get_pending_tasks: TASKS_ANSWER, get_job_pipeline: PIPELINE_ANSWER, filter_records: JOBS_ANSWER } },
        personal: { interviews: PERSONAL, tools: { get_pending_tasks: TASKS_ANSWER, get_job_pipeline: PIPELINE_ANSWER, filter_records: JOBS_ANSWER } },
      },
      emails: { work: "ana@example.test" },
      now: NOW,
      // The asks are answered as a person clicking yes: the recording proves each commit, and the refused RPC ask is
      // recorded separately in `rpc.calls` for the kit to replay.
      answerAsks: true,
      options: {
        access: "all",
        accounts: {
          work: { apiKeyEnv: "ASHBY_WORK_API_KEY" },
          personal: { apiKeyEnv: "ASHBY_PERSONAL_API_KEY" },
        },
      },
      env: { ASHBY_WORK_API_KEY: "fixture-example-key-work-0123456789", ASHBY_PERSONAL_API_KEY: "fixture-example-key-personal-01" },
      api: {
        form: FORM_ANSWER,
        users: { "ana@example.test": { id: PERSON } },
        submit: SUBMITTED,
        candidates: CANDIDATES_ANSWER,
        jobs: JOBS_LIST_ANSWER,
        forms: FORMS_ANSWER,
      },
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
      expect((full["events"] as { title: string }[])[0]!.title).toBe("Screen with [email] - Call [phone]")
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

      // An owner swap under the same alias refuses the old cursor with ACCOUNT_MISMATCH.
      harness.setCredential("work", { id: "cred-work-swapped", label: "Ashby (work swapped)" })
      const swapped = refusal(await harness.callTool("events_list", { account: "work", cursor: three["cursor"] }))
      expect(swapped.code).toBe("ACCOUNT_MISMATCH")
      expect(swapped.message).toContain("Next step: ")
      harness.setCredential("work", { id: "cred-work", label: "Ashby (work)" })

      const probe = await harness.callTool("probe", { account: "work" })
      if (!probe.ok) throw new Error(`probe refused: ${probe.code}: ${probe.message}`)
      expect(probeResultProblems(probe.output, { source: "ashby", account: "work" })).toEqual([])
      expect(probe.output).toEqual({
        source: "ashby",
        account: "work",
        owner: { id: "ashby:credential:cred-work", label: "Ashby (work)", verified: false },
        trust: "untrusted",
      })
      // One account backs every source, so each snapshot's probe names its own source and the same sign-in.
      const taskProbe = page(await harness.callTool("probe", { source: "tasks", account: "work" }))
      expect(probeResultProblems(taskProbe, { source: "tasks", account: "work" })).toEqual([])
      const pipelineProbe = page(await harness.callTool("probe", { source: "pipeline", account: "work" }))
      expect(probeResultProblems(pipelineProbe, { source: "pipeline", account: "work" })).toEqual([])
      const candidatesProbe = page(await harness.callTool("probe", { source: "candidates", account: "work" }))
      expect(probeResultProblems(candidatesProbe, { source: "candidates", account: "work" })).toEqual([])
      const jobsProbe = page(await harness.callTool("probe", { source: "jobs", account: "work" }))
      expect(probeResultProblems(jobsProbe, { source: "jobs", account: "work" })).toEqual([])
      const formsProbe = page(await harness.callTool("probe", { source: "feedback-forms", account: "work" }))
      expect(probeResultProblems(formsProbe, { source: "feedback-forms", account: "work" })).toEqual([])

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

      // The two snapshots: what the person owes, and each job's stages with their counts. The pipeline is read with no
      // jobIds, so the plugin discovers the active jobs through filter_records first.
      const tasks = page(await harness.callTool("tasks_list", { account: "work" }))
      const tasksData = tasks["data"] as { items: { id: string; text: string; due?: string; note?: string }[] }
      expect(tasksData.items.map((item) => item.id)).toEqual(["task-1001", "task-1002", "task-1003"])
      const pipeline = page(await harness.callTool("pipeline_read", { account: "work" }))
      const pipelineData = pipeline["data"] as { rows: { job: string; stage: string; candidates: number }[] }
      expect(pipelineData.rows.map((row) => [row.job, row.stage, row.candidates])).toEqual([
        ["Platform Engineer", "Application Review", 12],
        ["Platform Engineer", "Hiring Manager Screen", 5],
        ["Platform Engineer", "Onsite", 2],
        ["Data Analyst", "Application Review", 8],
        ["Data Analyst", "Offer", 1],
      ])
      // The discovery ran first, and the jobs it found are the ones counted.
      const pipelineCalls = harness.callsOf("work").filter((call) => call.tool === "filter_records" || call.tool === "get_job_pipeline")
      expect(pipelineCalls.map((call) => call.tool)).toEqual(["filter_records", "get_job_pipeline"])
      expect(pipelineCalls[1]?.input["jobIds"]).toEqual(["job-platform", "job-data"])
      // A call that names its jobs skips the discovery and passes them straight through.
      const named = page(await harness.callTool("pipeline_read", { account: "work", jobIds: ["job-platform"] }))
      expect((named["data"] as { rows: unknown[] }).rows.length).toBeGreaterThan(0)
      expect(
        harness
          .callsOf("work")
          .filter((call) => call.tool === "get_job_pipeline")
          .at(-1)?.input["jobIds"],
      ).toEqual(["job-platform"])
      // A restricted read inherits its granted job_ids scope instead of discovering active jobs, and refuses a job
      // outside that scope before any provider call.
      const scoped = page(await harness.callTool("pipeline_read", { account: "work", scope: { job_ids: ["job-platform"] } }))
      expect((scoped["data"] as { rows: unknown[] }).rows.length).toBeGreaterThan(0)
      expect(
        harness
          .callsOf("work")
          .filter((call) => call.tool === "get_job_pipeline")
          .at(-1)?.input["jobIds"],
      ).toEqual(["job-platform"])
      const outside = refusal(await harness.callTool("pipeline_read", { account: "work", jobIds: ["job-data"], scope: { job_ids: ["job-platform"] } }))
      expect(outside.code).toBe("PERMISSION_DENIED")
      // An empty jobIds, or more than ten, is refused before any read.
      expect(refusal(await harness.callTool("pipeline_read", { account: "work", jobIds: [] })).code).toBe("INPUT_INVALID")
      expect(refusal(await harness.callTool("pipeline_read", { account: "work", jobIds: Array.from({ length: 11 }, (_, index) => `job-${index}`) })).code).toBe(
        "INPUT_INVALID",
      )

      // The three API directory snapshots, read through the fake public API.
      const candidates = page(await harness.callTool("candidates_read", { account: "work" }))
      const jobs = page(await harness.callTool("jobs_read", { account: "work" }))
      const forms = page(await harness.callTool("feedback_forms_list", { account: "work" }))
      expect((candidates["data"] as { rows: unknown[] }).rows).toHaveLength(1)
      expect((jobs["data"] as { rows: unknown[] }).rows).toHaveLength(1)
      expect((forms["data"] as { items: unknown[] }).items).toHaveLength(1)

      // Each action's preview, and every write's commit, in the shape §8 records.
      const actions: { id: string; preview: { answer: unknown }; commit: { answer: unknown } }[] = []
      const previewOf = (answer: Record<string, unknown>) =>
        Object.fromEntries(
          Object.entries({
            output: answer["output"],
            reaches: answer["reaches"],
            changes: answer["changes"],
            cost: answer["cost"],
            trust: answer["trust"],
          }).filter(([, value]) => value !== undefined),
        )
      const record = async (action: { readonly id: string; readonly preview: string; readonly commit: string }, account = "work") => {
        const input = ACTION_INPUTS[action.preview as keyof typeof ACTION_INPUTS]
        const planned = page(await harness.callTool(action.preview, { account, ...input }))
        const committed = page(await harness.callTool(action.commit, { planId: planned["planId"] }))
        actions.push({ id: action.id, preview: { answer: previewOf(planned) }, commit: { answer: committed } })
      }
      for (const action of harness.manifest.actions) await record(action)
      expect(actions.map((action) => action.id)).toEqual([
        "ashby.scorecard",
        "ashby.note",
        "ashby.stage-change",
        "ashby.candidate-create",
        "ashby.candidate-consider",
        "ashby.revoke",
        "ashby.ai-screening-create",
        "ashby.ai-screening-version",
        "ashby.ai-screening-update",
        "ashby.mcp-feedback",
      ])
      // Each commit ran the one tool its action declares, under the account's own alias.
      const written = new Set(harness.callsOf("work").map((call) => call.tool))
      for (const tool of [
        "add_note_to_candidate",
        "change_application_stage",
        "create_candidate",
        "consider_candidate_for_job",
        "create_ai_interviewer",
        "create_ai_interviewer_version",
        "update_ai_interviewer_outline",
        "submit_mcp_feedback",
      ])
        expect({ tool, ran: written.has(tool) }).toEqual({ tool, ran: true })

      // The plugin installs no per-request hook. Its one write, the scorecard commit, emits changed for the source.
      expect(harness.skillIds).toEqual(["ashby", "ashby-write"])

      // The host key and its five cases are recorded data, never a credential: a fixed test seed signs them.
      expect(grants.cases).toHaveLength(5)
      expect(grants.publicKey.startsWith("-----BEGIN PUBLIC KEY-----")).toBe(true)

      const raw = {
        $comment:
          "Recorded by test/conformance/fixture.test.ts through the plugin's real handlers, provider and register, over a fake Ashby MCP transport and a fake Ashby public API. This is a synthetic recording: two mcp accounts (work and personal), one events source and its probe, status, five snapshots and their probes, one feedback form, ten actions' previews and commits, the host key and its five grant cases, with every person, job, id, link, key and message invented.",
        plugin: packageName,
        accounts: {
          real: false,
          aliases: ["work", "personal"],
          required: { method: "events_list", code: "ACCOUNT_REQUIRED" },
          unknown: { method: "events_list", account: "nobodyhere", code: "ACCOUNT_UNKNOWN" },
          cursors: [{ method: "events_list", account: "work", other: "personal", code: "CURSOR_INVALID" }],
          ownerSwap: {
            method: "events_list",
            account: "work",
            previousOwner: "ashby:credential:cred-work",
            nextOwner: "ashby:credential:cred-work-swapped",
            code: "ACCOUNT_MISMATCH",
          },
          isolation: {
            method: "events_list",
            first: "work",
            second: "personal",
            isolated: true,
          },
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
          "ashby.tasks": {
            snapshot: { input: { source: "tasks", account: "work" }, answer: tasks },
            probe: { input: { source: "tasks", account: "work" }, answer: taskProbe },
          },
          "ashby.pipeline": {
            snapshot: { input: { source: "pipeline", account: "work" }, answer: pipeline },
            // The discovery read, recorded beside the snapshot: with no jobIds, the source finds the active jobs through
            // filter_records first, which is the read the `get_job_pipeline` call depends on.
            discovery: { input: { source: "pipeline", account: "work" }, answer: named },
            // The restricted scope read inherits its granted job_ids set and never widens to the active-job discovery.
            scoped: { input: { source: "pipeline", account: "work", scope: { job_ids: ["job-platform"] } }, answer: scoped },
            probe: { input: { source: "pipeline", account: "work" }, answer: pipelineProbe },
          },
          "ashby.candidates": {
            snapshot: { input: { source: "candidates", account: "work" }, answer: candidates },
            probe: { input: { source: "candidates", account: "work" }, answer: candidatesProbe },
          },
          "ashby.jobs": {
            snapshot: { input: { source: "jobs", account: "work" }, answer: jobs },
            probe: { input: { source: "jobs", account: "work" }, answer: jobsProbe },
          },
          "ashby.feedback-forms": {
            snapshot: { input: { source: "feedback-forms", account: "work" }, answer: forms },
            probe: { input: { source: "feedback-forms", account: "work" }, answer: formsProbe },
          },
        },
        // Each action's preview and its commit, as §8 records them, plus the RPC inputs T1 replays.
        actions,
        // The host key and its five cases are recorded data, never a credential: a fixed test seed signs them.
        grants,
        rpc: {
          inputs: ACTION_INPUTS,
          calls: [
            { method: "submit_scorecard", ask: "denied", expect: { code: "PERMISSION_DENIED" } },
            { method: "revoke", ask: "denied", expect: { code: "PERMISSION_DENIED" } },
          ],
        },
        events: { emitted: ["changed"], status },
        namespace: harness.manifest.plugin.summary,
      }

      // The grants are signed tokens: redacting them would replace the very tokens the file must carry, so they are
      // added after the redaction pass, as the recording's own test data. Nothing else in the file is left unredacted.
      const { grants: committedGrants, ...rest } = raw
      const expected = { ...(redact(rest) as Record<string, unknown>), grants: committedGrants }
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
