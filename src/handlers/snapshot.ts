/**
 * `tasks_list` and `pipeline_read`: the two Ashby snapshots, each in the contract's snapshot envelope.
 *
 * `ashby.tasks` is the `list` output: what the person owes in Ashby, up to fifty items. `ashby.pipeline` is the `table`
 * output: one row per stage of one job, with its candidate count. Both read one Ashby MCP tool for the alias and answer
 * `{ account, data, asOf, trust }`, which is what a collector binds to and what `pick` narrows.
 *
 * The source each method declares is its only input, so a call that names another source is `SOURCE_UNKNOWN` before any
 * read. Nothing is written, and nothing Ashby returns is followed as an instruction.
 */
import type { MethodHandler } from "@we-the-rebel-alliance/plugin-contract/register"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import type { Provider } from "../provider/index.ts"
import { pipelineFrom, tasksFrom } from "../provider/snapshot.ts"

/** The task source's name, as its input and its page carry it. */
export const TASKS_SOURCE = "tasks"
/** The pipeline source's name. */
export const PIPELINE_SOURCE = "pipeline"

/**
 * The `reason` every call sends: Ashby requires one sentence on the goal and keeps it out of the result. It names no
 * person and no record.
 */
const REASON = "Read what the signed-in user owes in Ashby, for their own record."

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
          id: { type: "string", minLength: 1 },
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

const INPUT = {
  type: "object",
  properties: { source: { type: "string", description: "The one source this method reads." } },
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

/** What a snapshot handler needs: the provider and the clock its `asOf` reads. */
export interface SnapshotParts {
  readonly provider: Provider
  readonly now: () => number
}

/** `tasks_list`: the alias's pending Ashby tasks as the `list` output. */
export function createTasksHandler(parts: SnapshotParts): MethodHandler {
  return {
    description:
      "Read the tasks Ashby says the signed-in person owes, as the contract's list output: each task's id, text, whether it is done, its due date and a short note, up to fifty items. " +
      "It reads only, and it never completes or edits a task.",
    input: INPUT,
    output: ENVELOPE(LIST_DATA),
    async run(input, call) {
      sourceOf(input, TASKS_SOURCE)
      const answer = await parts.provider.tool(call, "get_pending_tasks", { reason: REASON })
      const items = tasksFrom(answer)
      return { account: call.account, data: { items, editable: false }, asOf: new Date(parts.now()).toISOString(), trust: "untrusted" as const }
    },
  }
}

/** `pipeline_read`: one job's stages and their candidate counts, as the `table` output. */
export function createPipelineHandler(parts: SnapshotParts): MethodHandler {
  return {
    description:
      "Read the candidate counts per stage for one or more Ashby jobs, as the contract's table output: a job, a stage and a count in each row. " +
      "It reads only, and it never moves a candidate.",
    input: INPUT,
    output: ENVELOPE(TABLE_DATA),
    async run(input, call) {
      sourceOf(input, PIPELINE_SOURCE)
      const answer = await parts.provider.tool(call, "get_job_pipeline", { reason: REASON })
      const table = pipelineFrom(answer)
      return {
        account: call.account,
        data: { columns: table.columns, rows: table.rows },
        asOf: new Date(parts.now()).toISOString(),
        trust: "untrusted" as const,
      }
    },
  }
}
