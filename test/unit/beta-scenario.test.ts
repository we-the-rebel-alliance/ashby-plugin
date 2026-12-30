/**
 * The beta scenario from the qualification issue, exercised through the plugin's own doors over a synthetic Ashby:
 * one candidate and interview, a review of the feedback form, a requested scorecard submission, refusal under another
 * account, a declined stage change, the pipeline snapshot, interview overlap, signal claims, authentication/setup and
 * uncertain/duplicate outcomes. Every person, id, form, key and rung is invented.
 */
import { describe, expect, test } from "vitest"
import { type CallAnswer, type InterviewRecord, startHarness } from "../support/harness.ts"

const NOW = Date.parse("2026-11-20T12:00:00.000Z")
const SINCE = "2026-11-17T00:00:00Z"
const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
const PERSON = "123e4567-e89b-12d3-a456-426614174000"
const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"
const KEY = "example-key-for-synthetic-scenario-0123456789"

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

const SUBMITTED = {
  submittedFormInstance: {
    id: "0209ec12-0611-4c74-8b86-2cce35acfc46",
    formDefinition: FORM_ANSWER.formDefinition,
    submittedValues: { technical_score: { score: 4 }, feedback: { type: "text/plain", value: "Strong systems design." } },
  },
}

const PIPELINE = {
  interviewPlans: [
    {
      interviewPlanName: "Platform Engineer plan",
      stages: [
        { stageId: "stage-review", stageName: "Application Review" },
        { stageId: "stage-onsite", stageName: "Onsite" },
      ],
      jobs: [{ jobId: JOB, jobTitle: "Platform Engineer", stageCounts: { "stage-review": 12, "stage-onsite": 2 } }],
    },
  ],
}
const JOBS = { results: [{ id: JOB }] }
const TASKS = {
  data: {
    groups: [{ category: "Scorecards", tasks: [{ taskId: "task-1", title: "Review the synthetic application", done: false }] }],
  },
}
const TOOLS = { get_job_pipeline: PIPELINE, filter_records: JOBS, get_pending_tasks: TASKS }

const INTERVIEWS: InterviewRecord[] = [
  {
    interviewEventId: "iv-synthetic-1",
    interviewTitle: "Systems design",
    jobTitle: "Platform Engineer",
    startTime: "2026-11-18T10:00:00.000Z",
    candidate: { id: CANDIDATE, name: "Casey Example" },
    interviewers: [{ id: "user-synthetic-1", name: "Ada Example" }],
  },
  {
    interviewEventId: "iv-synthetic-2",
    interviewTitle: "Values",
    jobTitle: "Platform Engineer",
    startTime: "2026-11-18T10:00:00.000Z",
    candidate: { id: CANDIDATE, name: "Casey Example" },
    interviewers: [{ id: "user-synthetic-1", name: "Ada Example" }],
  },
]

const page = (answer: CallAnswer): Record<string, unknown> => {
  if (!answer.ok) throw new Error(`expected an answer, got ${answer.code}: ${answer.message}`)
  return answer.output as Record<string, unknown>
}
const refusal = (answer: CallAnswer): { code: string; message: string } => {
  if (answer.ok) throw new Error("expected a refusal, got an answer")
  return { code: answer.code, message: answer.message }
}

const scenario = (options: { readonly answerAsks?: boolean; readonly access?: string; readonly userEmail?: string; readonly submit?: unknown } = {}) =>
  startHarness({
    accounts: {
      work: { interviews: INTERVIEWS, tools: TOOLS },
      personal: { interviews: [], tools: TOOLS },
    },
    options: {
      access: options.access ?? "all",
      accounts: {
        work: { apiKey: KEY, ...(options.userEmail === undefined ? {} : { userEmail: options.userEmail }) },
        personal: {},
      },
    },
    emails: { work: "ana@example.test" },
    api: {
      form: FORM_ANSWER,
      users: { "ana@example.test": { id: PERSON } },
      ...(options.submit === undefined ? { submit: SUBMITTED } : { submit: options.submit }),
    },
    now: NOW,
    answerAsks: options.answerAsks,
  })

