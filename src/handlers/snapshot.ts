/**
 * `tasks_list` and `pipeline_read`: the two Ashby snapshots, each in the contract's snapshot envelope.
 *
 * `ashby.tasks` is the `list` output: what the person owes in Ashby, up to fifty items. `ashby.pipeline` is the `table`
 * output: one row per stage of one job, with its candidate count. Both read Ashby's MCP tools for the alias and answer
 * `{ account, data, asOf, trust }`, which is what a collector binds to and what `pick` narrows.
 *
 * Ashby's recorded live schema requires `jobIds` on `get_job_pipeline` (1 to 10 jobs) and recommends resolving them with
 * `filter_records` first, so `pipeline_read` takes an optional `jobIds` and, when it is omitted, discovers up to ten
 * active jobs itself. Every answer is measured as the bytes it would be written as, and one over the source's
 * `maxBytes` is `TOO_LARGE`, never a quietly shortened table.
 */
import type { MethodHandler } from "@we-the-rebel-alliance/plugin-contract/register"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import type { Provider } from "../provider/index.ts"
import { jobIdsFrom, MAX_ID, pipelineFrom, tasksFrom } from "../provider/snapshot.ts"

/** The task source's name, as its input and its page carry it. */
export const TASKS_SOURCE = "tasks"
/** The pipeline source's name. */
export const PIPELINE_SOURCE = "pipeline"

/**
 * The `reason` each call sends: Ashby requires one sentence on the goal and keeps it out of the result. It names no
 * person and no record.
 */
const TASKS_REASON = "Read what the signed-in user owes in Ashby, for their own record."
const PIPELINE_REASON = "Read the active job pipeline counts in Ashby."
const JOBS_REASON = "Find the active jobs whose pipeline counts the signed-in user asked for."

/** The most jobs one `get_job_pipeline` call takes, as Ashby's own schema says. */
export const MAX_JOB_IDS = 10

/** The snapshot envelope the contract defines around a source's `data`. */
const ENVELOPE = (data: Readonly<Record<string, unknown>>) =>
  ({
    type: "object",
    properties: {
      account: { type: "string", minLength: 1 },
      data,
      asOf: { type: "string" },
      trust: { type: "string", const: "untrusted" },
    },
    required: ["account", "data", "asOf", "trust"],
    additionalProperties: false,
  }) as const

/** The `list` output: at most fifty items, each with an id and text, and no editing. */
const LIST_DATA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      maxItems: 50,
      items: {
        type: "object",
        properties: {
          id: { type: "string", minLength: 1, maxLength: MAX_ID },
          text: { type: "string", minLength: 1 },
          done: { type: "boolean" },
          due: { type: "string" },
          note: { type: "string" },
        },
        required: ["id", "text"],
        additionalProperties: false,
      },
    },
    editable: { type: "boolean" },
  },
  required: ["items", "editable"],
  additionalProperties: false,
} as const

/** The `table` output: named columns and rows of cells. */
const TABLE_DATA = {
  type: "object",
  properties: {
    columns: {
      type: "array",
      minItems: 1,
      items: {
        anyOf: [
          {
            type: "object",
            properties: {
              key: { type: "string", minLength: 1 },
              label: { type: "string" },
            },
            required: ["key"],
            additionalProperties: false,
          },
          {
            type: "object",
            properties: {
              name: { type: "string", minLength: 1 },
              type: { type: "string", enum: ["string", "number", "integer", "boolean", "date", "date-time", "json"] },
              label: { type: "string" },
            },
            required: ["name", "type"],
            additionalProperties: false,
          },
        ],
      },
    },
    rows: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: { type: ["string", "number", "boolean", "null"] },
      },
    },
  },
  required: ["columns", "rows"],
  additionalProperties: false,
} as const

const TASKS_INPUT = {
  type: "object",
  properties: { source: { type: "string", description: "The one source this method reads: tasks." } },
  additionalProperties: false,
} as const

const PIPELINE_INPUT = {
  type: "object",
  properties: {
    source: { type: "string", description: "The one source this method reads: pipeline." },
    jobIds: {
      type: "array",
      minItems: 1,
      maxItems: MAX_JOB_IDS,
      items: { type: "string", minLength: 1, maxLength: MAX_ID },
      description: "The jobs to count, by Ashby job id, at most ten. Leave it out and the plugin finds up to ten active jobs itself.",
    },
  },
  additionalProperties: false,
} as const

/** Refuse a source this method does not read, in the contract's one form. */
function sourceOf(input: Readonly<Record<string, unknown>>, source: string): void {
  const named = input["source"]
  if (named === undefined) return
  if (typeof named !== "string" || named !== source) {
    throw new RegisterError(refusal("SOURCE_UNKNOWN", `this method reads one source, ${source}`, `Leave source out, or pass "${source}".`))
  }
}

