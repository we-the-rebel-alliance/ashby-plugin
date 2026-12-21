/**
 * An interview scorecard: the feedback form's fields, read from Ashby, and the values a person submits with a rating and
 * text (`applicationFeedback.submit`).
 *
 * The form is Ashby's, not the plugin's. `feedbackFormDefinition.info` returns sections whose fields each carry a `path`,
 * a `type` (`Score`, `RichText`, `ValueSelect`, ...), a title and whether they are required. A submission is a list of
 * `{ path, value }`, and the value's shape depends on the field's type: a Score is `{ score: 1 to 4, comments? }`, a
 * RichText is `{ type: "text/plain", value }`, and a ValueSelect is the option's `value`.
 *
 * This module reads a form into the fields a person sees, finds the rating field and the text field, checks a submission
 * against them, and builds the body. Every value is untrusted data: a form's title is shown, never followed.
 */
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"

/** A selectable option on a select field. */
export interface SelectableValue {
  readonly label: string
  readonly value: string
}

/** One field of a form, as the plugin shows it. */
export interface FormField {
  /** The path a submission names. */
  readonly path: string
  /** Ashby's own type: `Score`, `RichText`, `ValueSelect`, `MultiValueSelect`, `Boolean`, `Location`, ... */
  readonly type: string
  readonly title: string
  readonly required: boolean
  /** The options a select field offers, when it does. */
  readonly options?: readonly SelectableValue[]
}

/** A feedback form, as the plugin shows it: its id, its title and its fields in form order. */
export interface FeedbackForm {
  readonly id: string
  readonly title: string
  readonly fields: readonly FormField[]
}

/** A form and the two fields a scorecard writes. */
export interface ScorecardForm extends FeedbackForm {
  /** The field a rating is written to: the first `Score`. */
  readonly rating: FormField
  /** The field the text is written to: the first `RichText`, or the rating's own comments when there is none. */
  readonly text: FormField | undefined
}

/** A submission a person confirmed, before the commit resolves a person's id. */
export interface Scorecard {
  readonly applicationId: string
  readonly formDefinitionId: string
  /** The interview event the scorecard belongs to, when the person names one. */
  readonly interviewEventId?: string
  readonly score: number
  readonly text: string
  /** The path of the form's own Score field, which the rating is written to. */
  readonly ratingPath: string
  /** The form's own text field path, when it has one; undefined writes the text as the rating's comments. */
  readonly textPath?: string
}

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)
const text = (value: unknown): string | undefined => (typeof value === "string" && value.trim() !== "" ? value.trim() : undefined)
const bool = (value: unknown): boolean => value === true

/** A select field's options, read as `{ label, value }` pairs. */
function optionsOf(value: unknown): SelectableValue[] | undefined {
  if (!Array.isArray(value)) return undefined
  const options = value.flatMap((entry) => {
    if (!record(entry)) return []
    const optionValue = text(entry["value"])
    if (optionValue === undefined) return []
    return [{ label: text(entry["label"]) ?? optionValue, value: optionValue }]
  })
  return options.length > 0 ? options : undefined
}

/** One field from a form's field entry, or undefined when it names no path. */
function fieldOf(entry: unknown): FormField | undefined {
  if (!record(entry)) return undefined
  const field = record(entry["field"]) ? entry["field"] : entry
  const path = text(field["path"])
  if (path === undefined) return undefined
  const type = text(field["type"]) ?? "String"
  const title = text(field["title"]) ?? text(field["humanReadablePath"]) ?? path
  const options = optionsOf(field["selectableValues"])
  return { path, type, title, required: bool(entry["isRequired"]), ...(options === undefined ? {} : { options }) }
}

/** Every field of a form, in the order Ashby returns the sections, and each section's order. */
function fieldsOf(formDefinition: unknown): FormField[] {
  if (!record(formDefinition)) return []
  const sections = Array.isArray(formDefinition["sections"]) ? formDefinition["sections"] : []
  const fields: FormField[] = []
  for (const section of sections) {
    if (!record(section) || !Array.isArray(section["fields"])) continue
    for (const entry of section["fields"]) {
      const field = fieldOf(entry)
      if (field !== undefined) fields.push(field)
    }
  }
  return fields
}

/**
 * A `feedbackFormDefinition.info` answer, read as the form. An answer without an id, a title or a single field is
 * `UNAVAILABLE`: a form the plugin cannot read is never guessed at, because a submission against the wrong field would
 * credit the wrong thing.
 */
export function formFrom(data: unknown): FeedbackForm {
  if (!record(data)) throw unreadable()
  const id = text(data["id"])
  const title = text(data["title"]) ?? "Feedback form"
  const fields = fieldsOf(data["formDefinition"])
  if (id === undefined || fields.length === 0) throw unreadable()
  return { id, title, fields }
}

function unreadable(): RegisterError {
  return new RegisterError(
    refusal(
      "UNAVAILABLE",
      "Ashby answered a feedback form this plugin does not read",
      "Call feedback_form again; if it keeps failing, read the form in Ashby's web app.",
    ),
  )
}

