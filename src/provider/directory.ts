/**
 * The readers for the public API's directory snapshots: candidates, jobs and feedback forms.
 *
 * The API list endpoints answer `results` arrays inside the client's page envelope. Each reader keeps only the named
 * columns or list items the contract's output shapes define, cuts every text to a safe display length, and refuses an
 * answer it cannot read as a whole rather than dropping a record. Every value Ashby sends is untrusted data.
 */
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)

/** A string safe to show: control characters become spaces, whitespace collapses, and the result is cut. */
export function printable(value: string): string {
  return [...value]
    .map((char) => (char.charCodeAt(0) < 0x20 || char.charCodeAt(0) === 0x7f ? " " : char))
    .join("")
    .replace(/\s+/g, " ")
    .trim()
}

const text = (value: unknown, max = 4096): string | undefined => {
  if (typeof value === "string") {
    const found = printable(value)
    return found === "" ? undefined : found.slice(0, max)
  }
  if (typeof value === "number" && Number.isFinite(value)) return String(value).slice(0, max)
  return undefined
}

export const MAX_ID = 128
const MAX_ROWS = 500
const MAX_FORMS = 50
const CELL = 200

const idOf = (value: unknown, method: string): string | undefined => {
  const id = text(value, MAX_ID + 1)
  if (id === undefined) return undefined
  if (id.length > MAX_ID) throw UNREADABLE(method)
  return /^[\w.:@-]{1,128}$/.test(id) ? id : undefined
}

function UNREADABLE(method: string): RegisterError {
  return new RegisterError(
    refusal(
      "UNAVAILABLE",
      `Ashby's ${method} answered in a form this plugin does not read`,
      "Call status, then read again; if it keeps failing, update the plugin if a newer release is out.",
    ),
  )
}

/** One table's columns and rows. */
export interface DirectoryTable {
  readonly columns: readonly { readonly key: string; readonly label: string }[]
  readonly rows: readonly Record<string, string | number | boolean | null>[]
}

/** One list's items, as the contract's `list` output carries them. */
export interface DirectoryList {
  readonly items: readonly { readonly id: string; readonly text: string; readonly note?: string }[]
  readonly editable: false
}

function rowsOf(results: unknown, method: string, max: number): readonly Record<string, unknown>[] {
  if (!Array.isArray(results)) throw UNREADABLE(method)
  if (results.length > max) {
    throw new RegisterError(
      refusal("TOO_LARGE", `Ashby's ${method} answered more than ${max} rows`, "Read a narrower list in Ashby's web app; this snapshot does not truncate."),
    )
  }
  return results.map((entry) => {
    if (!record(entry)) throw UNREADABLE(method)
    return entry
  })
}

const CANDIDATE_COLUMNS = [
  { key: "id", label: "Candidate ID" },
  { key: "name", label: "Candidate" },
  { key: "email", label: "Email" },
  { key: "company", label: "Company" },
  { key: "position", label: "Position" },
  { key: "created", label: "Created" },
] as const

/** `candidate.list` results read as the contract's `table` output. */
export function candidatesFrom(results: unknown): DirectoryTable {
  const rows = rowsOf(results, "candidate.list", MAX_ROWS).map((entry) => {
    const id = idOf(entry["id"], "candidate.list")
    const name = text(entry["name"], CELL)
    if (id === undefined || name === undefined) throw UNREADABLE("candidate.list")
    const emailRecord = record(entry["primaryEmailAddress"]) ? entry["primaryEmailAddress"] : undefined
    const email = text(emailRecord?.["value"], CELL) ?? null
    const company = text(entry["company"], CELL) ?? null
    const position = text(entry["position"], CELL) ?? null
    const created = text(entry["createdAt"], CELL) ?? null
    return { id, name, email, company, position, created }
  })
  return { columns: CANDIDATE_COLUMNS, rows }
}

const JOB_COLUMNS = [
  { key: "id", label: "Job ID" },
  { key: "title", label: "Job" },
  { key: "status", label: "Status" },
  { key: "employmentType", label: "Employment type" },
  { key: "confidential", label: "Confidential" },
  { key: "created", label: "Created" },
  { key: "updated", label: "Updated" },
] as const

/** `job.list` results read as the contract's `table` output. */
export function jobsFrom(results: unknown): DirectoryTable {
  const rows = rowsOf(results, "job.list", MAX_ROWS).map((entry) => {
    const id = idOf(entry["id"], "job.list")
    const title = text(entry["title"], CELL)
    const status = text(entry["status"], CELL)
    if (id === undefined || title === undefined || status === undefined) throw UNREADABLE("job.list")
    const employmentType = text(entry["employmentType"], CELL) ?? null
    const confidential = typeof entry["confidential"] === "boolean" ? entry["confidential"] : null
    const created = text(entry["createdAt"], CELL) ?? null
    const updated = text(entry["updatedAt"], CELL) ?? null
    return { id, title, status, employmentType, confidential, created, updated }
  })
  return { columns: JOB_COLUMNS, rows }
}

/**
 * `feedbackFormDefinition.list` results read as the contract's `list` output. Each item's note says whether the form
 * is the default, archived, or shared rather than specific to one interview.
 */
export function feedbackFormsFrom(results: unknown): DirectoryList {
  const rows = rowsOf(results, "feedbackFormDefinition.list", MAX_FORMS)
  const seen = new Set<string>()
  const items: { id: string; text: string; note?: string }[] = []
  for (const entry of rows) {
    const id = idOf(entry["id"], "feedbackFormDefinition.list")
    const title = text(entry["title"], CELL)
    if (id === undefined || title === undefined) throw UNREADABLE("feedbackFormDefinition.list")
    if (seen.has(id)) continue
    seen.add(id)
    const notes: string[] = []
    if (entry["isDefaultForm"] === true) notes.push("default")
    if (entry["isArchived"] === true) notes.push("archived")
    if (entry["interviewId"] === null) notes.push("shared")
    else if (typeof entry["interviewId"] === "string" && entry["interviewId"].trim() !== "") notes.push("interview-specific")
    items.push({ id, text: title, ...(notes.length === 0 ? {} : { note: notes.join(", ").slice(0, CELL) }) })
  }
  return { items, editable: false }
}