describe("the synthetic interview, review and scorecard flow", () => {
  test("reads the synthetic interview and feedback form, previews, submits as the person, and replays without a second write", async () => {
    const run = await scenario({ answerAsks: true })
    try {
      const pageOfInterviews = page(await run.callTool("events_list", { account: "work", since: SINCE }))
      const events = pageOfInterviews["events"] as { external_id: string; title: string }[]
      expect(events.map((event) => event.external_id)).toEqual(["iv-synthetic-1", "iv-synthetic-2"])
      expect(events[0]?.title).toContain("Platform Engineer")

      const form = page(await run.callTool("feedback_form", { account: "work", feedbackFormDefinitionId: FORM }))
      expect(form).toMatchObject({ account: "work", id: FORM, title: "Interview Scorecard", ratingPath: "technical_score", textPath: "feedback" })

      const plan = page(
        await run.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          interviewEventId: EVENT,
          score: 4,
          text: "Strong systems design.",
        }),
      )
      expect(plan["method"]).toBe("submit_scorecard")
      expect(plan).not.toHaveProperty("private")
      // The preview wrote nothing: no submission was sent and no bus nudge fired.
      expect(run.apiCalls.map((call) => call.method)).toEqual(["feedbackFormDefinition.info", "feedbackFormDefinition.info", "user.search"])
      expect(run.emitted).toEqual([])

      const planId = plan["planId"]
      const committed = page(await run.callTool("submit_scorecard", { planId }))
      expect(committed).toMatchObject({
        account: "work",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        submittedFormInstanceId: "0209ec12-0611-4c74-8b86-2cce35acfc46",
        score: 4,
        attributedTo: "ana@example.test",
        trust: "untrusted",
      })
      const submit = run.apiCalls.find((call) => call.method === "applicationFeedback.submit")
      expect(submit?.onBehalfOf).toBe(PERSON)
      expect(submit?.args["userId"]).toBe(PERSON)
      expect(run.emitted).toEqual([{ name: "changed", data: { capability: "ashby.interviews", account: "work", reason: "write" } }])

      // Duplicate commit protection: the same planId replays the stored result without dispatching again.
      const replay = page(await run.callTool("submit_scorecard", { planId }))
      expect(replay).toEqual(committed)
      expect(run.apiCalls.filter((call) => call.method === "applicationFeedback.submit")).toHaveLength(1)
      expect(run.emitted).toHaveLength(1)
    } finally {
      await run.dispose()
    }
  })

  test("refuses a scorecard commit under ask-changes when the ask is declined, with a valid plan and no write", async () => {
    const run = await scenario({ access: "ask-changes", answerAsks: false })
    try {
      const plan = page(
        await run.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 3,
          text: "A declined scorecard.",
        }),
      )
      const answer = refusal(await run.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(answer.code).toBe("PERMISSION_DENIED")
      expect(answer.message).toContain("Do not ask again")
      expect(run.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)
      expect(run.emitted).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("refuses the scorecard under another account and never credits the wrong alias", async () => {
    const run = await scenario()
    try {
      // Personal names no workspace key, so it refuses before any provider call.
      const missing = refusal(
        await run.callTool("plan_scorecard", {
          account: "personal",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Wrong account.",
        }),
      )
      expect(missing.code).toBe("NEEDS_SIGN_IN")
      expect(missing.message).toContain("personal")
      // A work plan cannot be committed under another account or by a different person.
      const plan = page(
        await run.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Work plan.",
        }),
      )
      expect(refusal(await run.callTool("submit_scorecard", { account: "personal", planId: plan["planId"] })).code).toBe("PLAN_INVALID")
      expect(run.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)

      const otherPerson = await scenario({ userEmail: "bo@example.test" })
      try {
        const other = refusal(await otherPerson.callTool("submit_scorecard", { planId: plan["planId"] }))
        expect(other.code).toBe("PLAN_INVALID")
        expect(otherPerson.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)
      } finally {
        await otherPerson.dispose()
      }

      // A cross-account cursor is refused before any provider call.
      const workPage = page(await run.callTool("events_list", { account: "work", since: SINCE }))
      const callsBefore = run.calls.length
      expect(refusal(await run.callTool("events_list", { account: "personal", cursor: workPage["cursor"] })).code).toBe("CURSOR_INVALID")
      expect(run.calls.length).toBe(callsBefore)
    } finally {
      await run.dispose()
    }
  })

  test("preserves an uncertain outcome after a consumed plan and does not retry the provider", async () => {
    const run = await scenario({ answerAsks: true, submit: {} })
    try {
      const plan = page(
        await run.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Provider accepted but returned no instance.",
        }),
      )
      const answered = refusal(await run.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(answered.code).toBe("UNAVAILABLE")
      expect(answered.message).toContain("was dispatched, but its outcome could not be confirmed")
      expect(answered.message).toContain("Do not retry automatically")
      expect(run.apiCalls.filter((call) => call.method === "applicationFeedback.submit")).toHaveLength(1)
      // The plan was consumed at handler start: a retry is refused, never an automatic second dispatch.
      const retried = refusal(await run.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(retried.code).toBe("PLAN_USED")
      expect(run.apiCalls.filter((call) => call.method === "applicationFeedback.submit")).toHaveLength(1)
      expect(run.emitted).toEqual([])
    } finally {
      await run.dispose()
    }
  })
})