/** The form with the fields a scorecard writes: the first Score for the rating, the first RichText for the text. */
export function scorecardForm(form: FeedbackForm): ScorecardForm {
  const rating = form.fields.find((field) => field.type === "Score")
  if (rating === undefined) {
    throw new RegisterError(
      refusal(
        "UNAVAILABLE",
        `the feedback form ${form.title} has no Score field, so there is no rating to submit`,
        "Read the form in Ashby's web app; a scorecard needs a Score field, and this plugin does not choose fields for Ashby.",
      ),
    )
  }
  const textField = form.fields.find((field) => field.type === "RichText")
  return { ...form, rating, text: textField }
}

/** Ashby's Score scale: an integer from 1 to 4, inclusive. */
export const SCORE_MIN = 1
export const SCORE_MAX = 4

/** The most characters a scorecard's text may take; Ashby's form field does not name one, so the plugin bounds it. */
export const TEXT_MAX = 20_000

/** A value that is not a UUID, which every Ashby id is (`applicationId`, `formDefinitionId`, `interviewEventId`). */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** True when `value` is an Ashby id. */
export function isId(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value)
}

/**
 * A rating as Ashby's Score field takes it: a whole number from 1 to 4, inclusive. Anything else, including a value
 * that is integral in value but not in type, is refused rather than rounded.
 */
export function isScore(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= SCORE_MIN && value <= SCORE_MAX
}

/**
 * A plan's input, checked before any read: the application, the form, an optional interview event, a whole rating and the
 * text. A missing or out-of-range rating is `INPUT_INVALID`, not a repair.
 */
export function scorecardRequest(input: Readonly<Record<string, unknown>>): {
  readonly applicationId: string
  readonly formDefinitionId: string
  readonly interviewEventId?: string
  readonly score: number
  readonly text: string
} {
  const applicationId = input["applicationId"]
  if (!isId(applicationId)) throw invalid("applicationId", "Pass the application's id, as an Ashby record gives it.")
  const formDefinitionId = input["formDefinitionId"]
  if (!isId(formDefinitionId)) throw invalid("formDefinitionId", "Pass the feedback form's id, as feedback_form answers it.")
  const interviewEventId = input["interviewEventId"]
  if (interviewEventId !== undefined && !isId(interviewEventId)) {
    throw invalid("interviewEventId", "Pass the interview event's id, or leave it out for a scorecard that is not tied to one interview.")
  }
  const score = input["score"]
  if (!isScore(score)) {
    throw invalid("score", `Pass a whole rating from ${SCORE_MIN} to ${SCORE_MAX}.`)
  }
  const body = input["text"]
  if (typeof body !== "string" || body.trim() === "") throw invalid("text", "Pass the scorecard's text.")
  if (body.length > TEXT_MAX) throw invalid("text", `Keep the scorecard's text to ${TEXT_MAX} characters or fewer.`)
  return {
    applicationId,
    formDefinitionId,
    ...(interviewEventId === undefined ? {} : { interviewEventId }),
    score,
    text: body,
  }
}

function invalid(field: string, next: string): RegisterError {
  return new RegisterError(refusal("INPUT_INVALID", `the scorecard's ${field} is not usable`, next))
}

/**
 * The submission body for `applicationFeedback.submit`, with the person's id in `userId` and the text in the form's own
 * text field or, when it has none, as the rating's comments.
 */
export function submissionBody(scorecard: Scorecard, userId: string): Record<string, unknown> {
  const fieldSubmissions: Record<string, unknown>[] = []
  const comments =
    scorecard.textPath === undefined ? { score: scorecard.score, comments: { type: "text/plain", value: scorecard.text } } : { score: scorecard.score }
  fieldSubmissions.push({ path: scorecard.ratingPath, value: comments })
  if (scorecard.textPath !== undefined) fieldSubmissions.push({ path: scorecard.textPath, value: { type: "text/plain", value: scorecard.text } })
  return {
    applicationId: scorecard.applicationId,
    formDefinitionId: scorecard.formDefinitionId,
    feedbackForm: { fieldSubmissions },
    userId,
    ...(scorecard.interviewEventId === undefined ? {} : { interviewEventId: scorecard.interviewEventId }),
  }
}

/** The submitted instance a `applicationFeedback.submit` answer holds, or undefined when it names none. */
export function submittedInstance(data: unknown): { readonly id: string; readonly creditedTo?: string } | undefined {
  if (!record(data)) return undefined
  const instance = record(data["submittedFormInstance"]) ? data["submittedFormInstance"] : undefined
  const id = instance === undefined ? undefined : text(instance["id"])
  if (id === undefined) return undefined
  const credited = record(data["creditedToUser"]) ? text(data["creditedToUser"]["id"]) : undefined
  return { id, ...(credited === undefined ? {} : { creditedTo: credited }) }
}

/** The person's Ashby id from a `user.search` answer, or undefined when Ashby matched none or several. */
export function userIdFrom(data: unknown): string | undefined {
  const results = Array.isArray(data) ? data : record(data) && Array.isArray(data["results"]) ? data["results"] : undefined
  if (results === undefined || results.length !== 1) return undefined
  const entry = results[0]
  if (!record(entry)) return undefined
  const id = text(entry["id"])
  return id !== undefined && UUID.test(id) ? id : undefined
}
