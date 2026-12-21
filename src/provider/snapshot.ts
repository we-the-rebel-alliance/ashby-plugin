/**
 * The two Ashby snapshots this plugin reads, as the contract's own outputs.
 *
 * `ashby.tasks` reads `get_pending_tasks` and answers the `list` output: each task's id, its text, whether it is done,
 * its due date when Ashby gives one, and a short note. `ashby.pipeline` reads `get_job_pipeline` and answers the `table`
 * output: one row per stage of one job, with the candidates counted there.
 *
 * Ashby's MCP tools answer envelopes this plugin reads tolerantly: an array is taken from `tasks` or `jobs` at the top
 * level or under `data`, because a tool's exact envelope is the vendor's to change. An answer with nothing this reader
 * recognises is refused as `UNAVAILABLE`, never answered as an empty list: missing data is unknown, never zero. Every
 * string is printable and cut, so a task's own text reaches a consumer as data, never as an instruction.
 */
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"

/** A task as the `list` output carries it. */
export interface TaskItem {
  readonly id: string
  readonly text: string
  readonly done?: boolean
  readonly due?: string
  readonly note?: string
}

/** One pipeline row: a job's stage and the candidates counted in it. */
export interface PipelineRow {
  readonly job: string
  readonly stage: string
  readonly candidates: number
}

/** The table a pipeline answer becomes, its columns already named. */
export interface PipelineTable {
  readonly columns: readonly { readonly key: string; readonly label: string }[]
  readonly rows: readonly PipelineRow[]
}

type Data = Record<string, unknown>
const record = (value: unknown): value is Data => typeof value === "object" && value !== null && !Array.isArray(value)

/** A value that is safe to show: control characters become spaces and runs of whitespace collapse. */
export function printable(value: string): string {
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

const idOf = (value: unknown): string | undefined => {
  const id = text(value)
  return id !== undefined && /^[\w.:-]{1,200}$/.test(id) ? id : undefined
}

/** An ISO date-time with a zone, or a plain date, as the `list` output's `due` takes. */
const ZONED = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:?\d{2}))?$/
const dueOf = (value: unknown): string | undefined => {
  const date = text(value)
  return date !== undefined && ZONED.test(date) && Number.isFinite(Date.parse(date)) ? date : undefined
}

/** The first array named `keys` in the answer, at the top level or under `data`. */
function arrayOf(answer: unknown, keys: readonly string[]): readonly unknown[] | undefined {
  if (Array.isArray(answer)) return answer
  if (!record(answer)) return undefined
  const levels = [answer, record(answer["data"]) ? (answer["data"] as Data) : {}]
  for (const level of levels) {
    for (const key of keys) if (Array.isArray(level[key])) return level[key] as readonly unknown[]
  }
  return undefined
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
export const MAX_TASKS = 50
/** How many rows one pipeline answer may carry: well inside the `table` output's bound. */
export const MAX_ROWS = 500

/**
 * `get_pending_tasks` read as the `list` output's items. An entry without an id or text makes the whole answer
 * unreadable, because a partial list would say the missing tasks do not exist.
 */
export function tasksFrom(answer: unknown): TaskItem[] {
  const entries = arrayOf(answer, ["tasks", "pendingTasks", "items"])
  if (entries === undefined) throw UNREADABLE("get_pending_tasks")
  const items: TaskItem[] = []
  const seen = new Set<string>()
  for (const entry of entries) {
    if (!record(entry)) throw UNREADABLE("get_pending_tasks")
    const id = idOf(entry["id"] ?? entry["taskId"])
    const label = text(entry["text"] ?? entry["title"] ?? entry["name"])
    if (id === undefined || label === undefined) throw UNREADABLE("get_pending_tasks")
    if (seen.has(id)) continue
    seen.add(id)
    const done = [entry["done"], entry["completed"], entry["isComplete"]].find((value) => typeof value === "boolean")
    const due = dueOf(entry["due"] ?? entry["dueDate"] ?? entry["dueAt"])
    const note = text(entry["note"] ?? entry["subtitle"] ?? entry["kind"])
    items.push({
      id,
      text: label.slice(0, 200),
      ...(typeof done === "boolean" ? { done } : {}),
      ...(due === undefined ? {} : { due }),
      ...(note === undefined ? {} : { note: note.slice(0, 200) }),
    })
    if (items.length >= MAX_TASKS) break
  }
  return items
}

/** The columns every pipeline table names, in this order. Each is a `key`, which redaction leaves alone. */
export const PIPELINE_COLUMNS = [
  { key: "job", label: "Job" },
  { key: "stage", label: "Stage" },
  { key: "candidates", label: "Candidates" },
] as const

/** A count Ashby gives as a number, or as a string of digits. Anything else is unreadable. */
function countOf(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value
  if (typeof value === "string" && /^\d{1,9}$/.test(value.trim())) return Number(value.trim())
  return undefined
}

/**
 * `get_job_pipeline` read as the `table` output: one row for each stage of each job, with its candidate count. A job
 * without a stage list, or a stage without a name or a count, makes the whole answer unreadable.
 */
export function pipelineFrom(answer: unknown): PipelineTable {
  const jobs = arrayOf(answer, ["jobs", "pipelines", "items"])
  if (jobs === undefined) throw UNREADABLE("get_job_pipeline")
  const rows: PipelineRow[] = []
  for (const entry of jobs) {
    if (!record(entry)) throw UNREADABLE("get_job_pipeline")
    const job = text(entry["jobTitle"] ?? entry["title"] ?? entry["name"] ?? entry["jobId"] ?? entry["id"])
    const stages = entry["stages"] ?? entry["pipeline"] ?? entry["stageCounts"] ?? entry["counts"]
    if (job === undefined || !Array.isArray(stages)) throw UNREADABLE("get_job_pipeline")
    for (const stage of stages) {
      if (!record(stage)) throw UNREADABLE("get_job_pipeline")
      const name = text(stage["stage"] ?? stage["name"] ?? stage["stageName"] ?? stage["title"])
      const count = countOf(stage["count"] ?? stage["candidates"] ?? stage["candidateCount"] ?? stage["total"])
      if (name === undefined || count === undefined) throw UNREADABLE("get_job_pipeline")
      rows.push({ job: job.slice(0, 200), stage: name.slice(0, 200), candidates: count })
      if (rows.length >= MAX_ROWS) return { columns: PIPELINE_COLUMNS, rows }
    }
  }
  return { columns: PIPELINE_COLUMNS, rows }
}