describe("the declined stage change and the pipeline snapshot", () => {
  test("declines a stage change with a valid plan, then shows no upstream call and no nudge", async () => {
    const declined = await scenario({ access: "ask-changes", answerAsks: false })
    try {
      const planned = page(await declined.callTool("plan_stage_change", { account: "work", applicationId: APPLICATION, stageId: "stage-onsite" }))
      expect(declined.callsOf("work")).toEqual([])
      const answer = refusal(await declined.callTool("commit_stage_change", { planId: planned["planId"] }))
      expect(answer.code).toBe("PERMISSION_DENIED")
      expect(answer.message).toContain("Do not ask again")
      expect(declined.callsOf("work")).toEqual([])
      expect(declined.emitted).toEqual([])
    } finally {
      await declined.dispose()
    }
  })

  test("approves the stage change with confirmation, reads the pipeline snapshot within its bounds, and nudges only the pipeline", async () => {
    const run = await scenario({ access: "ask-changes", answerAsks: true })
    try {
      const planned = page(
        await run.callTool("plan_stage_change", {
          account: "work",
          applicationId: APPLICATION,
          stageId: "stage-onsite",
          archiveReasonId: "reason-example-1",
        }),
      )
      expect(run.callsOf("work")).toEqual([])
      const committed = page(await run.callTool("commit_stage_change", { planId: planned["planId"] }))
      expect(committed).toMatchObject({
        account: "work",
        applicationId: APPLICATION,
        stageId: "stage-onsite",
        archiveReasonId: "reason-example-1",
        moved: true,
        trust: "untrusted",
      })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["change_application_stage"])
      expect(run.emitted).toEqual([{ name: "changed", data: { capability: "ashby.pipeline", account: "work", reason: "stage" } }])

      const pipeline = page(await run.callTool("pipeline_read", { account: "work", jobIds: [JOB] }))
      expect(pipeline["data"]).toEqual({
        columns: [
          { key: "job", label: "Job" },
          { key: "stage", label: "Stage" },
          { key: "candidates", label: "Candidates" },
        ],
        rows: [
          { job: "Platform Engineer", stage: "Application Review", candidates: 12 },
          { job: "Platform Engineer", stage: "Onsite", candidates: 2 },
        ],
      })
      // Parameter bounds are checked before any read: empty, over ten, and blank ids are INPUT_INVALID.
      const before = run.callsOf("work").length
      expect(refusal(await run.callTool("pipeline_read", { account: "work", jobIds: [] })).code).toBe("INPUT_INVALID")
      expect(refusal(await run.callTool("pipeline_read", { account: "work", jobIds: Array.from({ length: 11 }, (_, index) => `job-${index}`) })).code).toBe(
        "INPUT_INVALID",
      )
      expect(refusal(await run.callTool("pipeline_read", { account: "work", jobIds: ["  "] })).code).toBe("INPUT_INVALID")
      expect(run.callsOf("work").length).toBe(before)
      // A read or preview adds no nudge.
      expect(run.emitted).toHaveLength(1)

      // Tasks is declared pull only, so a tasks read adds no nudge either.
      page(await run.callTool("tasks_list", { account: "work" }))
      expect(run.emitted).toHaveLength(1)
    } finally {
      await run.dispose()
    }
  })

  test("read-only refuses a stage change commit before any provider call", async () => {
    const run = await scenario({ access: "read-only" })
    try {
      const planned = page(await run.callTool("plan_stage_change", { account: "work", applicationId: APPLICATION, stageId: "stage-onsite" }))
      expect(refusal(await run.callTool("commit_stage_change", { planId: planned["planId"] })).code).toBe("PERMISSION_DENIED")
      expect(run.callsOf("work")).toEqual([])
      expect(run.emitted).toEqual([])
    } finally {
      await run.dispose()
    }
  })
})

