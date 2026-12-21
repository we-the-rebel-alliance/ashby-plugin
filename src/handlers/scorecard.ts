/**
 * `plan_scorecard` and `submit_scorecard`: an interview scorecard, previewed and then committed (contract §8).
 *
 * The preview reads the form and resolves the person, writes nothing, and answers what it would send: the application,
 * the form, the interview event when one is named, the rating and the text, and a sentence naming the person it is
 * attributed to. The commit takes only the planId the register minted, resolves the person again, and submits with
 * `applicationFeedback.submit`, carrying `userId` and `X-On-Behalf-Of` so Ashby credits the person and never the
 * workspace.
 *
 * The answer both methods give is the `ashby.scorecard` action's own output, so a preview and its commit describe the
 * same thing: `submittedFormInstanceId` is present on the commit and left out of a preview, which has submitted
 * nothing. The two field paths a submission needs (`ratingPath`, `textPath`) are the plugin's own bookkeeping, so the
 * preview carries them under `private`, beside the plan's public fields, and the commit reads them from there.
 *
 * The commit's own plan carries the values the preview showed; a plan that names a different form, rating or text is not
 * this commit's plan. The person is resolved at commit time, not taken from the plan, so a plan made by one person
 * cannot be committed as another. Every `changes` line is at most 500 characters, which is what the contract's own plan
 * answer takes.
 */
import { COMMIT_INPUT, type MethodHandler, RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import { isScore, type Scorecard, scorecardRequest, submissionBody, submittedInstance, TEXT_MAX } from "../provider/scorecard.ts"
import { changeLine } from "./actions.ts"
import { readForm, type ScorecardParts } from "./feedback-form.ts"
import { PLAN_SCORECARD_INPUT } from "./schemas.ts"

/** The answer both the preview and the commit give, and the `ashby.scorecard` action's own output. */
export const SCORECARD_OUTPUT = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    applicationId: { type: "string", minLength: 1 },
    formDefinitionId: { type: "string", minLength: 1 },
    interviewEventId: { type: "string", minLength: 1 },
    submittedFormInstanceId: { type: "string", minLength: 1 },
    score: { type: "integer", minimum: 1, maximum: 4 },
    text: { type: "string", minLength: 1 },
    attributedTo: { type: "string", minLength: 1 },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "applicationId", "formDefinitionId", "score", "attributedTo", "trust"],
  additionalProperties: false,
} as const

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)
const text = (value: unknown): string | undefined => (typeof value === "string" && value.trim() !== "" ? value.trim() : undefined)

/** The values the preview showed, read back from the plan the register stored. */
function planned(value: unknown, expectedAccount: string): { readonly scorecard: Scorecard; readonly attributedTo: string } {
  const plan = record(value) ? value : {}
  const output = record(plan["output"]) ? plan["output"] : {}
  const privateFields = record(plan["private"]) ? plan["private"] : {}
  const account = text(output["account"])
  // The plan's account must be this commit's own: an absent account is as wrong as another alias's.
  if (account !== expectedAccount) {
    throw new RegisterError(
      refusal("PLAN_INVALID", "the stored scorecard plan belongs to another account", "Plan the scorecard again for this account, then commit the new planId."),
    )
  }
  const applicationId = text(output["applicationId"])
  const formDefinitionId = text(output["formDefinitionId"])
  const ratingPath = text(privateFields["ratingPath"])
  const interviewEventId = text(output["interviewEventId"])
  const score = output["score"]
  const body = output["text"]
  const attributedTo = text(output["attributedTo"])
  // The score is checked again as the integer the form's Score field takes: a plan whose score drifted is refused.
  if (
    plan["method"] !== "submit_scorecard" ||
    applicationId === undefined ||
    applicationId.length !== 36 ||
    formDefinitionId === undefined ||
    formDefinitionId.length !== 36 ||
    (interviewEventId !== undefined && interviewEventId.length !== 36) ||
    ratingPath === undefined ||
    attributedTo === undefined ||
    !isScore(score) ||
    typeof body !== "string" ||
    body.trim() === "" ||
    body.length > TEXT_MAX
  ) {
    throw new RegisterError(
      refusal("PLAN_INVALID", "the stored plan is not the scorecard plan_scorecard answered", "Plan the scorecard again, then commit the new planId."),
    )
  }
  const textPath = text(privateFields["textPath"])
  return {
    scorecard: {
      applicationId,
      formDefinitionId,
      ratingPath,
      score,
      text: body,
      ...(textPath === undefined ? {} : { textPath }),
      ...(interviewEventId === undefined ? {} : { interviewEventId }),
    },
    attributedTo,
  }
}