/** The `jobIds` a call names, checked as the schema describes and cut to the most Ashby takes. */
function jobIdsOf(input: Readonly<Record<string, unknown>>): readonly string[] | undefined {
  const named = input["jobIds"]
  if (named === undefined) return undefined
  if (!Array.isArray(named) || named.length === 0 || named.length > MAX_JOB_IDS) {
    throw new RegisterError(
      refusal(
        "INPUT_INVALID",
        `jobIds must name 1 to ${MAX_JOB_IDS} jobs`,
        "Pass at most ten job ids, or leave jobIds out and the plugin finds the active jobs itself.",
      ),
    )
  }
  const ids: string[] = []
  for (const value of named) {
    if (typeof value !== "string" || value.trim() === "" || value.length > MAX_ID) {
      throw new RegisterError(refusal("INPUT_INVALID", "a jobIds entry is not a job id", "Pass each job's Ashby id, as a record or filter_records gives it."))
    }
    const id = value.trim()
    if (!ids.includes(id)) ids.push(id)
  }
  return ids
}

/** The bytes an answer would be written as, as `maxBytes` measures them. */
const bytesOf = (value: unknown): number => Buffer.byteLength(JSON.stringify(value))

/** Refuse an answer over the source's own bound: a cut table would say the missing rows do not exist. */
function withinBound(answer: Readonly<Record<string, unknown>>, maxBytes: number, source: string): void {
  const bytes = bytesOf(answer)
  if (bytes > maxBytes) {
    throw new RegisterError(
      refusal(
        "TOO_LARGE",
        `the ${source} snapshot is ${bytes} bytes, over its ${maxBytes}-byte bound`,
        "Read fewer jobs, or raise the source's maxBytes in the plugin setup.",
      ),
    )
  }
}

/** What a snapshot handler needs: the provider, the clock its `asOf` reads and the source's byte bound. */
export interface SnapshotParts {
  readonly provider: Provider
  readonly now: () => number
  /** The source's `maxBytes`, as its declaration states it. */
  readonly maxBytes: number
}

/** `tasks_list`: the alias's pending Ashby tasks as the `list` output. */
export function createTasksHandler(parts: SnapshotParts): MethodHandler {
  return {
    description:
      "Read the tasks Ashby says the signed-in person owes, as the contract's list output: each task's id, text, whether it is done, its due date and a short note, up to fifty items. " +
      "It reads only, and it never completes or edits a task.",
    input: TASKS_INPUT,
    output: ENVELOPE(LIST_DATA),
    async run(input, call) {
      sourceOf(input, TASKS_SOURCE)
      const answer = await parts.provider.tool(call, "get_pending_tasks", { reason: TASKS_REASON })
      const items = tasksFrom(answer)
      const snapshot = { account: call.account, data: { items, editable: false }, asOf: new Date(parts.now()).toISOString(), trust: "untrusted" as const }
      withinBound(snapshot, parts.maxBytes, "ashby.tasks")
      return snapshot
    },
  }
}

/** `pipeline_read`: the candidate counts per stage for one or more jobs, as the `table` output. */
export function createPipelineHandler(parts: SnapshotParts): MethodHandler {
  return {
    description:
      "Read the candidate counts per stage for one or more Ashby jobs, as the contract's table output: a job, a stage and a count in each row. " +
      "Pass the jobs' ids, or leave jobIds out and it finds up to ten active jobs. It reads only, and it never moves a candidate.",
    input: PIPELINE_INPUT,
    output: ENVELOPE(TABLE_DATA),
    async run(input, call) {
      sourceOf(input, PIPELINE_SOURCE)
      let jobIds = jobIdsOf(input)
      if (jobIds === undefined) {
        const found = await parts.provider.tool(call, "filter_records", {
          objectType: "job",
          filter: JSON.stringify({ operator: "equals", field: "status", value: "Active" }),
          resultMode: "ids",
          reason: JOBS_REASON,
        })
        jobIds = jobIdsFrom(found)
        if (jobIds.length === 0) {
          throw new RegisterError(
            refusal(
              "UNAVAILABLE",
              "Ashby answered no active job ids, so no pipeline could be counted",
              "Pass jobIds explicitly, or check the jobs in Ashby's web app.",
            ),
          )
        }
      }
      const answer = await parts.provider.tool(call, "get_job_pipeline", { jobIds: [...jobIds], reason: PIPELINE_REASON })
      const table = pipelineFrom(answer)
      const snapshot = {
        account: call.account,
        data: { columns: table.columns, rows: table.rows },
        asOf: new Date(parts.now()).toISOString(),
        trust: "untrusted" as const,
      }
      withinBound(snapshot, parts.maxBytes, "ashby.pipeline")
      return snapshot
    },
  }
}
