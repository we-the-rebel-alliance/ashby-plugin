/**
 * The two Ashby snapshots this plugin reads, as the contract's own outputs.
 *
 * `ashby.tasks` reads `get_pending_tasks` and answers the `list` output: each task's id, its text, whether it is done,
 * its due date when Ashby gives one, and a short note. `ashby.pipeline` reads `get_job_pipeline` and answers the `table`
 * output: one row per stage of one job, with the candidates counted there.
 *
 * Ashby's recorded live schema says what each answer really holds. `get_pending_tasks` "groups tasks by category and
 * includes relevant Ashby entity IDs, names, URLs, and interview event IDs", and `get_job_pipeline` "groups jobs that
 * share an interview plan and returns job summaries, interview plan stages, and per-job counts for each stage". So both
 * readers accept the grouped form, and also the flat form a future release may answer, and take nothing on trust.
 *
 * An answer with nothing this reader recognises is refused as `UNAVAILABLE`, never answered as an empty list: missing
 * data is unknown, never zero. Every string is printable and cut, so a task's own text reaches a consumer as data, never
 * as an instruction.
 */
import { createHash } from "node:crypto"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"

/** A task as the `list` output carries it. */
interface TaskItem {
  readonly id: string
  readonly text: string
  readonly done?: boolean
  readonly due?: string
  readonly note?: string
}

/** One pipeline row: a job's stage and the candidates counted in it. */
interface PipelineRow {
  readonly job: string
  readonly stage: string
  readonly candidates: number
}

/** The table a pipeline answer becomes, its columns already named. */
interface PipelineTable {
  readonly columns: readonly { readonly key: string; readonly label: string }[]
  readonly rows: readonly PipelineRow[]
}

type Data = Record<string, unknown>
const record = (value: unknown): value is Data => typeof value === "object" && value !== null && !Array.isArray(value)

/** A value that is safe to show: control characters become spaces and runs of whitespace collapse. */
function printable(value: string): string {
  return [...value]
    .map((char) => (char.charCodeAt(0) < 0x20 || char.charCodeAt(0) === 0x7f ? " " : char))
    .join("")
    .replace(/\s+/g, " ")
    .trim()
}

const text = (value: unknown): string | undefined => {
  if (typeof value === "string") {
    const found = printable(value)
    return found === "" ? undefined : found
  }
  return typeof value === "number" && Number.isFinite(value) ? String(value) : undefined
}

/** The `list` output's own bound on an item id, and the pipeline's on a cell. */
export const MAX_ID = 128
const CELL = 200

/**
 * An Ashby id, or a derived one: one word of at most `MAX_ID` characters. An id Ashby gives longer than that is not
 * usable, so the entry is unreadable rather than silently renamed.
 */
const idOf = (value: unknown): string | undefined => {
  const id = text(value)
  if (id === undefined) return undefined
  if (id.length > MAX_ID) throw UNREADABLE_ID
  return /^[\w.:@-]{1,128}$/.test(id) ? id : undefined
}

const UNREADABLE_ID = new RegisterError(
  refusal("UNAVAILABLE", "Ashby answered an item id this plugin cannot carry", "Call status, then read again; an id is at most 128 characters."),
)

/** A derived id for an entry Ashby gives no id for: stable, short, and clearly the snapshot's own address. */
function derivedId(...parts: readonly string[]): string {
  return `ashby-task:${createHash("sha256").update(parts.join("\u0000")).digest("hex").slice(0, 16)}`
}

/**
 * An ISO date-time with a zone, or a plain date, as the `list` output's `due` takes. An offset carries a colon
 * (`+02:00`), and a calendar date is real: `2026-02-30` is refused, not carried into March.
 */
const ZONED = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|([+-])(\d{2}):(\d{2})))?$/

/** True when `YYYY-MM-DD` names a day that exists. */
function realDay(date: string): boolean {
  const [year, month, day] = date.split("-").map((part) => Number(part))
  if (year === undefined || month === undefined || day === undefined) return false
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const at = new Date(Date.UTC(year, month - 1, day))
  return at.getUTCFullYear() === year && at.getUTCMonth() === month - 1 && at.getUTCDate() === day
}

