/**
 * `feedback_form`: one interview's feedback form, read from Ashby's public API with the alias's workspace key.
 *
 * The form is what a scorecard is written against, so this read answers the fields with their paths, types, titles and
 * selectable values. Nothing is written, and nothing Ashby returns is followed as an instruction: a form's title is
 * shown, never obeyed.
 */
import { type MethodHandler, RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import type { ApiClient } from "../provider/api.ts"
import type { Provider } from "../provider/index.ts"
import { formFrom, type ScorecardForm, scorecardForm } from "../provider/scorecard.ts"
import type { Workspace } from "../workspace.ts"

/** The handler's own input: the form's Ashby id. */
const FEEDBACK_FORM_INPUT = {
  type: "object",
  properties: {
    feedbackFormDefinitionId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description: "The feedback form's id, as an interview or Ashby's web app gives it.",
    },
  },
  required: ["feedbackFormDefinitionId"],
  additionalProperties: false,
} as const

const SELECTABLE = {
  type: "object",
  properties: { label: { type: "string", minLength: 1 }, value: { type: "string", minLength: 1 } },
  required: ["label", "value"],
  additionalProperties: false,
} as const

const FIELD = {
  type: "object",
  properties: {
    path: { type: "string", minLength: 1 },
    type: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    required: { type: "boolean" },
    options: { type: "array", minItems: 1, items: SELECTABLE },
  },
  required: ["path", "type", "title", "required"],
  additionalProperties: false,
} as const

/** The form's answer: its id and title, every field in form order, and the two fields a scorecard writes. */
const FEEDBACK_FORM_OUTPUT = {
  type: "object",
  properties: {
    account: { type: "string" },
    id: { type: "string", minLength: 1 },
    title: { type: "string", minLength: 1 },
    fields: { type: "array", minItems: 1, items: FIELD },
    ratingPath: { type: "string", minLength: 1 },
    textPath: { type: "string", minLength: 1 },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "id", "title", "fields", "ratingPath", "trust"],
  additionalProperties: false,
} as const

/** The handler's dependencies: the API client, the alias's workspace and the provider. */
export interface ScorecardParts {
  readonly api: ApiClient
  readonly workspace: Workspace
  readonly provider: Provider
}

/**
 * One form, read through the alias's workspace: the key is checked first, then Ashby is asked, and the answer is read as
 * a form with a Score field. A missing key is `NEEDS_SIGN_IN` before any request leaves the machine.
 */
export async function readForm(
  parts: ScorecardParts,
  account: string,
  signal: AbortSignal,
  feedbackFormDefinitionId: string,
  resolvedSecret?: string,
): Promise<ScorecardForm> {
  const answer = await parts.api.call(
    "feedbackFormDefinition.info",
    { feedbackFormDefinitionId },
    parts.workspace.call(account, signal, undefined, resolvedSecret),
  )
  return scorecardForm(formFrom(answer))
}

export function createFeedbackFormHandler(parts: ScorecardParts): MethodHandler {
  return {
    description:
      "Read one Ashby interview feedback form through Ashby's public API with the alias workspace key: title, fields (path, type, title, required, options), ratingPath and textPath. Inputs: account, feedbackFormDefinitionId. Reads only; use plan_scorecard before submitting.",
    input: FEEDBACK_FORM_INPUT,
    output: FEEDBACK_FORM_OUTPUT,
    async run(input, call) {
      const id = input["feedbackFormDefinitionId"]
      if (typeof id !== "string" || id.trim() === "") {
        throw new RegisterError(refusal("INPUT_INVALID", "feedback_form names no form", "Pass feedbackFormDefinitionId, the form's Ashby id."))
      }
      const form = await readForm(parts, call.account, call.signal, id.trim(), call.credential?.secret)
      return {
        account: call.account,
        id: form.id,
        title: form.title,
        fields: form.fields.map((field) => ({
          path: field.path,
          type: field.type,
          title: field.title,
          required: field.required,
          ...(field.options === undefined ? {} : { options: field.options.map((option) => ({ label: option.label, value: option.value })) }),
        })),
        ratingPath: form.rating.path,
        ...(form.text === undefined ? {} : { textPath: form.text.path }),
        trust: "untrusted" as const,
      }
    },
  }
}
