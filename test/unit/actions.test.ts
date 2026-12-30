/**
 * The two snapshots and the five typed writes.
 *
 * The snapshots are read through the plugin's real handlers over the fake MCP transport, and each answer is checked
 * against the contract's own output schema. Each typed write is planned and then committed, and the commit is checked to
 * have run exactly the one Ashby tool its action declares.
 *
 * The last blocks prove what the register itself guarantees: every `changes` line is at most 500 characters even for a
 * maximum-length input (a plan answer the contract's own `validatePlanAnswer` accepts), a plan of another method or
 * another account is `PLAN_INVALID`, a whitespace-only optional value is refused rather than dropped, and a revoke marks
 * only its own alias.
 */
import { checkOutput } from "@we-the-rebel-alliance/plugin-contract/outputs"
import { describe, expect, test } from "vitest"
import { CHANGE_MAX } from "../../src/handlers/actions.ts"
import { type CallAnswer, type HarnessAccount, startHarness } from "../support/harness.ts"

const NOW = Date.parse("2026-11-20T12:00:00.000Z")
const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"
const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
const PERSON = "123e4567-e89b-12d3-a456-426614174000"

const page = (answer: CallAnswer): Record<string, unknown> => {
  if (!answer.ok) throw new Error(`expected an answer, got ${answer.code}: ${answer.message}`)
  return answer.output as Record<string, unknown>
}
const refusal = (answer: CallAnswer): { code: string; message: string } => {
  if (answer.ok) throw new Error("expected a refusal, got an answer")
  return { code: answer.code, message: answer.message }
}

/** The tasks answer in the grouped-by-category form Ashby records. */
const TASKS = {
  data: {
    groups: [
      { category: "Scorecards", tasks: [{ taskId: "task-1", title: "Write the scorecard", dueDate: "2026-11-21T17:00:00.000Z" }] },
      { category: "Reviews", tasks: [{ taskId: "task-2", title: "Review the application", completed: false }] },
    ],
  },
}
/** The pipeline answer in the grouped-by-interview-plan form Ashby records. */
const PIPELINE = {
  interviewPlans: [
    {
      interviewPlanName: "Platform Engineer plan",
      stages: [
        { stageId: "stage-review", stageName: "Application Review" },
        { stageId: "stage-onsite", stageName: "Onsite" },
      ],
      jobs: [{ jobId: "job-platform", jobTitle: "Platform Engineer", stageCounts: { "stage-review": 12, "stage-onsite": 2 } }],
    },
  ],
}
const JOBS = { results: [{ id: "job-platform" }] }

const TOOLS = { get_pending_tasks: TASKS, get_job_pipeline: PIPELINE, filter_records: JOBS }

const harness = (account: HarnessAccount = {}, answerAsks = false, access = "all") => {
  const { tools: extraTools, ...rest } = account
  return startHarness({
    accounts: {
      work: {
        interviews: [],
        ...rest,
        tools: { get_pending_tasks: TASKS, get_job_pipeline: PIPELINE, filter_records: JOBS, ...extraTools },
      },
    },
    options: { access, accounts: { work: {} } },
    now: NOW,
    answerAsks,
  })
}

const examplekey = "example-key-for-tests-0123456789"

/** A harness whose work alias has a workspace API key and the fake public API answers `api`. */
const apiHarness = (
  api: Parameters<typeof startHarness>[0] extends infer O ? (O extends { api?: infer A } ? A : never) : never,
  account: HarnessAccount = {},
) => {
  const { tools: extraTools, ...rest } = account
  return startHarness({
    accounts: { work: { interviews: [], ...rest, tools: { ...extraTools } } },
    options: { access: "all", accounts: { work: { apiKey: examplekey } } },
    api,
    now: NOW,
  })
}