/** A due value when it is a real ISO date or zoned date-time; anything else is not shown at all. */
function dueOf(value: unknown): string | undefined {
  const date = text(value)
  if (date === undefined) return undefined
  const m = ZONED.exec(date)
  if (m === null) return undefined
  if (!realDay(date.slice(0, 10))) return undefined
  if (m[4] !== undefined) {
    if (Number(m[4]) > 23 || Number(m[5]) > 59 || Number(m[6]) > 59) return undefined
    if (m[8] !== undefined && (Number(m[8]) > 23 || Number(m[9]) > 59)) return undefined
  }
  return Number.isFinite(Date.parse(date)) ? date : undefined
}

const UNREADABLE = (tool: string) =>
  new RegisterError(
    refusal(
      "UNAVAILABLE",
      `Ashby's ${tool} answered in a form this plugin does not read, so nothing is listed`,
      "Call status, then read again; if it keeps failing, update the plugin if a newer release is out.",
    ),
  )

/** How many tasks one answer may carry: the `list` output's own bound. */
const MAX_TASKS = 50
/** How many rows one pipeline answer may carry: well inside the `table` output's bound. */
const MAX_ROWS = 500

/** The levels an answer may nest one array under: the answer itself, its `data`, and its `result`. */
function levelsOf(answer: unknown): readonly unknown[] {
  if (!record(answer)) return [answer]
  return [answer, answer["data"], answer["result"]]
}

type AnswerState = "complete" | "incomplete" | "malformed"
type SnapshotTool = "get_pending_tasks" | "get_job_pipeline" | "filter_records"

const ANSWER_FLAGS = ["truncated", "hasMore", "isTruncated", "incomplete"] as const
const ANSWER_CURSORS = ["nextCursor", "nextPageToken", "continuationToken", "nextPage"] as const
const ANSWER_COUNTS = ["total", "totalCount", "matchedCount", "returnedCount"] as const

/**
 * The state of one record's completion markers: complete, marked incomplete (a truncation flag, a continuation cursor,
 * or a count larger than every meaningful returned count), or malformed (a flag, cursor or count of the wrong shape,
 * or a count matching none of the measured returned counts). Only measured counts are passed in, so a shape never gets
 * an impossible zero for a dimension it did not return. A row's own `total` is its candidate count, not a marker.
 */
function recordState(level: Data, returned: readonly number[] | number): AnswerState {
  const counts = (typeof returned === "number" ? [returned] : returned).filter((count) => Number.isInteger(count) && count >= 0)
  const relevant = new Set(counts)
  const ceiling = counts.length === 0 ? 0 : Math.max(...counts)
  for (const key of ANSWER_FLAGS) {
    if (!Object.hasOwn(level, key) || level[key] === undefined) continue
    const value = level[key]
    if (typeof value !== "boolean") return "malformed"
    if (value) return "incomplete"
  }
  for (const key of ANSWER_CURSORS) {
    if (!Object.hasOwn(level, key) || level[key] === undefined) continue
    const next = level[key]
    if (typeof next === "string") {
      if (next.trim() !== "") return "incomplete"
      continue
    }
    if (next === null) continue
    if (record(next)) {
      if (Object.keys(next).length > 0) return "incomplete"
      continue
    }
    return "malformed"
  }
  for (const key of ANSWER_COUNTS) {
    if (!Object.hasOwn(level, key) || level[key] === undefined) continue
    const value = level[key]
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) return "malformed"
    if (value > ceiling) return "incomplete"
    if (!relevant.has(value)) return "malformed"
  }
  return "complete"
}

/** The state of an answer's own envelope levels, ignoring the entries themselves. */
function answerState(answer: unknown, returned: readonly number[] | number): AnswerState {
  for (const level of levelsOf(answer)) {
    if (!record(level)) continue
    const state = recordState(level, returned)
    if (state !== "complete") return state
  }
  return "complete"
}

function incompleteAnswerError(tool: SnapshotTool): RegisterError {
  if (tool === "get_pending_tasks") {
    return new RegisterError(
      refusal(
        "UNAVAILABLE",
        "Ashby's get_pending_tasks answer is marked incomplete, so no list is returned",
        "Read the tasks in Ashby's web app; call status if the answer keeps failing.",
      ),
    )
  }
  if (tool === "get_job_pipeline") {
    return new RegisterError(
      refusal(
        "UNAVAILABLE",
        "Ashby's get_job_pipeline answer is marked incomplete, so no table is returned",
        "Pass a narrower jobIds list, or check the pipeline in Ashby's web app.",
      ),
    )
  }
  return new RegisterError(
    refusal(
      "UNAVAILABLE",
      "Ashby's filter_records answer marks the active job list incomplete",
      "Pass the jobIds to count explicitly, or check the jobs in Ashby's web app.",
    ),
  )
}