describe("interview overlap and source claims", () => {
  test("overlapping same-start interviews page once each, and the lookback never repeats them", async () => {
    const run = await scenario()
    try {
      const first = page(await run.callTool("events_list", { account: "work", since: SINCE, limit: 1 }))
      expect((first["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-synthetic-1"])
      const second = page(await run.callTool("events_list", { account: "work", cursor: first["cursor"], limit: 1 }))
      expect((second["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-synthetic-2"])
      const third = page(await run.callTool("events_list", { account: "work", cursor: second["cursor"], limit: 1 }))
      expect(third["events"]).toEqual([])
      // The lookback behind the cursor reads the shared start again and still lists nothing.
      const again = page(await run.callTool("events_list", { account: "work", cursor: third["cursor"] }))
      expect(again["events"]).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("every advertised bus signal has a real emitter, and no source claims an unsupported signal", async () => {
    const run = await scenario({ answerAsks: true })
    try {
      const sources = run.manifest.sources
      expect(sources.map((source) => [source.id, source.signals ?? []])).toEqual([
        ["ashby.interviews", ["bus"]],
        ["ashby.tasks", []],
        ["ashby.pipeline", ["bus"]],
        ["ashby.candidates", []],
        ["ashby.jobs", []],
        ["ashby.feedback-forms", []],
      ])
      // Note commit emits for interviews; candidate commit emits for pipeline; tasks never emits.
      const note = page(await run.callTool("plan_note", { account: "work", candidateId: CANDIDATE, note: "Synthetic note." }))
      page(await run.callTool("commit_note", { planId: note["planId"] }))
      const create = page(await run.callTool("plan_candidate_create", { account: "work", name: "Robin Example" }))
      page(await run.callTool("commit_candidate_create", { planId: create["planId"] }))
      expect(run.emitted).toEqual([
        { name: "changed", data: { capability: "ashby.interviews", account: "work", reason: "note" } },
        { name: "changed", data: { capability: "ashby.pipeline", account: "work", reason: "candidate" } },
      ])
      // A preview and a read emit nothing.
      const before = run.emitted.length
      page(await run.callTool("plan_candidate_consider", { account: "work", candidateId: CANDIDATE, jobId: JOB }))
      page(await run.callTool("pipeline_read", { account: "work", jobIds: [JOB] }))
      expect(run.emitted).toHaveLength(before)
    } finally {
      await run.dispose()
    }
  })
})

describe("host authentication and installation trust", () => {
  test("starts on any host version and reports an untested host truthfully, ignoring allowUntestedHost", async () => {
    const accepted = await startHarness({ hostVersion: "2.6.7", accounts: { work: {} } })
    try {
      expect(page(await accepted.callTool("status", {}))["host"]).toEqual({
        version: "2.6.7",
        range: "2.6.7",
        tested: [],
        note: "OpenCode 2.6.7 is the supported target for ashby, and has not been recorded as tested yet.",
      })
    } finally {
      await accepted.dispose()
    }
    for (const hostVersion of ["2.6.5", "2.6.6", "2.7.0"]) {
      const untested = await startHarness({
        hostVersion,
        accounts: { work: {} },
        options: { access: "all", allowUntestedHost: true, accounts: { work: {} } },
      })
      try {
        const host = page(await untested.callTool("status", {}))["host"] as Record<string, unknown>
        expect(host).toMatchObject({ version: hostVersion, range: "2.6.7", tested: [] })
        expect(String(host["note"])).toContain(`OpenCode ${hostVersion} is untested with ashby`)
      } finally {
        await untested.dispose()
      }
    }
  })
})
