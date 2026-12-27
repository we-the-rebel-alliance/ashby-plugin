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
import { keyDigest } from "../credential.ts"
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
const NO_OWNER = "none"
const isOwnerDigest = (value: string): boolean => value === NO_OWNER || /^[0-9a-f]{64}$/.test(value)

/**
 * Full SHA-256 hex digest of the alias's current MCP sign-in owner id, or `"none"` when no MCP credential is
 * attached (API-key-only setup). Other provider errors propagate so a transient failure is never masked as `"none"`.
 */
async function currentOwnerDigest(parts: ScorecardParts, account: string): Promise<string> {
  try {
    const owner = await parts.provider.owner(account)
    return keyDigest(owner.id)
  } catch (error) {
    if (error instanceof RegisterError && error.refusal.code === "NEEDS_SIGN_IN") return NO_OWNER
    throw error
  }
}

/** The values the preview showed, read back from the plan the register stored. */
function planned(
  value: unknown,
  expectedAccount: string,
): {
  readonly scorecard: Scorecard
  readonly attributedTo: string
  readonly personId: string
  readonly apiKeyDigest: string
  readonly ownerDigest: string
} {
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
  const personId = text(privateFields["personId"])
  const apiKeyDigest = text(privateFields["apiKeyDigest"])
  const ownerDigest = text(privateFields["ownerDigest"])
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
    personId === undefined ||
    personId.length !== 36 ||
    apiKeyDigest === undefined ||
    !/^[0-9a-f]{64}$/.test(apiKeyDigest) ||
    ownerDigest === undefined ||
    !isOwnerDigest(ownerDigest) ||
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
    personId,
    apiKeyDigest,
    ownerDigest,
  }
}

/** `plan_scorecard`: read the form, resolve the person, and answer exactly what the commit would send. */
export function createPlanScorecardHandler(parts: ScorecardParts): MethodHandler {
  return {
    description:
      "Preview an interview scorecard without writing: read form via Ashby's API and resolve the person from host-asserted principal email, then userEmail, then OpenCode sign-in. Inputs: account, applicationId, formDefinitionId, score 1-4, text, optional interviewEventId. Returns submit_scorecard's planId.",
    input: PLAN_SCORECARD_INPUT,
    output: SCORECARD_OUTPUT,
    async run(input, call) {
      const request = scorecardRequest(input)
      const secret = call.credential?.secret ?? parts.workspace.key(call.account).secret
      const apiKeyDigest = keyDigest(secret)
      const ownerDigest = await currentOwnerDigest(parts, call.account)
      const read = await readForm(parts, call.account, call.signal, request.formDefinitionId, secret)
      const person = await parts.workspace.person(call.account, call.signal, call.principal?.onBehalfOf?.id, secret)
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
        // The field paths a submission needs and the identity bindings verified at commit time are private bookkeeping.
        private: {
          ratingPath: read.rating.path,
          ...(read.text === undefined ? {} : { textPath: read.text.path }),
          personId: person.id,
          apiKeyDigest,
          ownerDigest,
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
      "Commit the scorecard plan_scorecard previewed through Ashby's public API: submit the rating and text as the named person, with userId and X-On-Behalf-Of. Input: planId only. Refuses a plan for another account or person; a declined ask writes nothing.",
    input: COMMIT_INPUT,
    output: SCORECARD_OUTPUT,
    async run(_input, call) {
      const { scorecard, attributedTo, personId, apiKeyDigest, ownerDigest } = planned(call.plan, call.account)
      const secret = call.credential?.secret ?? parts.workspace.key(call.account).secret
      if (keyDigest(secret) !== apiKeyDigest) {
        throw new RegisterError(
          refusal(
            "ACCOUNT_MISMATCH",
            "the scorecard's workspace API key changed since it was previewed",
            "Plan the scorecard again with the current workspace API key, then commit the new planId.",
          ),
        )
      }
      if ((await currentOwnerDigest(parts, call.account)) !== ownerDigest) {
        throw new RegisterError(
          refusal(
            "ACCOUNT_MISMATCH",
            "the scorecard's signed-in owner changed since it was previewed",
            "Call probe to confirm who is signed in, then plan the scorecard again.",
          ),
        )
      }
      const person = await parts.workspace.person(call.account, call.signal, call.principal?.onBehalfOf?.id, secret)
      if (person.email !== attributedTo || person.id !== personId) {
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
        parts.workspace.call(call.account, call.signal, person.id, secret),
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