function assertAnswerComplete(tool: SnapshotTool, answer: unknown, returned: readonly number[] | number): void {
  const state = answerState(answer, returned)
  if (state === "malformed") throw UNREADABLE(tool)
  if (state === "incomplete") throw incompleteAnswerError(tool)
}

function assertGroupComplete(tool: "get_pending_tasks" | "get_job_pipeline", group: Data, returned: readonly number[]): void {
  const state = recordState(group, returned)
  if (state === "malformed") throw UNREADABLE(tool)
  if (state === "incomplete") throw incompleteAnswerError(tool)
}

/** The first array named `keys` at any level, in the order the keys are named. */
function arrayAt(answer: unknown, keys: readonly string[]): readonly unknown[] | undefined {
  for (const level of levelsOf(answer)) {
    if (Array.isArray(level)) return level
    if (!record(level)) continue
    for (const key of keys) if (Array.isArray(level[key])) return level[key] as readonly unknown[]
  }
  return undefined
}

/** The label a task group or a pipeline group carries, as the note a task shows. */
const labelOf = (value: unknown): string | undefined => {
  if (!record(value)) return undefined
  return text(value["category"] ?? value["type"] ?? value["label"] ?? value["title"] ?? value["name"] ?? value["interviewPlanName"])
}

/** The first of `keys` that is a boolean. */
const boolOf = (value: Data, keys: readonly string[]): boolean | undefined =>
  keys.map((key) => value[key]).find((candidate): candidate is boolean => typeof candidate === "boolean")

// ---------------------------------------------------------------------------------------------------------------
// Pending tasks
// ---------------------------------------------------------------------------------------------------------------

const TASK_ITEM_KEYS = ["tasks", "pendingTasks", "taskList"] as const
const TASK_GROUP_KEYS = ["groups", "taskGroups", "categories", "sections", "taskCategories"] as const
const TASK_ID_KEYS = ["id", "taskId", "task_id", "candidateId", "applicationId", "interviewEventId", "openingId"] as const
const TASK_TEXT_KEYS = ["title", "text", "name", "label", "description", "summary", "candidateName", "jobTitle", "interviewTitle"] as const
const TASK_DONE_KEYS = ["done", "completed", "isComplete", "complete", "isDone"] as const
const TASK_DUE_KEYS = ["due", "dueDate", "dueAt", "due_at", "deadline"] as const

/** One task entry and the category it was grouped under, when it was grouped. */
interface TaskEntry {
  readonly entry: Data
  readonly category?: string
}

/** Every task entry the answer holds, flat or grouped by category, or undefined when it holds none. */
function taskEntries(answer: unknown): readonly TaskEntry[] | undefined {
  for (const level of levelsOf(answer)) {
    if (Array.isArray(level) && level.length > 0) return level.filter(record).map((entry) => ({ entry }))
    if (!record(level)) continue
    const flat = TASK_ITEM_KEYS.map((key) => level[key]).find((value): value is readonly unknown[] => Array.isArray(value))
    if (flat !== undefined) {
      const category = labelOf(level)
      return flat.filter(record).map((entry) => ({ entry, ...(category === undefined ? {} : { category }) }))
    }
    const groups = TASK_GROUP_KEYS.map((key) => level[key]).find((value): value is readonly unknown[] => Array.isArray(value))
    if (groups === undefined) continue
    const entries: TaskEntry[] = []
    for (const group of groups) {
      if (!record(group)) throw UNREADABLE("get_pending_tasks")
      const category = labelOf(group)
      const tasks = TASK_ITEM_KEYS.map((key) => group[key]).find((value): value is readonly unknown[] => Array.isArray(value))
      assertGroupComplete("get_pending_tasks", group, [tasks?.length ?? 0])
      if (tasks === undefined) continue
      for (const entry of tasks) {
        if (!record(entry)) throw UNREADABLE("get_pending_tasks")
        entries.push({ entry, ...(category === undefined ? {} : { category }) })
      }
    }
    return entries
  }
  return undefined
}

/**
 * `get_pending_tasks` read as the `list` output's items, flat or grouped by category. An entry without text makes the
 * whole answer unreadable, because a partial list would say the missing tasks do not exist. An entry without an id gets
 * the snapshot's own derived id, so the same task keeps the same address between reads. An answer or task group marked
 * incomplete or malformed, or holding more than the list output's fifty items, is refused: a list snapshot has no
 * cursor and never truncates.
 */
