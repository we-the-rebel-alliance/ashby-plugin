/**
 * `tasks_list` and `pipeline_read`: the two Ashby snapshots, each in the contract's snapshot envelope.
 *
 * `ashby.tasks` is the `list` output: what the person owes in Ashby, up to fifty items. `ashby.pipeline` is the `table`
 * output: one row per stage of one job, with its candidate count. Both read Ashby's MCP tools for the alias and answer
 * `{ account, data, asOf, trust }`, which is what a collector binds to and what `pick` narrows.
 *
 * Ashby's recorded live schema requires `jobIds` on `get_job_pipeline` (1 to 10 jobs) and recommends resolving them with
 * `filter_records` first, so `pipeline_read` takes an optional `jobIds`. Under an explicit whole-source read, omitting it
 * discovers up to ten active jobs; under a restricted read, the granted `job_ids` scope is inherited and an explicit
 * `jobIds` must stay within it, never widening to the active-job list. Every answer is measured as the bytes it would be
 * written as, and one over the source's `maxBytes` is `TOO_LARGE`, never a quietly shortened table.
 */
import type { MethodHandler } from "@we-the-rebel-alliance/plugin-contract/register"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import type { Provider } from "../provider/index.ts"
import { jobIdsFrom, MAX_ID, pipelineFrom, tasksFrom } from "../provider/snapshot.ts"

/** The task source's name, as its input and its page carry it. */
const TASKS_SOURCE = "tasks"
/** The pipeline source's name. */
const PIPELINE_SOURCE = "pipeline"

/**
 * The `reason` each call sends: Ashby requires one sentence on the goal and keeps it out of the result. It names no
 * person and no record.
 */
const TASKS_REASON = "Read what the signed-in user owes in Ashby, for their own record."
const PIPELINE_REASON = "Read the active job pipeline counts in Ashby."
const JOBS_REASON = "Find the active jobs whose pipeline counts the signed-in user asked for."

/** The most jobs one `get_job_pipeline` call takes, as Ashby's own schema says. */
const MAX_JOB_IDS = 10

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

const JOB_ID = /^[A-Za-z0-9_.:@-]{1,128}$/
const JOB_ID_ITEMS = { type: "string", minLength: 1, maxLength: MAX_ID, pattern: "^[A-Za-z0-9_.:@-]{1,128}$" } as const

const PIPELINE_INPUT = {
  type: "object",
  properties: {
    source: { type: "string", description: "The one source this method reads: pipeline." },
    jobIds: {
      type: "array",
      minItems: 1,
      maxItems: MAX_JOB_IDS,
      items: JOB_ID_ITEMS,
      description:
        "The exact jobs to count, by Ashby job id, one to ten. Leave it out to discover active jobs under a whole-source read or inherit a granted job set.",
    },
    scope: {
      type: "object",
      description:
        "The granted job_ids selection supplied by a host-authorised restricted read. An explicit jobIds must stay within it; omitting jobIds inherits it instead of discovering active jobs.",
      properties: {
        job_ids: {
          type: "array",
          minItems: 1,
          maxItems: MAX_JOB_IDS,
          items: JOB_ID_ITEMS,
        },
      },
      required: ["job_ids"],
      additionalProperties: false,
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

/** One job id list, exact and within the provider limit of ten; duplicates collapse, never values. */
function jobIdList(value: unknown, label: string): readonly string[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_JOB_IDS) {
    throw new RegisterError(
      refusal(
        "INPUT_INVALID",
        `${label} must name 1 to ${MAX_JOB_IDS} jobs`,
        "Pass at most ten exact job ids, or leave jobIds out and follow the read's grant.",
      ),
    )
  }
  const ids: string[] = []
  for (const item of value) {
    if (typeof item !== "string" || !JOB_ID.test(item)) {
      throw new RegisterError(
        refusal(
          "INPUT_INVALID",
          `${label} has an entry that is not an exact Ashby job id`,
          "Pass each job's Ashby id, as a record or filter_records gives it.",
        ),
      )
    }
    if (!ids.includes(item)) ids.push(item)
  }
  return ids
}

/** The `jobIds` a call names, checked as the schema describes; no trimming or coercion. */
function jobIdsOf(input: Readonly<Record<string, unknown>>): readonly string[] | undefined {
  const named = input["jobIds"]
  if (named === undefined) return undefined
  return jobIdList(named, "jobIds")
}

/** The granted `job_ids` selection a restricted read passes beside its account, checked exactly. */
function scopedJobIdsOf(input: Readonly<Record<string, unknown>>): readonly string[] | undefined {
  const scope = input["scope"]
  if (scope === undefined) return undefined
  if (typeof scope !== "object" || scope === null || Array.isArray(scope)) {
    throw new RegisterError(
      refusal("INPUT_INVALID", "scope must be the granted job_ids selection object", "Pass the scope a host-authorised restricted read supplies."),
    )
  }
  const keys = Object.keys(scope)
  if (keys.length !== 1 || keys[0] !== "job_ids") {
    throw new RegisterError(
      refusal("INPUT_INVALID", "scope must carry only the granted job_ids selection", "Pass the scope a host-authorised restricted read supplies."),
    )
  }
  return jobIdList((scope as Record<string, unknown>)["job_ids"], "scope.job_ids")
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
interface SnapshotParts {
  readonly provider: Provider
  readonly now: () => number
  /** The source's `maxBytes`, as its declaration states it. */
  readonly maxBytes: number
}

/** `tasks_list`: the alias's pending Ashby tasks as the `list` output. */
export function createTasksHandler(parts: SnapshotParts): MethodHandler {
  return {
    description:
      'Read the pending Ashby tasks the signed-in person owes as the contract list snapshot: up to 50 items with id, text, done, due and note, never editable. Inputs: account and optional source "tasks". Reads only; use ashby_get_pending_tasks for the live tool.',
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
      'Read Ashby job candidate counts per stage as a contract table snapshot. Inputs: account, optional jobIds (one to ten ids), source "pipeline" and host scope. Restricted scope inherits job_ids, never widens; over ten jobs or 500 rows fail. Use ashby_get_job_pipeline for one job or several live reads.',
    input: PIPELINE_INPUT,
    output: ENVELOPE(TABLE_DATA),
    async run(input, call) {
      sourceOf(input, PIPELINE_SOURCE)
      const scoped = scopedJobIdsOf(input)
      const requested = jobIdsOf(input)
      let jobIds: readonly string[] | undefined = requested
      if (scoped !== undefined) {
        if (requested === undefined) {
          jobIds = scoped
        } else {
          const outside = requested.filter((id) => !scoped.includes(id))
          if (outside.length > 0) {
            const noun = outside.length === 1 ? "job is" : "jobs are"
            throw new RegisterError(
              refusal(
                "PERMISSION_DENIED",
                `${outside.length} requested ${noun} outside the granted job_ids scope`,
                "Read only granted jobs, or ask the person to widen the grant; omitting jobIds inherits the granted set.",
              ),
            )
          }
          jobIds = requested
        }
      }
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
        if (jobIds.length > MAX_JOB_IDS) {
          throw new RegisterError(
            refusal(
              "TOO_LARGE",
              `${jobIds.length} active jobs is over the ${MAX_JOB_IDS}-job read limit`,
              "Pass jobIds in batches of up to ten to page through them.",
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
