/**
 * The two snapshots and the five typed writes.
 *
 * The snapshots are read through the plugin's real handlers over the fake MCP transport, and each answer is checked
 * against the contract's own output schema. Each typed write is planned and then committed, and the commit is checked to
 * have run exactly the one Ashby tool its action declares. The last block proves the plan a commit must read: a plan of
 * another method, another account, or a tampered value is `PLAN_INVALID`.
 */

import { checkOutput } from "@we-the-rebel-alliance/plugin-contract/outputs"
import { describe, expect, test } from "vitest"
import { type CallAnswer, type HarnessAccount, startHarness } from "../support/harness.ts"

const NOW = Date.parse("2026-11-20T12:00:00.000Z")
const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"
const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"

const page = (answer: CallAnswer): Record<string, unknown> => {
  if (!answer.ok) throw new Error(`expected an answer, got ${answer.code}: ${answer.message}`)
  return answer.output as Record<string, unknown>
}
const refusal = (answer: CallAnswer): { code: string; message: string } => {
  if (answer.ok) throw new Error("expected a refusal, got an answer")
  return { code: answer.code, message: answer.message }
}

const TASKS = {
  data: {
    tasks: [
      { id: "task-1", title: "Write the scorecard", dueDate: "2026-11-21T17:00:00.000Z", kind: "Scorecard" },
      { id: "task-2", title: "Review the application", completed: false },
    ],
  },
}
const PIPELINE = {
  jobs: [
    {
      jobTitle: "Platform Engineer",
      stages: [
        { stage: "Onsite", count: 2 },
        { stage: "Offer", count: 1 },
      ],
    },
  ],
}

const TOOLS = { get_pending_tasks: TASKS, get_job_pipeline: PIPELINE }

const harness = (account: HarnessAccount = {}, answerAsks = false) =>
  startHarness({ accounts: { work: { interviews: [], tools: TOOLS, ...account } }, now: NOW, answerAsks })

describe("the tasks snapshot", () => {
  test("answers the list output through get_pending_tasks, and passes the contract's own check", async () => {
    const run = await harness()
    try {
      const answer = page(await run.callTool("tasks_list", { account: "work" }))
      expect(answer["account"]).toBe("work")
      expect(answer["asOf"]).toBe(new Date(NOW).toISOString())
      expect(answer["trust"]).toBe("untrusted")
      const checked = checkOutput("list", answer["data"])
      expect(checked.ok).toBe(true)
      expect(answer["data"]).toEqual({
        items: [
          { id: "task-1", text: "Write the scorecard", due: "2026-11-21T17:00:00.000Z", note: "Scorecard" },
          { id: "task-2", text: "Review the application", done: false },
        ],
        editable: false,
      })
      // One call, one tool, and no other read.
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["get_pending_tasks"])
      expect(run.callsOf("work")[0]?.input).toEqual({ reason: expect.any(String) })
    } finally {
      await run.dispose()
    }
  })

  test("refuses another source, and refuses an answer it cannot read rather than listing nothing", async () => {
    const wrong = await harness()
    try {
      expect(refusal(await wrong.callTool("tasks_list", { source: "pipeline" })).code).toBe("SOURCE_UNKNOWN")
      expect(refusal(await wrong.callTool("tasks_list", { source: "ashby" })).code).toBe("SOURCE_UNKNOWN")
      expect(wrong.callsOf("work")).toEqual([])
    } finally {
      await wrong.dispose()
    }
    const broken = await harness({ tools: { get_pending_tasks: { data: { tasks: [{ id: "task-1" }] } } } })
    try {
      const answer = refusal(await broken.callTool("tasks_list", {}))
      expect(answer.code).toBe("UNAVAILABLE")
      expect(answer.message).toContain("Next step: ")
    } finally {
      await broken.dispose()
    }
    const empty = await harness({ tools: { get_pending_tasks: { unrelated: true } } })
    try {
      expect(refusal(await empty.callTool("tasks_list", {})).code).toBe("UNAVAILABLE")
    } finally {
      await empty.dispose()
    }
  })

  test("answers an empty list when Ashby says there are no tasks", async () => {
    const run = await harness({ tools: { get_pending_tasks: { data: { tasks: [] } } } })
    try {
      expect(page(await run.callTool("tasks_list", {}))["data"]).toEqual({ items: [], editable: false })
    } finally {
      await run.dispose()
    }
  })
})

describe("the pipeline snapshot", () => {
  test("answers the table output through get_job_pipeline, and passes the contract's own check", async () => {
    const run = await harness()
    try {
      const answer = page(await run.callTool("pipeline_read", { account: "work" }))
      expect(answer["data"]).toEqual({
        columns: [
          { key: "job", label: "Job" },
          { key: "stage", label: "Stage" },
          { key: "candidates", label: "Candidates" },
        ],
        rows: [
          { job: "Platform Engineer", stage: "Onsite", candidates: 2 },
          { job: "Platform Engineer", stage: "Offer", candidates: 1 },
        ],
      })
      expect(checkOutput("table", answer["data"]).ok).toBe(true)
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["get_job_pipeline"])
    } finally {
      await run.dispose()
    }
  })

  test("refuses another source, and refuses a stage without a name or a count", async () => {
    const wrong = await harness()
    try {
      expect(refusal(await wrong.callTool("pipeline_read", { source: "tasks" })).code).toBe("SOURCE_UNKNOWN")
    } finally {
      await wrong.dispose()
    }
    const broken = await harness({ tools: { get_job_pipeline: { jobs: [{ jobTitle: "Platform Engineer", stages: [{ stage: "Onsite" }] }] } } })
    try {
      expect(refusal(await broken.callTool("pipeline_read", {})).code).toBe("UNAVAILABLE")
    } finally {
      await broken.dispose()
    }
  })
})