export function tasksFrom(answer: unknown): TaskItem[] {
  const entries = taskEntries(answer)
  if (entries === undefined) throw UNREADABLE("get_pending_tasks")
  assertAnswerComplete("get_pending_tasks", answer, entries.length)
  const items: TaskItem[] = []
  const seen = new Set<string>()
  for (const { entry, category } of entries) {
    const label = text(TASK_TEXT_KEYS.map((key) => entry[key]).find((value) => text(value) !== undefined))
    if (label === undefined) throw UNREADABLE("get_pending_tasks")
    const given = TASK_ID_KEYS.map((key) => entry[key]).find((value) => text(value) !== undefined)
    const id = given === undefined ? derivedId(category ?? "", label) : (idOf(given) ?? derivedId(category ?? "", label))
    if (seen.has(id)) continue
    seen.add(id)
    if (items.length >= MAX_TASKS) {
      throw new RegisterError(
        refusal(
          "TOO_LARGE",
          `the ashby.tasks snapshot holds more than ${MAX_TASKS} tasks, over the list output's ${MAX_TASKS}-item bound`,
          "Read the tasks in Ashby's web app; this snapshot offers no cursor and does not truncate.",
        ),
      )
    }
    const done = boolOf(entry, TASK_DONE_KEYS)
    const due = dueOf(TASK_DUE_KEYS.map((key) => entry[key]).find((value) => value !== undefined))
    const note = text(category ?? entry["note"] ?? entry["subtitle"] ?? entry["kind"] ?? entry["category"])
    items.push({
      id,
      text: label.slice(0, CELL),
      ...(done === undefined ? {} : { done }),
      ...(due === undefined ? {} : { due }),
      ...(note === undefined ? {} : { note: note.slice(0, CELL) }),
    })
  }
  return items
}

// ---------------------------------------------------------------------------------------------------------------
// Job pipelines
// ---------------------------------------------------------------------------------------------------------------

/** The columns every pipeline table names, in this order. Each is a `key`, which redaction leaves alone. */
const PIPELINE_COLUMNS = [
  { key: "job", label: "Job" },
  { key: "stage", label: "Stage" },
  { key: "candidates", label: "Candidates" },
] as const

const PIPELINE_GROUP_KEYS = ["interviewPlans", "plans", "groups", "pipelines", "sections", "interviewPlanGroups"] as const
const PIPELINE_JOB_KEYS = ["jobs", "jobSummaries", "jobGroups", "items"] as const
const PIPELINE_STAGE_KEYS = ["stages", "interviewPlanStages", "planStages", "stageSummaries"] as const
const COUNT_KEYS = ["stageCounts", "counts", "applicationCounts", "countsByStage", "stageCountsByStageId", "stageApplicationCounts"] as const
const STAGE_ID_KEYS = ["id", "stageId", "stage_id"] as const

/** A count Ashby gives as a number, or as a string of digits. Anything else is not a count. */
function countOf(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value
  if (typeof value === "string" && /^\d{1,9}$/.test(value.trim())) return Number(value.trim())
  return undefined
}

/** The name of a job or a stage, or undefined when it names none. */
const nameOf = (value: Data, keys: readonly string[]): string | undefined =>
  text(keys.map((key) => value[key]).find((candidate) => text(candidate) !== undefined))

const JOB_NAME_KEYS = ["title", "jobTitle", "jobName", "job", "name", "label"] as const
const STAGE_NAME_KEYS = ["title", "name", "stage", "stageName", "label"] as const

/** One flat row, when an entry carries a stage and a count itself. */
function flatRow(entry: Data): PipelineRow | undefined {
  const job = nameOf(entry, JOB_NAME_KEYS)
  const stage = nameOf(entry, STAGE_NAME_KEYS)
  const count = countOf(entry["count"] ?? entry["candidates"] ?? entry["candidateCount"] ?? entry["applications"] ?? entry["total"])
  if (job === undefined || stage === undefined || count === undefined) return undefined
  return { job: job.slice(0, CELL), stage: stage.slice(0, CELL), candidates: count }
}

/** A stable job identity for counting distinct jobs, preferring the provider's id over its name. */
function jobKeyOf(entry: Data, fallbackName: string): string {
  const id = text(entry["jobId"] ?? entry["job_id"])
  return id === undefined ? `name:${fallbackName}` : `id:${id}`
}

