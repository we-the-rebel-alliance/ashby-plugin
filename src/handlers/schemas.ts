/**
 * The JSON Schema of `plan_scorecard`'s input, its own file because the manifest, the handler and a test all read the
 * same one: an application, a feedback form, an optional interview event, a whole rating and the text.
 *
 * The rating's bounds and the text's length come from `provider/scorecard.ts`, the module that checks them again before
 * a call, so the schema and the check cannot disagree.
 */
import { SCORE_MAX, SCORE_MIN, TEXT_MAX } from "../provider/scorecard.ts"

export const PLAN_SCORECARD_INPUT = {
  type: "object",
  properties: {
    applicationId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description: "The application the scorecard is for, as an Ashby record gives it.",
    },
    formDefinitionId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description: "The feedback form to submit, as feedback_form answers it or the interview names it.",
    },
    interviewEventId: {
      type: "string",
      minLength: 36,
      maxLength: 36,
      description:
        "The interview event the scorecard belongs to, when the person names one. With it and the person's id, Ashby updates that interviewer's scorecard rather than adding a second.",
    },
    score: {
      type: "integer",
      minimum: SCORE_MIN,
      maximum: SCORE_MAX,
      description: "The rating, 1 to 4, written to the form's Score field.",
    },
    text: {
      type: "string",
      minLength: 1,
      maxLength: TEXT_MAX,
      description: "The scorecard's text, written to the form's first RichText field or, when it has none, as the rating's comments.",
    },
  },
  required: ["applicationId", "formDefinitionId", "score", "text"],
  additionalProperties: false,
} as const