/** `plan_scorecard`: read the form, resolve the person, and answer exactly what the commit would send. */
export function createPlanScorecardHandler(parts: ScorecardParts): MethodHandler {
  return {
    description:
      "Preview submitting an interview scorecard, changing nothing: read the feedback form through Ashby's public API, resolve the Ashby user OpenCode's sign-in belongs to, and answer the rating, the text and the person they are attributed to. " +
      "It answers the planId submit_scorecard commits. It reads the form and the person, and writes nothing.",
    input: PLAN_SCORECARD_INPUT,
    output: SCORECARD_OUTPUT,
    async run(input, call) {
      const request = scorecardRequest(input)
      const read = await readForm(parts, call.account, call.signal, request.formDefinitionId, call.credential?.secret)
      const person = await parts.workspace.person(call.account, call.signal, call.principal?.onBehalfOf?.id, call.credential?.secret)
      return {
        method: "submit_scorecard",
        output: {
          account: call.account,
          applicationId: request.applicationId,
          formDefinitionId: read.id,
          ...(request.interviewEventId === undefined ? {} : { interviewEventId: request.interviewEventId }),
          score: request.score,
          text: request.text,
          attributedTo: person.email,
          trust: "untrusted" as const,
        },
        // The field paths a submission needs are the plugin's own bookkeeping, not part of the answer a person reads.
        private: {
          ratingPath: read.rating.path,
          ...(read.text === undefined ? {} : { textPath: read.text.path }),
        },
        changes: [
          changeLine(
            `Submit ${request.score} of ${read.rating.title} and the scorecard's text on the form ${read.title} for application ${request.applicationId}, credited to ${person.email}.`,
          ),
        ],
        cost: "Submitting a scorecard is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `submit_scorecard`: submit the scorecard exactly as the preview showed, as the person. */
export function createSubmitScorecardHandler(parts: ScorecardParts): MethodHandler {
  return {
    description:
      "Commit a plan_scorecard: submit the scorecard it previewed with applicationFeedback.submit, carrying the signed-in person's Ashby user id in userId and X-On-Behalf-Of, so Ashby credits that person and never the workspace. " +
      "It takes only the planId plan_scorecard answered.",
    input: COMMIT_INPUT,
    output: SCORECARD_OUTPUT,
    async run(_input, call) {
      const { scorecard, attributedTo } = planned(call.plan, call.account)
      const person = await parts.workspace.person(call.account, call.signal, call.principal?.onBehalfOf?.id, call.credential?.secret)
      if (person.email !== attributedTo) {
        throw new RegisterError(
          refusal(
            "PLAN_INVALID",
            "the scorecard's plan was made by another person",
            "Plan the scorecard again, so it is committed as the person who previewed it.",
          ),
        )
      }
      const answer = await parts.workspace.api.call(
        "applicationFeedback.submit",
        submissionBody(scorecard, person.id),
        parts.workspace.call(call.account, call.signal, person.id, call.credential?.secret),
      )
      const instance = submittedInstance(answer)
      if (instance === undefined) {
        throw new RegisterError(
          refusal(
            "UNAVAILABLE",
            "Ashby accepted the submission and answered no form instance",
            "Call feedback_form, then read the scorecard in Ashby's web app.",
          ),
        )
      }
      await call.bus.emit("changed", { capability: "ashby.interviews", account: call.account, reason: "write" })
      return {
        account: call.account,
        applicationId: scorecard.applicationId,
        formDefinitionId: scorecard.formDefinitionId,
        submittedFormInstanceId: instance.id,
        score: scorecard.score,
        attributedTo: person.email,
        trust: "untrusted" as const,
      }
    },
  }
}