/** One parsed flat row with the job it belongs to, so rows sharing a job count that job once. */
interface ParsedFlatRow {
  readonly row: PipelineRow
  readonly jobKey: string
}

function parsedFlatRow(entry: unknown): ParsedFlatRow | undefined {
  if (!record(entry)) return undefined
  const row = flatRow(entry)
  if (row === undefined) return undefined
  return { row, jobKey: jobKeyOf(entry, row.job) }
}

/** A job's counts, by stage id, from whichever map or per-stage array the answer gives. */
function countsOf(job: Data): ReadonlyMap<string, number> | undefined {
  for (const key of COUNT_KEYS) {
    const held = job[key]
    if (!record(held)) continue
    const counts = new Map<string, number>()
    for (const [stageId, value] of Object.entries(held)) {
      const count = countOf(value)
      if (count !== undefined) counts.set(stageId, count)
    }
    return counts
  }
  const stages = PIPELINE_STAGE_KEYS.map((key) => job[key]).find((value): value is readonly unknown[] => Array.isArray(value))
  if (stages === undefined) return undefined
  const counts = new Map<string, number>()
  for (const stage of stages) {
    if (!record(stage)) return undefined
    const id = text(STAGE_ID_KEYS.map((key) => stage[key]).find((value) => text(value) !== undefined))
    const count = countOf(stage["count"] ?? stage["candidates"] ?? stage["candidateCount"] ?? stage["applications"] ?? stage["total"])
    if (id === undefined || count === undefined) return undefined
    counts.set(id, count)
  }
  return counts
}

/** The stage definitions one group holds, by id, in the plan's own order. */
function stagesOf(group: Data): readonly { readonly id: string; readonly name: string }[] | undefined {
  const stages = PIPELINE_STAGE_KEYS.map((key) => group[key]).find((value): value is readonly unknown[] => Array.isArray(value))
  if (stages === undefined) return undefined
  const found: { id: string; name: string }[] = []
  for (const stage of stages) {
    if (!record(stage)) return undefined
    const id = text(STAGE_ID_KEYS.map((key) => stage[key]).find((value) => text(value) !== undefined))
    const name = nameOf(stage, STAGE_NAME_KEYS)
    if (id === undefined || name === undefined) return undefined
    found.push({ id, name })
  }
  return found
}

/** Every row a group of jobs that share an interview plan gives, its distinct jobs and its stage definitions. */
function groupRows(group: Data): { readonly rows: readonly PipelineRow[]; readonly jobKeys: readonly string[]; readonly stages?: number } | undefined {
  const jobs = PIPELINE_JOB_KEYS.map((key) => group[key]).find((value): value is readonly unknown[] => Array.isArray(value))
  if (jobs === undefined) return undefined
  const stages = stagesOf(group)
  // A group that lists stages but names none of them is a form this plugin does not read, not an empty pipeline.
  const declaredStages = PIPELINE_STAGE_KEYS.map((key) => group[key]).find((value) => Array.isArray(value))
  if (declaredStages !== undefined && stages === undefined) throw UNREADABLE("get_job_pipeline")
  const rows: PipelineRow[] = []
  const jobKeys = new Set<string>()
  for (const job of jobs) {
    if (!record(job)) throw UNREADABLE("get_job_pipeline")
    const name = nameOf(job, JOB_NAME_KEYS)
    const counts = countsOf(job)
    if (name === undefined || counts === undefined) throw UNREADABLE("get_job_pipeline")
    jobKeys.add(jobKeyOf(job, name))
    if (stages !== undefined) {
      // A plan's stage list is complete, so a stage the counts omit holds no candidates; that is a fact, not a guess.
      for (const stage of stages) rows.push({ job: name.slice(0, CELL), stage: stage.name.slice(0, CELL), candidates: counts.get(stage.id) ?? 0 })
      continue
    }
    for (const [stageId, count] of counts) rows.push({ job: name.slice(0, CELL), stage: stageId.slice(0, CELL), candidates: count })
  }
  return { rows, jobKeys: [...jobKeys], ...(stages === undefined ? {} : { stages: stages.length }) }
}

/**
 * `get_job_pipeline` read as the `table` output: one row for each stage of each job, with its candidate count. The
 * grouped form Ashby records is read first (a group's stage list with each job's per-stage counts), and then the flat
 * form. Every group is read, so several jobs on different plans are all counted. A group or job without the counts the
 * row needs, or a malformed or incomplete answer or group envelope, makes the whole answer refused. Counts use only
 * measured facts for the shape: returned rows, distinct returned jobs and, where a group array was returned, returned
 * groups; each group's markers are checked against its own rows, distinct jobs and stages, and a row's own `total`
 * stays its candidate count.
 */