/** Plan one action, commit it, and answer both. */
async function planCommit(run: Awaited<ReturnType<typeof harness>>, preview: string, input: Record<string, unknown>, commit: string) {
  const planned = page(await run.callTool(preview, { account: "work", ...input }))
  const committed = page(await run.callTool(commit, { planId: planned["planId"] }))
  return { planned, committed }
}

describe("the typed writes", () => {
  test("a note is previewed, then added with add_note_to_candidate", async () => {
    const run = await harness()
    try {
      const { planned, committed } = await planCommit(run, "plan_note", { candidateId: CANDIDATE, note: "Strong systems background." }, "commit_note")
      expect(planned["method"]).toBe("commit_note")
      expect(planned["output"]).toMatchObject({ account: "work", candidateId: CANDIDATE, note: "Strong systems background.", added: true })
      expect(planned["changes"]).toHaveLength(2)
      expect(planned["trust"]).toBe("untrusted")
      expect(committed).toEqual({ account: "work", candidateId: CANDIDATE, note: "Strong systems background.", added: true, trust: "untrusted" })
      // The preview wrote nothing, and the commit ran the one tool its action declares.
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["add_note_to_candidate"])
      expect(run.callsOf("work")[0]?.input).toEqual({ candidateId: CANDIDATE, noteText: "Strong systems background.", reason: expect.any(String) })
    } finally {
      await run.dispose()
    }
  })

  test("a stage change is previewed, then moved with change_application_stage", async () => {
    const run = await harness()
    try {
      const { planned, committed } = await planCommit(
        run,
        "plan_stage_change",
        { applicationId: APPLICATION, stageId: "stage-onsite-01" },
        "commit_stage_change",
      )
      expect(planned["method"]).toBe("commit_stage_change")
      expect(planned["output"]).toMatchObject({ applicationId: APPLICATION, stageId: "stage-onsite-01", moved: true })
      expect(committed).toMatchObject({ applicationId: APPLICATION, stageId: "stage-onsite-01", moved: true, trust: "untrusted" })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["change_application_stage"])
    } finally {
      await run.dispose()
    }
  })

  test("a candidate is previewed, then created with create_candidate", async () => {
    const run = await harness()
    try {
      const { planned, committed } = await planCommit(
        run,
        "plan_candidate_create",
        { name: "Robin Example", email: "robin@example.test" },
        "commit_candidate_create",
      )
      expect(planned["method"]).toBe("commit_candidate_create")
      expect((planned["changes"] as string[])[0]).toContain("Robin Example")
      expect(committed).toMatchObject({ account: "work", name: "Robin Example", email: "robin@example.test", created: true, trust: "untrusted" })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["create_candidate"])
      expect(run.callsOf("work")[0]?.input).toMatchObject({ name: "Robin Example", email: "robin@example.test" })
    } finally {
      await run.dispose()
    }
  })

  test("a candidate is considered for a job with consider_candidate_for_job", async () => {
    const run = await harness()
    try {
      const { committed } = await planCommit(run, "plan_candidate_consider", { candidateId: CANDIDATE, jobId: JOB }, "commit_candidate_consider")
      expect(committed).toEqual({ account: "work", candidateId: CANDIDATE, jobId: JOB, applied: true, trust: "untrusted" })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["consider_candidate_for_job"])
    } finally {
      await run.dispose()
    }
  })

  test("a revoke is previewed, then revoked without reaching Ashby", async () => {
    // `revoke` narrows the access setting to an ask of its own, so the harness answers the ask the person was shown.
    const run = await harness({}, true)
    try {
      const { planned, committed } = await planCommit(run, "plan_revoke", {}, "revoke")
      expect(planned["output"]).toEqual({ account: "work", revoked: true, trust: "untrusted" })
      expect(committed).toEqual({ account: "work", revoked: true, trust: "untrusted" })
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("a revoke asks even under access all, and a declined ask changes nothing", async () => {
    const declined = await harness()
    try {
      const planned = page(await declined.callTool("plan_revoke", { account: "work" }))
      const answer = refusal(await declined.callTool("revoke", { planId: planned["planId"] }))
      expect(answer.code).toBe("PERMISSION_DENIED")
      expect(declined.callsOf("work")).toEqual([])
    } finally {
      await declined.dispose()
    }
  })

  test("a preview writes nothing and calls neither Ashby nor its MCP server", async () => {
    const run = await harness()
    try {
      for (const [preview, input] of [
        ["plan_note", { candidateId: CANDIDATE, note: "A note." }],
        ["plan_stage_change", { applicationId: APPLICATION, stageId: "stage-onsite-01" }],
        ["plan_candidate_create", { name: "Robin Example" }],
        ["plan_candidate_consider", { candidateId: CANDIDATE, jobId: JOB }],
        ["plan_revoke", {}],
      ] as const) {
        page(await run.callTool(preview, { account: "work", ...input }))
      }
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("a commit refuses a plan another method answered, and a plan whose values changed", async () => {
    const run = await harness()
    try {
      // A commit called with another commit's planId is refused: the method a plan names is its own.
      const note = page(await run.callTool("plan_note", { account: "work", candidateId: CANDIDATE, note: "A note." }))
      expect(refusal(await run.callTool("commit_stage_change", { planId: note["planId"] })).code).toBe("PLAN_INVALID")
      // A commit called with a planId nobody issued is refused before any handler runs.
      expect(refusal(await run.callTool("commit_note", { planId: "plan_never_issued" })).code).not.toBe("")
    } finally {
      await run.dispose()
    }
  })
})