describe("the tasks snapshot", () => {
  test("answers the list output through get_pending_tasks, and passes the contract's own check", async () => {
    const run = await harness()
    try {
      const answer = page(await run.callTool("tasks_list", { account: "work" }))
      expect(answer["account"]).toBe("work")
      expect(answer["asOf"]).toBe(new Date(NOW).toISOString())
      expect(answer["trust"]).toBe("untrusted")
      expect(checkOutput("list", answer["data"]).ok).toBe(true)
      expect(answer["data"]).toEqual({
        items: [
          { id: "task-1", text: "Write the scorecard", due: "2026-11-21T17:00:00.000Z", note: "Scorecards" },
          { id: "task-2", text: "Review the application", done: false, note: "Reviews" },
        ],
        editable: false,
      })
      // One call, one tool, and no other read.
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["get_pending_tasks"])
      expect(run.callsOf("work")[0]?.input).toEqual({ reason: "Read what the signed-in user owes in Ashby, for their own record." })
    } finally {
      await run.dispose()
    }
  })

  test("reads a flat task list, and derives an id for a task Ashby gives none for", async () => {
    const flat = await harness({ tools: { get_pending_tasks: { data: { tasks: [{ taskId: "task-9", title: "A flat task" }, { title: "No id" }] } } } })
    try {
      const data = page(await flat.callTool("tasks_list", {}))["data"] as { items: { id: string; text: string }[] }
      expect(data.items[0]).toEqual({ id: "task-9", text: "A flat task" })
      expect(data.items[1]?.id).toMatch(/^ashby-task:[0-9a-f]{16}$/)
    } finally {
      await flat.dispose()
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
    const broken = await harness({ tools: { get_pending_tasks: { groups: [{ tasks: [{ taskId: "task-1" }] }] } } })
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

  test("answers an empty list when Ashby says there are no tasks, and refuses an id over 128 characters", async () => {
    const run = await harness({ tools: { get_pending_tasks: { tasks: [] } } })
    try {
      expect(page(await run.callTool("tasks_list", {}))["data"]).toEqual({ items: [], editable: false })
    } finally {
      await run.dispose()
    }
    const long = `task-${"a".repeat(200)}`
    const over = await harness({ tools: { get_pending_tasks: { tasks: [{ taskId: long, title: "Too long" }] } } })
    try {
      expect(refusal(await over.callTool("tasks_list", {})).code).toBe("UNAVAILABLE")
    } finally {
      await over.dispose()
    }
  })

  test("carries only a real ISO due date with a colon in its offset, and never a date that does not exist", async () => {
    const items = [
      { taskId: "t-good-z", title: "Zoned", dueDate: "2026-11-21T17:00:00.000Z" },
      { taskId: "t-good-offset", title: "Offset", dueDate: "2026-11-21T17:00:00+02:00" },
      { taskId: "t-nocolon", title: "Offset without a colon", dueDate: "2026-11-21T17:00:00+0200" },
      { taskId: "t-feb30", title: "Impossible day", dueDate: "2026-02-30" },
      { taskId: "t-day", title: "Plain date", dueDate: "2026-11-19" },
    ]
    const run = await harness({ tools: { get_pending_tasks: { tasks: items } } })
    try {
      const data = page(await run.callTool("tasks_list", {}))["data"] as { items: { id: string; due?: string }[] }
      const dues = Object.fromEntries(data.items.map((item) => [item.id, item.due]))
      expect(dues).toEqual({
        "t-good-z": "2026-11-21T17:00:00.000Z",
        "t-good-offset": "2026-11-21T17:00:00+02:00",
        "t-day": "2026-11-19",
      })
    } finally {
      await run.dispose()
    }
  })

  test("refuses an answer over the source's maxBytes rather than shortening it", async () => {
    const stages = Array.from({ length: 30 }, (_, index) => ({ stageId: `stage-${index}`, stageName: `Stage ${index} ${"s".repeat(120)}` }))
    const counts = Object.fromEntries(stages.map((stage) => [stage.stageId, 1]))
    const jobs = Array.from({ length: 10 }, (_, index) => ({ jobId: `job-${index}`, jobTitle: `Job ${index} ${"j".repeat(170)}`, stageCounts: counts }))
    const wide = { interviewPlans: [{ stages, jobs }] }
    const run = await harness({ tools: { filter_records: JOBS, get_job_pipeline: wide } })
    try {
      const answer = refusal(await run.callTool("pipeline_read", { jobIds: ["job-0"] }))
      expect(answer.code).toBe("TOO_LARGE")
      expect(answer.message).toContain("65536")
    } finally {
      await run.dispose()
    }
  })

  test("accepts fifty tasks and refuses a fifty-first or an incomplete answer rather than truncating", async () => {
    const tasks = Array.from({ length: 50 }, (_, index) => ({ taskId: `task-${index}`, title: `Task ${index}` }))
    const atBound = await harness({ tools: { get_pending_tasks: { tasks } } })
    try {
      const data = page(await atBound.callTool("tasks_list", {}))["data"] as { items: unknown[] }
      expect(data.items).toHaveLength(50)
    } finally {
      await atBound.dispose()
    }
    const overBound = await harness({
      tools: { get_pending_tasks: { tasks: [...tasks, { taskId: "task-50", title: "Task 50" }] } },
    })
    try {
      const answer = refusal(await overBound.callTool("tasks_list", {}))
      expect(answer.code).toBe("TOO_LARGE")
      expect(answer.message).toContain("50")
      expect(answer.message).toContain("Next step: ")
    } finally {
      await overBound.dispose()
    }
    for (const incomplete of [
      { tasks: tasks.slice(0, 2), truncated: true },
      { tasks: tasks.slice(0, 2), hasMore: true },
      { tasks: tasks.slice(0, 2), isTruncated: true },
      { tasks: tasks.slice(0, 2), incomplete: true },
      { tasks: tasks.slice(0, 2), nextCursor: "cursor-next" },
      { tasks: tasks.slice(0, 2), total: 3 },
      { tasks: tasks.slice(0, 2), total: 0 },
      { tasks: tasks.slice(0, 2), total: "3" },
      { tasks: tasks.slice(0, 2), truncated: "yes" },
      { tasks: tasks.slice(0, 2), hasMore: "yes" },
      { tasks: tasks.slice(0, 2), nextCursor: 7 },
      { tasks: tasks.slice(0, 2), returnedCount: null },
    ]) {
      const marked = await harness({ tools: { get_pending_tasks: incomplete } })
      try {
        expect(refusal(await marked.callTool("tasks_list", {})).code).toBe("UNAVAILABLE")
      } finally {
        await marked.dispose()
      }
    }
    const complete = await harness({
      tools: { get_pending_tasks: { tasks: tasks.slice(0, 2), total: 2, totalCount: 2, matchedCount: 2, returnedCount: 2, truncated: false } },
    })
    try {
      const data = page(await complete.callTool("tasks_list", {}))["data"] as { items: unknown[] }
      expect(data.items).toHaveLength(2)
    } finally {
      await complete.dispose()
    }
  })

  test("validates nested task groups against their own completion markers and task counts", async () => {
    const group = { category: "Scorecards", tasks: [{ taskId: "task-1", title: "One task" }] }
    const complete = await harness({
      tools: { get_pending_tasks: { groups: [{ ...group, total: 1, returnedCount: 1, truncated: false }] } },
    })
    try {
      const data = page(await complete.callTool("tasks_list", {}))["data"] as { items: unknown[] }
      expect(data.items).toHaveLength(1)
    } finally {
      await complete.dispose()
    }
    for (const marker of [
      { total: 2 },
      { total: 0 },
      { totalCount: 0 },
      { returnedCount: 0 },
      { truncated: true },
      { hasMore: true },
      { nextCursor: "more" },
      { truncated: "yes" },
      { hasMore: 0 },
      { nextCursor: 7 },
    ]) {
      const marked = await harness({ tools: { get_pending_tasks: { groups: [{ ...group, ...marker }] } } })
      try {
        expect(refusal(await marked.callTool("tasks_list", {})).code).toBe("UNAVAILABLE")
      } finally {
        await marked.dispose()
      }
    }
  })
})

describe("the pipeline snapshot", () => {
  test("answers the table output, discovering the active jobs through filter_records", async () => {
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
          { job: "Platform Engineer", stage: "Application Review", candidates: 12 },
          { job: "Platform Engineer", stage: "Onsite", candidates: 2 },
        ],
      })
      expect(checkOutput("table", answer["data"]).ok).toBe(true)
      const calls = run.callsOf("work")
      expect(calls.map((call) => call.tool)).toEqual(["filter_records", "get_job_pipeline"])
      expect(calls[0]?.input["objectType"]).toBe("job")
      expect(calls[0]?.input["resultMode"]).toBe("ids")
      expect(calls[1]?.input).toEqual({ jobIds: ["job-platform"], reason: "Read the active job pipeline counts in Ashby." })
    } finally {
      await run.dispose()
    }
  })

  test("counts the jobs a call names without discovering any", async () => {
    const run = await harness()
    try {
      page(await run.callTool("pipeline_read", { account: "work", jobIds: ["job-a", "job-b"] }))
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["get_job_pipeline"])
      expect(run.callsOf("work")[0]?.input["jobIds"]).toEqual(["job-a", "job-b"])
    } finally {
      await run.dispose()
    }
  })

  test("counts every plan's jobs, and reads a flat row list", async () => {
    const two = {
      interviewPlans: [
        PIPELINE.interviewPlans[0],
        {
          interviewPlanName: "Data plan",
          stages: [{ stageId: "stage-offer", stageName: "Offer" }],
          jobs: [{ jobId: "job-data", jobTitle: "Data Analyst", stageCounts: { "stage-offer": 1 } }],
        },
      ],
    }
    const run = await harness({ tools: { ...TOOLS, get_job_pipeline: two } })
    try {
      // Only the jobs a call names are counted: the discovery gives `job-platform`, and the fake ignores that, so the
      // reader still returns every group it was given.
      const rows = (page(await run.callTool("pipeline_read", { jobIds: ["job-platform", "job-data"] }))["data"] as { rows: unknown[] }).rows
      expect(rows).toHaveLength(3)
    } finally {
      await run.dispose()
    }
    const flat = await harness({ tools: { ...TOOLS, get_job_pipeline: { rows: [{ job: "Platform Engineer", stage: "Onsite", count: 3 }] } } })
    try {
      const data = page(await flat.callTool("pipeline_read", { jobIds: ["job-platform"] }))["data"] as { rows: { candidates: number }[] }
      expect(data.rows).toEqual([{ job: "Platform Engineer", stage: "Onsite", candidates: 3 }])
    } finally {
      await flat.dispose()
    }
  })

  test("refuses another source, an empty or oversized jobIds, and a stage without a name or a count", async () => {
    const wrong = await harness()
    try {
      expect(refusal(await wrong.callTool("pipeline_read", { source: "tasks" })).code).toBe("SOURCE_UNKNOWN")
      expect(refusal(await wrong.callTool("pipeline_read", { jobIds: [] })).code).toBe("INPUT_INVALID")
      expect(refusal(await wrong.callTool("pipeline_read", { jobIds: Array.from({ length: 11 }, (_, index) => `job-${index}`) })).code).toBe("INPUT_INVALID")
      expect(refusal(await wrong.callTool("pipeline_read", { jobIds: ["  "] })).code).toBe("INPUT_INVALID")
      expect(refusal(await wrong.callTool("pipeline_read", { jobIds: [" job-platform "] })).code).toBe("INPUT_INVALID")
      expect(refusal(await wrong.callTool("pipeline_read", { jobIds: ["job/1"] })).code).toBe("INPUT_INVALID")
      expect(wrong.callsOf("work")).toEqual([])
    } finally {
      await wrong.dispose()
    }
    const broken = await harness({ tools: { ...TOOLS, get_job_pipeline: { interviewPlans: [{ stages: [{ stageId: "s" }], jobs: [] }] } } })
    try {
      expect(refusal(await broken.callTool("pipeline_read", {})).code).toBe("UNAVAILABLE")
    } finally {
      await broken.dispose()
    }
  })

  test("honours a restricted job_ids scope without widening, and refuses requested jobs outside it", async () => {
    const pipelineOf = (input: Readonly<Record<string, unknown>>) => ({
      rows: ((input["jobIds"] as readonly string[] | undefined) ?? []).map((id) => ({ job: id, stage: "Screen", count: 1 })),
    })
    const run = await harness({
      tools: { filter_records: { results: [{ id: "job-platform" }, { id: "job-data" }] }, get_job_pipeline: pipelineOf },
    })
    try {
      const scope = { job_ids: ["job-platform", "job-data"] }
      // Omitted jobIds under a restricted scope inherits the granted set; it never discovers active jobs.
      const inherited = page(await run.callTool("pipeline_read", { account: "work", scope }))
      expect((inherited["data"] as { rows: { job: string }[] }).rows.map((row) => row.job)).toEqual(["job-platform", "job-data"])
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["get_job_pipeline"])
      expect(run.callsOf("work")[0]?.input["jobIds"]).toEqual(["job-platform", "job-data"])
      // An explicit jobIds inside the scope narrows the read to those jobs, with no discovery.
      const narrowed = page(await run.callTool("pipeline_read", { account: "work", jobIds: ["job-data"], scope }))
      expect((narrowed["data"] as { rows: { job: string }[] }).rows.map((row) => row.job)).toEqual(["job-data"])
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["get_job_pipeline", "get_job_pipeline"])
      expect(run.callsOf("work")[1]?.input["jobIds"]).toEqual(["job-data"])
      // A requested job outside the scope is refused before any provider call.
      const outside = refusal(await run.callTool("pipeline_read", { account: "work", jobIds: ["job-other"], scope }))
      expect(outside.code).toBe("PERMISSION_DENIED")
      expect(outside.message).toContain("Next step: ")
      expect(run.callsOf("work")).toHaveLength(2)
      // Malformed scope shapes are refused by the method schema before any provider call.
      for (const badScope of [
        null,
        [],
        {},
        { job_ids: [] },
        { job_ids: "job-platform" },
        { job_ids: ["job/1"] },
        { job_ids: ["job-platform"], other: ["x"] },
      ]) {
        expect(refusal(await run.callTool("pipeline_read", { account: "work", scope: badScope })).code, JSON.stringify(badScope)).toBe("INPUT_INVALID")
      }
      expect(refusal(await run.callTool("pipeline_read", { account: "work", jobIds: [], scope })).code).toBe("INPUT_INVALID")
      expect(run.callsOf("work")).toHaveLength(2)
      // An ordinary whole-source call with no scope and no jobIds still discovers active jobs.
      page(await run.callTool("pipeline_read", { account: "work" }))
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["get_job_pipeline", "get_job_pipeline", "filter_records", "get_job_pipeline"])
    } finally {
      await run.dispose()
    }
  })

  test("refuses when no active job is found, rather than counting nothing", async () => {
    const run = await harness({ tools: { filter_records: { results: [] }, get_job_pipeline: PIPELINE } })
    try {
      const answer = refusal(await run.callTool("pipeline_read", {}))
      expect(answer.code).toBe("UNAVAILABLE")
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["filter_records"])
    } finally {
      await run.dispose()
    }
  })

  test("accepts five hundred pipeline rows and refuses the five hundred and first or an incomplete answer", async () => {
    const row = (index: number) => ({ job: "Job", stage: `Stage-${index}`, candidates: 0 })
    const atBound = await harness({
      tools: { filter_records: JOBS, get_job_pipeline: { rows: Array.from({ length: 500 }, (_, index) => row(index)) } },
    })
    try {
      const data = page(await atBound.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
      expect(data.rows).toHaveLength(500)
      expect(checkOutput("table", data).ok).toBe(true)
    } finally {
      await atBound.dispose()
    }
    const overBound = await harness({
      tools: { filter_records: JOBS, get_job_pipeline: { rows: Array.from({ length: 501 }, (_, index) => row(index)) } },
    })
    try {
      const answer = refusal(await overBound.callTool("pipeline_read", { jobIds: ["job-a"] }))
      expect(answer.code).toBe("TOO_LARGE")
      expect(answer.message).toContain("500")
      expect(answer.message).toContain("Next step: ")
    } finally {
      await overBound.dispose()
    }
    for (const incomplete of [
      { rows: [row(0)], truncated: true },
      { rows: [row(0)], hasMore: true },
      { rows: [row(0)], nextCursor: "cursor-next" },
    ]) {
      const marked = await harness({ tools: { filter_records: JOBS, get_job_pipeline: incomplete } })
      try {
        expect(refusal(await marked.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
      } finally {
        await marked.dispose()
      }
    }
  })

  test("guards flat and grouped pipeline counts and malformed envelopes, preserving complete yields", async () => {
    const row = (stage: string) => ({ job: "Job", stage, candidates: 0 })
    const flatRows = [row("Screen"), row("Onsite")]
    for (const key of ["total", "totalCount", "matchedCount", "returnedCount"]) {
      const overFlat = await harness({ tools: { filter_records: JOBS, get_job_pipeline: { rows: flatRows, [key]: 3 } } })
      try {
        const answer = refusal(await overFlat.callTool("pipeline_read", { jobIds: ["job-a"] }))
        expect(answer.code).toBe("UNAVAILABLE")
        expect(answer.message).toContain("Next step: ")
      } finally {
        await overFlat.dispose()
      }
      // One distinct job or two returned rows is a complete yield for these flat rows sharing one job.
      for (const completeCount of [1, 2]) {
        const completeFlat = await harness({
          tools: { filter_records: JOBS, get_job_pipeline: { rows: flatRows, [key]: completeCount, truncated: false } },
        })
        try {
          const data = page(await completeFlat.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
          expect(data.rows).toHaveLength(2)
        } finally {
          await completeFlat.dispose()
        }
      }
      const zeroFlat = await harness({
        tools: { filter_records: JOBS, get_job_pipeline: { rows: flatRows, [key]: 0 } },
      })
      try {
        expect(refusal(await zeroFlat.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
      } finally {
        await zeroFlat.dispose()
      }
      const nestedOver = await harness({
        tools: { filter_records: JOBS, get_job_pipeline: { data: { rows: flatRows, [key]: 3 } } },
      })
      try {
        expect(refusal(await nestedOver.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
      } finally {
        await nestedOver.dispose()
      }
      const overGrouped = await harness({
        tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: PIPELINE.interviewPlans, [key]: 3 } },
      })
      try {
        expect(refusal(await overGrouped.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
      } finally {
        await overGrouped.dispose()
      }
      // One returned group or job, or two returned rows, is a complete yield for a grouped answer.
      for (const completeCount of [1, 2]) {
        const completeGrouped = await harness({
          tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: PIPELINE.interviewPlans, [key]: completeCount } },
        })
        try {
          const data = page(await completeGrouped.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
          expect(data.rows).toHaveLength(2)
        } finally {
          await completeGrouped.dispose()
        }
      }
    }
    for (const malformed of [
      { rows: flatRows, total: "3" },
      { rows: flatRows, total: 3 },
      { rows: flatRows, total: -1 },
      { rows: flatRows, total: 1.5 },
      { rows: flatRows, returnedCount: null },
      { rows: flatRows, truncated: "yes" },
      { rows: flatRows, hasMore: 1 },
      { rows: flatRows, nextCursor: 7 },
      { data: { interviewPlans: PIPELINE.interviewPlans, total: 3 } },
    ]) {
      const marked = await harness({ tools: { filter_records: JOBS, get_job_pipeline: malformed } })
      try {
        const answer = refusal(await marked.callTool("pipeline_read", { jobIds: ["job-a"] }))
        expect(answer.code).toBe("UNAVAILABLE")
        expect(answer.message).toContain("Next step: ")
      } finally {
        await marked.dispose()
      }
    }
    // A valid first group followed by a malformed group refuses the whole table, never returning a partial one.
    const partial = await harness({
      tools: {
        filter_records: JOBS,
        get_job_pipeline: { interviewPlans: [PIPELINE.interviewPlans[0], { stages: [{ stageId: "s" }], jobs: [] }] },
      },
    })
    try {
      expect(refusal(await partial.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
    } finally {
      await partial.dispose()
    }
    // A flat row's own `total` is its candidate count, not an envelope count, so a complete row still answers.
    for (const flatCandidateTotalAnswer of [
      { rows: [{ job: "Job", stage: "Screen", total: 42 }] },
      { rows: [{ job: "Job", stage: "Screen", total: 42 }], total: 1 },
    ]) {
      const flatCandidateTotal = await harness({
        tools: { filter_records: JOBS, get_job_pipeline: flatCandidateTotalAnswer },
      })
      try {
        const data = page(await flatCandidateTotal.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
        expect(data.rows).toEqual([{ job: "Job", stage: "Screen", candidates: 42 }])
      } finally {
        await flatCandidateTotal.dispose()
      }
    }
    // An empty plan group with one returned group is complete and yields an empty table.
    const emptyGroup = await harness({
      tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: [{ stages: [], jobs: [] }], total: 1 } },
    })
    try {
      const data = page(await emptyGroup.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
      expect(data.rows).toEqual([])
    } finally {
      await emptyGroup.dispose()
    }
  })

  test("counts distinct jobs for flat rows sharing one job and rejects an impossible zero total", async () => {
    const sharedJobRows = [
      { job: "Platform Engineer", stage: "Screen", candidates: 0 },
      { job: "Platform Engineer", stage: "Onsite", candidates: 0 },
    ]
    for (const key of ["total", "totalCount", "matchedCount", "returnedCount"]) {
      const complete = await harness({
        tools: { filter_records: JOBS, get_job_pipeline: { rows: sharedJobRows, [key]: 1 } },
      })
      try {
        const data = page(await complete.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
        expect(data.rows).toHaveLength(2)
      } finally {
        await complete.dispose()
      }
      const zero = await harness({
        tools: { filter_records: JOBS, get_job_pipeline: { rows: sharedJobRows, [key]: 0 } },
      })
      try {
        expect(refusal(await zero.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
      } finally {
        await zero.dispose()
      }
    }
    const twoJobs = [
      { job: "Job A", stage: "Screen", candidates: 0 },
      { job: "Job B", stage: "Screen", candidates: 0 },
    ]
    const twoJobsComplete = await harness({
      tools: { filter_records: JOBS, get_job_pipeline: { rows: twoJobs, total: 2 } },
    })
    try {
      const data = page(await twoJobsComplete.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
      expect(data.rows).toHaveLength(2)
    } finally {
      await twoJobsComplete.dispose()
    }
    const twoJobsWrong = await harness({
      tools: { filter_records: JOBS, get_job_pipeline: { rows: twoJobs, total: 1 } },
    })
    try {
      expect(refusal(await twoJobsWrong.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
    } finally {
      await twoJobsWrong.dispose()
    }
  })

  test("validates each pipeline group's own flags, cursors and counts against its own returned facts", async () => {
    const group = PIPELINE.interviewPlans[0]! // two rows, one distinct job, two stage definitions
    for (const key of ["total", "totalCount", "matchedCount", "returnedCount"]) {
      for (const completeCount of [1, 2]) {
        const complete = await harness({
          tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: [{ ...group, [key]: completeCount }] } },
        })
        try {
          const data = page(await complete.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
          expect(data.rows).toHaveLength(2)
        } finally {
          await complete.dispose()
        }
      }
      for (const badCount of [0, 3]) {
        const bad = await harness({
          tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: [{ ...group, [key]: badCount }] } },
        })
        try {
          expect(refusal(await bad.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
        } finally {
          await bad.dispose()
        }
      }
    }
    for (const marker of [
      { truncated: true },
      { hasMore: true },
      { isTruncated: true },
      { incomplete: true },
      { nextCursor: "more" },
      { truncated: "yes" },
      { hasMore: 0 },
      { nextCursor: 7 },
      { total: "1" },
      { total: -1 },
    ]) {
      const marked = await harness({
        tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: [{ ...group, ...marker }] } },
      })
      try {
        expect(refusal(await marked.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
      } finally {
        await marked.dispose()
      }
    }
    const small = {
      interviewPlanName: "Data plan",
      stages: [{ stageId: "stage-offer", stageName: "Offer" }],
      jobs: [{ jobId: "job-data", jobTitle: "Data Analyst", stageCounts: { "stage-offer": 1 } }],
    }
    const completeGroups = await harness({
      tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: [group, { ...small, total: 1 }] } },
    })
    try {
      const data = page(await completeGroups.callTool("pipeline_read", { jobIds: ["job-a"] }))["data"] as { rows: unknown[] }
      expect(data.rows).toHaveLength(3)
    } finally {
      await completeGroups.dispose()
    }
    const truncatedSecond = await harness({
      tools: { filter_records: JOBS, get_job_pipeline: { interviewPlans: [group, { ...small, total: 2 }] } },
    })
    try {
      expect(refusal(await truncatedSecond.callTool("pipeline_read", { jobIds: ["job-a"] })).code).toBe("UNAVAILABLE")
    } finally {
      await truncatedSecond.dispose()
    }
  })

  test("discovers ten jobs, refuses eleven explicitly, and counts all jobs through jobIds batches", async () => {
    const pipelineOf = (input: Readonly<Record<string, unknown>>) => {
      const ids = (input["jobIds"] as readonly string[] | undefined) ?? []
      return { rows: ids.map((id) => ({ job: id, stage: "Screen", count: 1 })) }
    }
    const ten = Array.from({ length: 10 }, (_, index) => ({ id: `job-${index}` }))
    const atBound = await harness({ tools: { filter_records: { results: ten }, get_job_pipeline: pipelineOf } })
    try {
      const data = page(await atBound.callTool("pipeline_read", {}))["data"] as { rows: unknown[] }
      expect(data.rows).toHaveLength(10)
      expect(atBound.callsOf("work").map((call) => call.tool)).toEqual(["filter_records", "get_job_pipeline"])
      expect(atBound.callsOf("work")[1]?.input["jobIds"]).toEqual(ten.map((job) => job.id))
    } finally {
      await atBound.dispose()
    }
    const twelve = Array.from({ length: 12 }, (_, index) => ({ id: `job-${index}` }))
    const overBound = await harness({ tools: { filter_records: { results: twelve }, get_job_pipeline: pipelineOf } })
    try {
      const answer = refusal(await overBound.callTool("pipeline_read", {}))
      expect(answer.code).toBe("TOO_LARGE")
      expect(answer.message).toContain("10")
      expect(answer.message).toContain("batches")
      expect(overBound.callsOf("work").map((call) => call.tool)).toEqual(["filter_records"])
    } finally {
      await overBound.dispose()
    }
    const paged = await harness({ tools: { filter_records: { results: twelve }, get_job_pipeline: pipelineOf } })
    try {
      const first = page(await paged.callTool("pipeline_read", { jobIds: twelve.slice(0, 10).map((job) => job.id) }))
      const second = page(await paged.callTool("pipeline_read", { jobIds: twelve.slice(10).map((job) => job.id) }))
      const rows = [...(first["data"] as { rows: { job: string }[] }).rows, ...(second["data"] as { rows: { job: string }[] }).rows]
      expect(rows.map((row) => row.job)).toEqual(twelve.map((job) => job.id))
      expect(paged.callsOf("work").map((call) => call.tool)).toEqual(["get_job_pipeline", "get_job_pipeline"])
    } finally {
      await paged.dispose()
    }
  })

  test("refuses an incomplete or malformed filter_records answer before counting any job", async () => {
    for (const filter_records of [
      { results: [{ id: "job-a" }], hasMore: true },
      { results: [{ id: "job-a" }], truncated: true },
      { results: [{ id: "job-a" }], isTruncated: true },
      { results: [{ id: "job-a" }], incomplete: true },
      { results: [{ id: "job-a" }], nextCursor: "more" },
      { results: [{ id: "job-a" }], total: 2 },
      { results: [{ id: "job-a" }], total: 0 },
      { results: [{ id: "job-a" }], total: "2" },
      { results: [{ id: "job-a" }], total: -1 },
      { results: [{ id: "job-a" }], truncated: "yes" },
      { results: [{ id: "job-a" }], hasMore: "yes" },
      { results: [{ id: "job-a" }], nextCursor: 7 },
      { results: [{ id: "job-a" }], returnedCount: null },
      { results: [{ id: "job-a" }, { nope: true }] },
      { results: [{ id: "job-a" }, { id: "x".repeat(200) }] },
    ]) {
      const run = await harness({ tools: { filter_records, get_job_pipeline: PIPELINE } })
      try {
        expect(refusal(await run.callTool("pipeline_read", {})).code).toBe("UNAVAILABLE")
        expect(run.callsOf("work").map((call) => call.tool)).toEqual(["filter_records"])
      } finally {
        await run.dispose()
      }
    }
  })
})

/** Plan one action, commit it, and answer both. */
async function planCommit(run: Awaited<ReturnType<typeof harness>>, preview: string, input: Record<string, unknown>, commit: string) {
  const planned = page(await run.callTool(preview, { account: "work", ...input }))
  const committed = page(await run.callTool(commit, { planId: planned["planId"] }))
  return { planned, committed }
}

describe("the API directory snapshots", () => {
  const CANDIDATE_ROW = {
    id: CANDIDATE,
    name: "Casey Example",
    primaryEmailAddress: { value: "casey@example.test", type: "Personal", isPrimary: true },
    company: "Example Co",
    position: "Engineer",
    createdAt: "2026-11-01T10:00:00.000Z",
  }
  const JOB_ROW = {
    id: JOB,
    title: "Platform Engineer",
    status: "Open",
    employmentType: "FullTime",
    confidential: false,
    createdAt: "2026-11-01T10:00:00.000Z",
    updatedAt: "2026-11-02T10:00:00.000Z",
  }
  const FORM_ROW = {
    id: FORM,
    title: "Interview Scorecard",
    isArchived: false,
    isDefaultForm: true,
    interviewId: null,
  }

  test("reads candidates, jobs and feedback forms as the contract's snapshot shapes", async () => {
    const run = await apiHarness({ candidates: [CANDIDATE_ROW], jobs: [JOB_ROW], forms: [FORM_ROW] })
    try {
      const candidates = page(await run.callTool("candidates_read", { account: "work" }))
      expect(candidates["account"]).toBe("work")
      expect(candidates["trust"]).toBe("untrusted")
      expect(checkOutput("table", candidates["data"]).ok).toBe(true)
      expect(candidates["data"]).toEqual({
        columns: [
          { key: "id", label: "Candidate ID" },
          { key: "name", label: "Candidate" },
          { key: "email", label: "Email" },
          { key: "company", label: "Company" },
          { key: "position", label: "Position" },
          { key: "created", label: "Created" },
        ],
        rows: [
          {
            id: CANDIDATE,
            name: "Casey Example",
            email: "casey@example.test",
            company: "Example Co",
            position: "Engineer",
            created: "2026-11-01T10:00:00.000Z",
          },
        ],
      })
      expect(run.apiCalls.find((call) => call.method === "candidate.list")?.args).toEqual({ cursor: "start", limit: 100 })

      const jobs = page(await run.callTool("jobs_read", { account: "work" }))
      expect(checkOutput("table", jobs["data"]).ok).toBe(true)
      expect((jobs["data"] as { rows: unknown[] }).rows).toEqual([
        {
          id: JOB,
          title: "Platform Engineer",
          status: "Open",
          employmentType: "FullTime",
          confidential: false,
          created: "2026-11-01T10:00:00.000Z",
          updated: "2026-11-02T10:00:00.000Z",
        },
      ])

      const forms = page(await run.callTool("feedback_forms_list", { account: "work" }))
      expect(checkOutput("list", forms["data"]).ok).toBe(true)
      expect(forms["data"]).toEqual({
        items: [{ id: FORM, text: "Interview Scorecard", note: "default, shared" }],
        editable: false,
      })
      expect(run.apiCalls.find((call) => call.method === "feedbackFormDefinition.list")?.args).toEqual({
        includeArchived: true,
        cursor: "start",
        limit: 100,
      })
      for (const call of run.apiCalls) expect(call.authorization).toMatch(/^Basic /)
    } finally {
      await run.dispose()
    }
  })

  test("refuses another source, a missing key, over-cap lists and malformed answers without truncating", async () => {
    const run = await apiHarness({ candidates: [{ id: CANDIDATE, name: "Casey" }] })
    try {
      expect(refusal(await run.callTool("candidates_read", { source: "jobs" })).code).toBe("SOURCE_UNKNOWN")
      expect(refusal(await run.callTool("jobs_read", { source: "candidates" })).code).toBe("SOURCE_UNKNOWN")
      expect(refusal(await run.callTool("feedback_forms_list", { source: "tasks" })).code).toBe("SOURCE_UNKNOWN")
      expect(run.apiCalls).toEqual([])
    } finally {
      await run.dispose()
    }
    const noKey = await harness()
    try {
      const answer = refusal(await noKey.callTool("candidates_read", {}))
      expect(answer.code).toBe("NEEDS_SIGN_IN")
      expect(answer.message).toContain("API key")
    } finally {
      await noKey.dispose()
    }
    const over = await apiHarness({
      candidates: Array.from({ length: 501 }, (_, index) => ({ id: `cand-${index}`, name: `Candidate ${index}` })),
    })
    try {
      expect(refusal(await over.callTool("candidates_read", {})).code).toBe("TOO_LARGE")
    } finally {
      await over.dispose()
    }
    const tooManyForms = await apiHarness({ forms: Array.from({ length: 51 }, (_, index) => ({ id: `form-${index}`, title: `Form ${index}` })) })
    try {
      expect(refusal(await tooManyForms.callTool("feedback_forms_list", {})).code).toBe("TOO_LARGE")
    } finally {
      await tooManyForms.dispose()
    }
    const malformed = await apiHarness({ candidates: [{ id: "bad id", name: "Broken" }] })
    try {
      expect(refusal(await malformed.callTool("candidates_read", {})).code).toBe("UNAVAILABLE")
    } finally {
      await malformed.dispose()
    }
    const incomplete = await apiHarness({ jobs: { results: [JOB_ROW], moreDataAvailable: true } })
    try {
      expect(refusal(await incomplete.callTool("jobs_read", {})).code).toBe("UNAVAILABLE")
    } finally {
      await incomplete.dispose()
    }
  })
})

describe("the typed writes", () => {
  test("a note is previewed, then added with add_note_to_candidate", async () => {
    const run = await harness({}, true)
    try {
      const { planned, committed } = await planCommit(run, "plan_note", { candidateId: CANDIDATE, note: "Strong systems background." }, "commit_note")
      expect(planned["method"]).toBe("commit_note")
      expect(planned["output"]).toMatchObject({ account: "work", candidateId: CANDIDATE, note: "Strong systems background.", added: true })
      expect(planned["changes"]).toHaveLength(2)
      expect(planned["trust"]).toBe("untrusted")
      expect(committed).toEqual({ account: "work", candidateId: CANDIDATE, note: "Strong systems background.", added: true, trust: "untrusted" })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["add_note_to_candidate"])
      expect(run.callsOf("work")[0]?.input).toEqual({ candidateId: CANDIDATE, noteText: "Strong systems background.", reason: expect.any(String) })
    } finally {
      await run.dispose()
    }
  })

  test("a stage change is previewed, then moved with change_application_stage", async () => {
    const run = await harness({}, true)
    try {
      const { planned, committed } = await planCommit(
        run,
        "plan_stage_change",
        { applicationId: APPLICATION, stageId: "stage-onsite-01" },
        "commit_stage_change",
      )
      expect(planned["method"]).toBe("commit_stage_change")
      expect(planned["output"]).toMatchObject({ applicationId: APPLICATION, stageId: "stage-onsite-01", moved: true })
      expect((planned["changes"] as string[])[0]).toMatch(/^May email the candidate\./)
      expect(committed).toMatchObject({ applicationId: APPLICATION, stageId: "stage-onsite-01", moved: true, trust: "untrusted" })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["change_application_stage"])
    } finally {
      await run.dispose()
    }
  })

  test("an archive preview states mail first and that upcoming scheduled interviews are cancelled, even with UUIDs", async () => {
    const reasonId = "bbc1f83d-10b5-44d9-90f1-9de5749a8a0f"
    const run = await harness({}, true)
    try {
      const planned = page(await run.callTool("plan_stage_change", { account: "work", applicationId: APPLICATION, stageId: JOB, archiveReasonId: reasonId }))
      const changes = planned["changes"] as string[]
      expect(changes[0]).toBe("May email the candidate. Upcoming scheduled interviews are cancelled.")
      expect(changes[0]?.length).toBeLessThan(160)
      expect(changes[1]).toContain(APPLICATION)
      expect(changes[1]).toContain(reasonId)
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("stage change forwards extra vendor fields, shows them word by word, and validates them against the live tool schema", async () => {
    const liveSchema = {
      type: "object",
      properties: {
        applicationId: { type: "string" },
        stageId: { type: "string" },
        archiveReasonId: { type: "string" },
        reason: { type: "string" },
        keepScheduledInterviews: { type: "boolean" },
      },
      required: ["applicationId", "stageId"],
      additionalProperties: false,
    }
    const run = await harness({ toolSchemas: { change_application_stage: liveSchema } }, true)
    try {
      const reasonId = "bbc1f83d-10b5-44d9-90f1-9de5749a8a0f"
      const { planned, committed } = await planCommit(
        run,
        "plan_stage_change",
        {
          applicationId: APPLICATION,
          stageId: JOB,
          archiveReasonId: reasonId,
          extra: { keepScheduledInterviews: true },
        },
        "commit_stage_change",
      )
      const changes = planned["changes"] as string[]
      expect(changes[0]).toContain("May email the candidate.")
      expect(changes[0]).toContain("Upcoming scheduled interviews are cancelled by default")
      expect(changes).toContain("Extra keepScheduledInterviews: true")
      expect(planned["output"]).toMatchObject({ extra: { keepScheduledInterviews: true } })
      expect(committed).toMatchObject({ extra: { keepScheduledInterviews: true } })
      expect(run.callsOf("work")[0]?.input).toMatchObject({
        applicationId: APPLICATION,
        stageId: JOB,
        archiveReasonId: reasonId,
        keepScheduledInterviews: true,
      })

      // Unknown extra field rejected by live schema.
      expect(
        refusal(
          await run.callTool("plan_stage_change", {
            account: "work",
            applicationId: APPLICATION,
            stageId: JOB,
            extra: { bogusField: true },
          }),
        ).code,
      ).toBe("INPUT_INVALID")

      // Wrong type rejected by live schema.
      expect(
        refusal(
          await run.callTool("plan_stage_change", {
            account: "work",
            applicationId: APPLICATION,
            stageId: JOB,
            extra: { keepScheduledInterviews: "yes" },
          }),
        ).code,
      ).toBe("INPUT_INVALID")

      // Reserved top-level field cannot be overridden through extra.
      expect(
        refusal(
          await run.callTool("plan_stage_change", {
            account: "work",
            applicationId: APPLICATION,
            stageId: JOB,
            extra: { stageId: "other" },
          }),
        ).code,
      ).toBe("INPUT_INVALID")

      // Over-long extra field value is refused instead of truncated.
      expect(
        refusal(
          await run.callTool("plan_stage_change", {
            account: "work",
            applicationId: APPLICATION,
            stageId: JOB,
            extra: { keepScheduledInterviews: "x".repeat(600) },
          }),
        ).code,
      ).toBe("INPUT_INVALID")
    } finally {
      await run.dispose()
    }
  })

  test("a candidate is previewed, then created with create_candidate", async () => {
    const run = await harness({}, true)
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
    const run = await harness({}, true)
    try {
      const { planned, committed } = await planCommit(run, "plan_candidate_consider", { candidateId: CANDIDATE, jobId: JOB }, "commit_candidate_consider")
      expect((planned["changes"] as string[])[0]).toMatch(/^May email the candidate\./)
      expect((planned["changes"] as string[])[0]?.slice(0, 160)).toContain("May email the candidate.")
      expect(committed).toEqual({ account: "work", candidateId: CANDIDATE, jobId: JOB, applied: true, trust: "untrusted" })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["consider_candidate_for_job"])
    } finally {
      await run.dispose()
    }
  })

  test("an AI screening interviewer is previewed, then created with create_ai_interviewer", async () => {
    const run = await harness({ tools: { create_ai_interviewer: { aiInterviewerId: "ai-1001" } } })
    try {
      const { planned, committed } = await planCommit(
        run,
        "plan_ai_screening_create",
        { internalTitle: "Platform Screen", externalTitle: "Platform role screen" },
        "commit_ai_screening_create",
      )
      expect(planned["method"]).toBe("commit_ai_screening_create")
      expect((planned["changes"] as string[])[0]).toContain("Platform Screen")
      expect(committed).toEqual({
        account: "work",
        internalTitle: "Platform Screen",
        externalTitle: "Platform role screen",
        interviewerId: "ai-1001",
        created: true,
        trust: "untrusted",
      })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["create_ai_interviewer"])
      expect(run.callsOf("work")[0]?.input).toMatchObject({ internalTitle: "Platform Screen", externalTitle: "Platform role screen" })
    } finally {
      await run.dispose()
    }
  })

  test("an AI screening draft version and outline update call their own Ashby tools", async () => {
    const run = await harness({
      tools: {
        create_ai_interviewer_version: { versionId: "ver-2002" },
        update_ai_interviewer_outline: { versionId: "ver-2002" },
      },
    })
    try {
      const version = await planCommit(
        run,
        "plan_ai_screening_version",
        { aiInterviewerId: "ai-1001", source: "copy", copyFromVersionId: "ver-1000", label: "Draft 2" },
        "commit_ai_screening_version",
      )
      expect(version.committed).toEqual({
        account: "work",
        aiInterviewerId: "ai-1001",
        source: "copy",
        copyFromVersionId: "ver-1000",
        label: "Draft 2",
        versionId: "ver-2002",
        created: true,
        trust: "untrusted",
      })
      expect(run.callsOf("work").at(-1)?.input).toMatchObject({
        aiInterviewerId: "ai-1001",
        source: "copy",
        copyFromVersionId: "ver-1000",
        label: "Draft 2",
      })

      const update = await planCommit(
        run,
        "plan_ai_screening_update",
        {
          versionId: "ver-2002",
          operations: [
            { action: "add_section", name: "Scale" },
            { action: "add_topic", sectionId: "ref:scale" },
          ],
        },
        "commit_ai_screening_update",
      )
      expect(update.committed).toMatchObject({
        account: "work",
        versionId: "ver-2002",
        operationCount: 2,
        updated: true,
        trust: "untrusted",
      })
      expect(run.callsOf("work").at(-1)?.input).toMatchObject({
        versionId: "ver-2002",
        operations: [
          { action: "add_section", name: "Scale" },
          { action: "add_topic", sectionId: "ref:scale" },
        ],
      })
    } finally {
      await run.dispose()
    }
  })

  test("an AI screening plan refuses a blank copy source, an unknown operation field or an empty operation list", async () => {
    const run = await harness()
    try {
      expect(
        refusal(await run.callTool("plan_ai_screening_version", { account: "work", aiInterviewerId: "ai-1", source: "blank", copyFromVersionId: "ver-1" }))
          .code,
      ).toBe("INPUT_INVALID")
      expect(refusal(await run.callTool("plan_ai_screening_update", { account: "work", versionId: "ver-1", operations: [] })).code).toBe("INPUT_INVALID")
      expect(
        refusal(
          await run.callTool("plan_ai_screening_update", {
            account: "work",
            versionId: "ver-1",
            operations: [{ action: "add_section", name: "Scale", unknownField: true }],
          }),
        ).code,
      ).toBe("INPUT_INVALID")
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("feedback to Ashby's team is previewed, then sent with submit_mcp_feedback", async () => {
    const run = await harness()
    try {
      const { planned, committed } = await planCommit(run, "plan_mcp_feedback", { feedback: "filter_records timed out." }, "commit_mcp_feedback")
      expect((planned["changes"] as string[])[0]).toContain("Ashby's MCP team")
      expect(committed).toEqual({ account: "work", feedback: "filter_records timed out.", sent: true, trust: "untrusted" })
      expect(run.callsOf("work").map((call) => call.tool)).toEqual(["submit_mcp_feedback"])
      expect(run.callsOf("work")[0]?.input).toMatchObject({ feedback: "filter_records timed out." })
    } finally {
      await run.dispose()
    }
  })

  test("a revoke is previewed, then revoked without reaching Ashby", async () => {
    const run = await harness()
    try {
      const { planned, committed } = await planCommit(run, "plan_revoke", {}, "revoke")
      expect(planned["output"]).toEqual({ account: "work", revoked: true, trust: "untrusted" })
      expect(committed).toEqual({ account: "work", revoked: true, trust: "untrusted" })
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("a revoke asks under ask-changes, and a declined ask changes nothing", async () => {
    const declined = await harness({}, false, "ask-changes")
    try {
      const planned = page(await declined.callTool("plan_revoke", { account: "work" }))
      const answer = refusal(await declined.callTool("revoke", { planId: planned["planId"] }))
      expect(answer.code).toBe("PERMISSION_DENIED")
      expect(declined.callsOf("work")).toEqual([])
      // The alias stays signed in when the ask is declined.
      expect(page(await declined.callTool("status", {}))["accounts"]).toEqual([expect.objectContaining({ alias: "work", state: "ready" })])
    } finally {
      await declined.dispose()
    }
  })

  test("every typed remote commit asks under ask-changes; a declined ask leaves Ashby untouched", async () => {
    const declined = await harness({}, false, "ask-changes")
    try {
      const cases: readonly [string, Record<string, unknown>, string][] = [
        ["plan_note", { candidateId: CANDIDATE, note: "A note." }, "commit_note"],
        ["plan_stage_change", { applicationId: APPLICATION, stageId: "stage-onsite-01" }, "commit_stage_change"],
        ["plan_candidate_create", { name: "Robin Example" }, "commit_candidate_create"],
        ["plan_candidate_consider", { candidateId: CANDIDATE, jobId: JOB }, "commit_candidate_consider"],
        ["plan_ai_screening_create", { internalTitle: "Screening interviewer" }, "commit_ai_screening_create"],
        ["plan_ai_screening_version", { aiInterviewerId: JOB, source: "blank" }, "commit_ai_screening_version"],
        ["plan_ai_screening_update", { versionId: JOB, operations: [{ action: "add_section", name: "Scale" }] }, "commit_ai_screening_update"],
        ["plan_mcp_feedback", { feedback: "A tool limitation." }, "commit_mcp_feedback"],
      ]
      for (const [preview, input, commit] of cases) {
        const planned = page(await declined.callTool(preview, { account: "work", ...input }))
        const answer = refusal(await declined.callTool(commit, { planId: planned["planId"] }))
        expect({ commit, code: answer.code }).toEqual({ commit, code: "PERMISSION_DENIED" })
        expect(answer.message).toContain("Do not ask again")
      }
      expect(declined.callsOf("work")).toEqual([])
      expect(declined.emitted).toEqual([])
    } finally {
      await declined.dispose()
    }
  })

  test("under access all every typed commit runs without an ask", async () => {
    const run = await harness()
    try {
      const cases: readonly [string, Record<string, unknown>, string, string][] = [
        ["plan_note", { candidateId: CANDIDATE, note: "A note." }, "commit_note", "add_note_to_candidate"],
        ["plan_stage_change", { applicationId: APPLICATION, stageId: "stage-onsite-01" }, "commit_stage_change", "change_application_stage"],
        ["plan_candidate_create", { name: "Robin Example" }, "commit_candidate_create", "create_candidate"],
        ["plan_candidate_consider", { candidateId: CANDIDATE, jobId: JOB }, "commit_candidate_consider", "consider_candidate_for_job"],
        ["plan_ai_screening_create", { internalTitle: "Screening interviewer" }, "commit_ai_screening_create", "create_ai_interviewer"],
        ["plan_ai_screening_version", { aiInterviewerId: JOB, source: "blank" }, "commit_ai_screening_version", "create_ai_interviewer_version"],
        [
          "plan_ai_screening_update",
          { versionId: JOB, operations: [{ action: "add_section", name: "Scale" }] },
          "commit_ai_screening_update",
          "update_ai_interviewer_outline",
        ],
        ["plan_mcp_feedback", { feedback: "A tool limitation." }, "commit_mcp_feedback", "submit_mcp_feedback"],
      ]
      for (const [preview, input, commit, tool] of cases) {
        const planned = page(await run.callTool(preview, { account: "work", ...input }))
        const answer = await run.callTool(commit, { planId: planned["planId"] })
        expect({ commit, ok: answer.ok }).toEqual({ commit, ok: true })
        expect(run.callsOf("work").at(-1)?.tool).toBe(tool)
      }
      const revoke = page(await run.callTool("plan_revoke", { account: "work" }))
      expect((await run.callTool("revoke", { planId: revoke["planId"] })).ok).toBe(true)
    } finally {
      await run.dispose()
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
        ["plan_ai_screening_create", { internalTitle: "Screening interviewer" }],
        ["plan_ai_screening_version", { aiInterviewerId: JOB, source: "copy", copyFromVersionId: JOB, label: "Draft" }],
        ["plan_ai_screening_update", { versionId: JOB, operations: [{ action: "add_section", name: "Scale" }] }],
        ["plan_mcp_feedback", { feedback: "A tool limitation." }],
        ["plan_revoke", {}],
      ] as const) {
        page(await run.callTool(preview, { account: "work", ...input }))
      }
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("a whitespace-only optional value is refused rather than dropped", async () => {
    const run = await harness()
    try {
      expect(refusal(await run.callTool("plan_note", { account: "work", candidateId: CANDIDATE, note: "A note.", replyToNoteId: "   " })).code).toBe(
        "INPUT_INVALID",
      )
      expect(refusal(await run.callTool("plan_stage_change", { account: "work", applicationId: APPLICATION, stageId: "s", archiveReasonId: "  " })).code).toBe(
        "INPUT_INVALID",
      )
      expect(refusal(await run.callTool("plan_candidate_create", { account: "work", name: "Robin Example", email: " " })).code).toBe("INPUT_INVALID")
      expect(refusal(await run.callTool("plan_candidate_create", { account: "work", name: "Robin Example", phone: "  " })).code).toBe("INPUT_INVALID")
      // A blank required note or name is refused too.
      expect(refusal(await run.callTool("plan_note", { account: "work", candidateId: CANDIDATE, note: "  " })).code).toBe("INPUT_INVALID")
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("an email is measured after trimming, so a two-character address is refused before any candidate is created", async () => {
    const run = await harness()
    try {
      expect(refusal(await run.callTool("plan_candidate_create", { account: "work", name: "Robin Example", email: " ab " })).code).toBe("INPUT_INVALID")
      expect(run.callsOf("work")).toEqual([])
    } finally {
      await run.dispose()
    }
  })

  test("a commit refuses a plan another method answered, a plan from another account, and a planId nobody issued", async () => {
    const run = await startHarness({
      accounts: { work: { interviews: [], tools: TOOLS }, personal: { interviews: [], tools: TOOLS } },
      options: { access: "all", accounts: { work: {}, personal: {} } },
      now: NOW,
      answerAsks: true,
    })
    try {
      const note = page(await run.callTool("plan_note", { account: "work", candidateId: CANDIDATE, note: "A note." }))
      expect(refusal(await run.callTool("commit_stage_change", { planId: note["planId"] })).code).toBe("PLAN_INVALID")
      expect(refusal(await run.callTool("commit_note", { account: "personal", planId: note["planId"] })).code).toBe("PLAN_INVALID")
      const unknown = refusal(await run.callTool("commit_note", { planId: "plan_never_issued" }))
      expect(unknown.code).toBe("PLAN_INVALID")
      expect(unknown.message).toContain("Next step: ")
    } finally {
      await run.dispose()
    }
  })

  test("a commit refuses when the signed-in owner changed after preview, with no Ashby write", async () => {
    const cases: readonly [string, Record<string, unknown>, string][] = [
      ["plan_note", { candidateId: CANDIDATE, note: "A note." }, "commit_note"],
      ["plan_stage_change", { applicationId: APPLICATION, stageId: "stage-onsite-01" }, "commit_stage_change"],
      ["plan_candidate_create", { name: "Robin Example" }, "commit_candidate_create"],
      ["plan_candidate_consider", { candidateId: CANDIDATE, jobId: JOB }, "commit_candidate_consider"],
    ]
    for (const [preview, input, commit] of cases) {
      const run = await harness({}, true)
      try {
        const planned = page(await run.callTool(preview, { account: "work", ...input }))
        run.setCredential("work", { id: "cred-other", label: "Other Ashby User" })
        const answer = refusal(await run.callTool(commit, { planId: planned["planId"] }))
        expect({ commit, code: answer.code }).toEqual({ commit, code: "ACCOUNT_MISMATCH" })
        expect(answer.message).toContain("Next step: ")
        expect(run.callsOf("work")).toEqual([])
        expect(run.emitted).toEqual([])
      } finally {
        await run.dispose()
      }
    }
  })

  test("revokeAlias refuses with UNAVAILABLE and redacts the reason when the host status update fails", async () => {
    const { revokeAlias } = await import("../../src/revoke.ts")
    const fakeContext = {
      mcp: {
        list: async () => ({
          data: [{ name: "ashby-work", status: { status: "connected" }, integrationID: "ashby-work" }],
        }),
      },
      integration: {
        connection: {
          active: async () => ({ type: "credential" as const, id: "cred-work", label: "Work User", method: "oauth" as const }),
          status: async () => {
            throw new Error("host down?token=SECRET-9")
          },
        },
      },
    }
    await expect(revokeAlias(fakeContext as never, "work")).rejects.toMatchObject({
      refusal: { code: "UNAVAILABLE" },
    })
    await revokeAlias(fakeContext as never, "work").catch((error: Error) => {
      expect(error.message).toContain("ashby-work")
      expect(error.message).not.toContain("SECRET-9")
    })
  })

  test("a revoke marks only its own alias's connection as needing a sign-in again", async () => {
    const two = await startHarness({
      accounts: { work: { interviews: [], tools: TOOLS }, personal: { interviews: [], tools: TOOLS } },
      options: { access: "all", accounts: { work: {}, personal: {} } },
      now: NOW,
      answerAsks: true,
    })
    try {
      const planned = page(await two.callTool("plan_revoke", { account: "work" }))
      const committed = page(await two.callTool("revoke", { planId: planned["planId"] }))
      expect(committed).toEqual({ account: "work", revoked: true, trust: "untrusted" })
      // Exactly one status, for the work server, and it says the sign-in needs to happen again.
      expect(two.statuses).toHaveLength(1)
      expect(two.statuses[0]?.integrationID).toBe("ashby-work")
      expect(two.statuses[0]?.status?.status).toBe("needs_auth")
      expect(two.statuses[0]?.status?.message).toContain("work")
      // `personal` is never named, and nothing about it changed.
      expect(two.statuses.some((entry) => entry.integrationID === "ashby-personal")).toBe(false)
      expect(page(await two.callTool("status", {}))["accounts"]).toEqual([
        expect.objectContaining({ alias: "work", state: "ready" }),
        expect.objectContaining({ alias: "personal", state: "ready" }),
      ])
    } finally {
      await two.dispose()
    }
  })
})

describe("the changes lines and the plan answer", () => {
  /** A string of exactly `length` characters, made of words so the whitespace collapse does not shorten it. */
  const filler = (length: number) => `${"word ".repeat(Math.ceil(length / 5)).slice(0, length)}`

  test("every changes line of a maximum-length input is at most 500 characters, through register", async () => {
    const run = await startHarness({
      accounts: { work: { interviews: [], tools: TOOLS } },
      options: { access: "all", accounts: { work: { apiKeyEnv: "ASHBY_WORK_API_KEY" } } },
      env: { ASHBY_WORK_API_KEY: "fixture-example-key-work-0123456789" },
      now: NOW,
      emails: { work: "ana@example.test" },
      api: {
        form: {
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
                      path: "score",
                      humanReadablePath: "Score",
                      title: "Score",
                      isNullable: false,
                    },
                  },
                ],
              },
            ],
          },
        },
        users: { "ana@example.test": { id: PERSON } },
      },
      answerAsks: true,
    })
    try {
      // The longest id the action schemas accept, and the longest note and text: a plan answer the register's own
      // `validatePlanAnswer` takes, so a failure here is the plugin's `changes` line, not the input schema.
      const longId = `id-${"a".repeat(197)}`
      const longNote = filler(20_000)
      const longText = filler(20_000)
      const cases: readonly [string, Record<string, unknown>][] = [
        ["plan_note", { candidateId: longId, note: longNote, replyToNoteId: longId }],
        ["plan_stage_change", { applicationId: longId, stageId: longId, archiveReasonId: longId }],
        ["plan_candidate_create", { name: filler(200), email: `${"a".repeat(300)}@example.test`, phone: filler(64) }],
        ["plan_candidate_consider", { candidateId: longId, jobId: longId }],
        ["plan_scorecard", { account: "work", applicationId: APPLICATION, formDefinitionId: FORM, score: 4, text: longText }],
        ["plan_ai_screening_create", { internalTitle: filler(200), externalTitle: filler(200) }],
        ["plan_ai_screening_version", { aiInterviewerId: longId, source: "copy", copyFromVersionId: longId, label: filler(200) }],
        ["plan_ai_screening_update", { versionId: longId, operations: [{ action: "add_section", name: filler(200) }] }],
        ["plan_mcp_feedback", { feedback: filler(4000) }],
        ["plan_revoke", {}],
      ]
      for (const [preview, input] of cases) {
        // The tool door validates the answer against the contract's plan store: an over-long line is a PLAN_INVALID
        // there, so a successful call proves every line fits.
        const planned = page(await run.callTool(preview, { account: "work", ...input }))
        const changes = planned["changes"] as string[]
        expect({ preview, allFit: changes.every((line) => line.length <= CHANGE_MAX) }).toEqual({ preview, allFit: true })
      }
    } finally {
      await run.dispose()
    }
  })

  test("a cut line ends in an ellipsis, so a reader sees the value was shortened", async () => {
    const run = await harness()
    try {
      const planned = page(
        await run.callTool("plan_candidate_create", { account: "work", name: filler(200), email: `${"a".repeat(300)}@example.test`, phone: "1".repeat(64) }),
      )
      const first = (planned["changes"] as string[])[0] ?? ""
      expect(first.length).toBeLessThanOrEqual(CHANGE_MAX)
      expect(first.endsWith("...")).toBe(true)
    } finally {
      await run.dispose()
    }
  })
})