export function pipelineFrom(answer: unknown): PipelineTable {
  const rows: PipelineRow[] = []
  const jobKeys = new Set<string>()
  let returnedGroups = 0
  let sawGroups = false
  const finish = (): PipelineTable => {
    const returned = sawGroups ? [rows.length, jobKeys.size, returnedGroups] : [rows.length, jobKeys.size]
    assertAnswerComplete("get_job_pipeline", answer, returned)
    return { columns: PIPELINE_COLUMNS, rows }
  }
  /** Add the rows, refusing rather than cutting the table at its own bound. */
  const add = (found: readonly PipelineRow[]): void => {
    if (rows.length + found.length > MAX_ROWS) {
      throw new RegisterError(
        refusal(
          "TOO_LARGE",
          `the ashby.pipeline snapshot holds more than ${MAX_ROWS} rows, over the table output's ${MAX_ROWS}-row bound`,
          "Pass fewer jobIds in separate reads; this snapshot does not truncate and offers no cursor.",
        ),
      )
    }
    rows.push(...found)
  }
  // A flat list of rows, at any level. Rows sharing a job still count that job once.
  const flat = arrayAt(answer, ["rows", "pipelines", "items", "stageCounts", "counts"])
  const flatRows = flat === undefined ? undefined : flat.map(parsedFlatRow)
  if (flat !== undefined && flatRows !== undefined && flat.length > 0 && flatRows.every((parsed): parsed is ParsedFlatRow => parsed !== undefined)) {
    for (const parsed of flatRows) jobKeys.add(parsed.jobKey)
    add(flatRows.map((parsed) => parsed.row))
    return finish()
  }
  // The grouped form: jobs grouped by the interview plan they share. Every group is read and its own markers checked.
  let grouped = false
  for (const level of levelsOf(answer)) {
    if (!record(level)) continue
    const groups = PIPELINE_GROUP_KEYS.map((key) => level[key]).find((value): value is readonly unknown[] => Array.isArray(value))
    if (groups !== undefined) {
      grouped = true
      sawGroups = true
      for (const group of groups) {
        if (!record(group)) throw UNREADABLE("get_job_pipeline")
        returnedGroups += 1
        const found = groupRows(group)
        if (found === undefined) {
          assertGroupComplete("get_job_pipeline", group, [0])
          continue
        }
        const facts = [found.rows.length, found.jobKeys.length, ...(found.stages === undefined ? [] : [found.stages])]
        assertGroupComplete("get_job_pipeline", group, facts)
        for (const key of found.jobKeys) jobKeys.add(key)
        add(found.rows)
      }
      continue
    }
    const jobsOnly = PIPELINE_JOB_KEYS.map((key) => level[key]).find((value): value is readonly unknown[] => Array.isArray(value))
    if (jobsOnly !== undefined && jobsOnly.length > 0) {
      const found = groupRows(level)
      if (found !== undefined) {
        grouped = true
        for (const key of found.jobKeys) jobKeys.add(key)
        add(found.rows)
        if (rows.length > 0) return finish()
      }
    }
  }
  // Nothing recognised: a readable empty answer is an empty table, an unreadable one is a refusal.
  if (grouped || arrayAt(answer, [...PIPELINE_GROUP_KEYS, ...PIPELINE_JOB_KEYS]) !== undefined) return finish()
  throw UNREADABLE("get_job_pipeline")
}

/**
 * The rows a `filter_records` answer names, when it answers an id list. Every entry is read: a malformed entry or an
 * incomplete or malformed answer envelope is refused, and no cap here drops jobs. The caller checks the ten-job
 * pipeline limit.
 */
export function jobIdsFrom(answer: unknown): string[] {
  const entries = arrayAt(answer, ["jobs", "results", "ids", "items", "records"])
  if (entries === undefined) return []
  assertAnswerComplete("filter_records", answer, entries.length)
  const ids: string[] = []
  for (const entry of entries) {
    const value = record(entry) ? (entry["id"] ?? entry["jobId"] ?? entry["job_id"]) : entry
    const id = text(value)
    if (id === undefined || id.length > MAX_ID) throw UNREADABLE("filter_records")
    if (!ids.includes(id)) ids.push(id)
  }
  return ids
}
