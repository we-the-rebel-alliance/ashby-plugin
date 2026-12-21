/**
 * The five typed Ashby writes, each previewed and then committed (contract §8).
 *
 * Every pair has the same shape. The preview validates the input, writes nothing and calls neither Ashby nor its MCP
 * server; it answers the exact values the commit would send, the account, who it reaches and what changes, and the
 * `planId` the commit takes. The commit reads the stored plan, refuses a plan whose account or values are not the ones
 * this plugin produced, runs the one Ashby MCP tool the pair declares, and emits `changed` for the source its action
 * applies to, or for the tasks source when nothing else was read.
 *
 * Ashby's recorded live schema bounds `reason` at 500 characters and its ids are its own; every value the preview shows
 * is therefore cut or checked before it reaches a plan, and every `changes` line is at most 500 characters, which is
 * what the contract's own plan answer takes. The commit repeats the same checks on the plan's own values, so a plan the
 * register accepted can never make a tool call that its own schema refuses.
 *
 * The commit's account is the plan's own, resolved by the register from the plan it stored, so a plan made for one
 * alias can never be committed under another. `revoke` is the one local action: it clears the alias's cached person and
 * marks its connection as needing a sign-in again, and it reaches no Ashby record.
 */
import { COMMIT_INPUT, type MethodCall, type MethodHandler, RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import type { Provider } from "../provider/index.ts"
import type { Workspace } from "../workspace.ts"

/** The task, pipeline and interview capabilities a write may nudge. */
const INTERVIEWS = "ashby.interviews"
const PIPELINE = "ashby.pipeline"

/** The longest one `changes` line may be: the contract's own plan answer bound. */
export const CHANGE_MAX = 500

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)
const text = (value: unknown): string | undefined => (typeof value === "string" && value.trim() !== "" ? value.trim() : undefined)

/**
 * A `changes` line, cut to the contract's bound. A cut line ends in `...`, so a reader sees that a value was shortened
 * rather than mistaking the cut for the whole value.
 */
export function changeLine(value: string): string {
  const oneLine = value.replace(/\s+/g, " ").trim()
  if (oneLine.length <= CHANGE_MAX) return oneLine
  return `${oneLine.slice(0, CHANGE_MAX - 3).replace(/[ ,;:]+$/, "")}...`
}

/** Every `changes` line, each cut to the contract's bound. */
const changesOf = (...lines: readonly string[]): string[] => lines.filter((line) => line.trim() !== "").map(changeLine)

/** The most characters an Ashby id or a reason may take, as the plugin bounds what its own plan carries. */
const ID_MAX = 200
const NOTE_MAX = 20_000
const CHANGE_VALUE_MAX = 120

/** The longest an id may be before it is refused: a plan never carries a value Ashby's own tool would reject. */
function idOf(value: unknown, field: string): string {
  const found = text(value)
  if (found === undefined) {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is empty`, `Pass ${field}, as the action's schema describes.`))
  }
  if (found.length > ID_MAX) {
    throw new RegisterError(
      refusal(
        "INPUT_INVALID",
        `the ${field} is ${found.length} characters, over ${ID_MAX}`,
        `Pass the ${field} Ashby gives, which is at most ${ID_MAX} characters.`,
      ),
    )
  }
  return found
}

/**
 * A required text input, trimmed. A value that holds only whitespace is refused rather than sent as nothing, because
 * the call the person confirmed is not the call it would make.
 */
function requiredText(value: unknown, field: string, max: number): string {
  if (typeof value !== "string") {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is not text`, `Pass ${field} as text.`))
  }
  const found = value.trim()
  if (found === "") {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is empty`, `Pass ${field}, as the action's schema describes.`))
  }
  if (found.length > max) {
    throw new RegisterError(refusal("INPUT_INVALID", `the ${field} is ${found.length} characters, over ${max}`, `Keep ${field} to ${max} characters or fewer.`))
  }
  return found
}

/**
 * An optional string input: absent is `undefined`, but a value that is present and holds only whitespace is refused
 * rather than dropped, because dropping it would silently make a different call from the one the person confirmed.
 */
function optionalText(input: Readonly<Record<string, unknown>>, field: string, max: number): string | undefined {
  if (input[field] === undefined) return undefined
  return requiredText(input[field], field, max)
}

/** Refuse a plan this plugin did not make, or one whose account is not the commit's. */
function storedPlan(call: MethodCall, method: string): Record<string, unknown> {
  const plan = record(call.plan) ? call.plan : {}
  const output = record(plan["output"]) ? plan["output"] : {}
  if (plan["method"] !== method || text(output["account"]) !== call.account) {
    throw new RegisterError(
      refusal("PLAN_INVALID", `the stored plan is not the ${method} plan its preview answered`, "Plan the change again, then commit the new planId."),
    )
  }
  return output
}

/** One tool answer, read for the id it reports, when the answer names one. */
function idIn(answer: unknown, keys: readonly string[]): string | undefined {
  if (!record(answer)) return undefined
  const levels = [answer, record(answer["data"]) ? (answer["data"] as Record<string, unknown>) : {}]
  for (const level of levels) {
    for (const key of keys) {
      const found = text(level[key])
      if (found !== undefined) return found
    }
  }
  return undefined
}

/** What a write handler needs: the provider and the alias's workspace, whose cached person a revoke clears. */
export interface ActionParts {
  readonly provider: Provider
  readonly workspace: Workspace
  /** The hook that marks one alias's connection as needing a sign-in again. */
  readonly revokeAccount?: ((alias: string, signal: AbortSignal) => Promise<void>) | undefined
}

export const COMMIT_NOTE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    candidateId: { type: "string", minLength: 1 },
    note: { type: "string", minLength: 1 },
    replyToNoteId: { type: "string", minLength: 1 },
    added: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "candidateId", "note", "added", "trust"],
  additionalProperties: false,
} as const

export const COMMIT_STAGE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    applicationId: { type: "string", minLength: 1 },
    stageId: { type: "string", minLength: 1 },
    archiveReasonId: { type: "string", minLength: 1 },
    moved: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "applicationId", "stageId", "moved", "trust"],
  additionalProperties: false,
} as const

export const COMMIT_CREATE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    candidateId: { type: "string", minLength: 1 },
    name: { type: "string", minLength: 1 },
    email: { type: "string", minLength: 3 },
    phone: { type: "string", minLength: 1 },
    created: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "name", "created", "trust"],
  additionalProperties: false,
} as const

export const COMMIT_CONSIDER = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    candidateId: { type: "string", minLength: 1 },
    jobId: { type: "string", minLength: 1 },
    applied: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "candidateId", "jobId", "applied", "trust"],
  additionalProperties: false,
} as const

export const COMMIT_REVOKE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    revoked: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "revoked", "trust"],
  additionalProperties: false,
} as const

const EMPTY_INPUT = { type: "object", properties: {}, additionalProperties: false } as const

/**
 * Every commit's answer schema, by commit method: the one statement an action's declared `output` repeats, so the
 * declaration and the handler can never disagree about what a commit answers.
 */
export const COMMIT_OUTPUTS = {
  commit_note: COMMIT_NOTE,
  commit_stage_change: COMMIT_STAGE,
  commit_candidate_create: COMMIT_CREATE,
  commit_candidate_consider: COMMIT_CONSIDER,
  revoke: COMMIT_REVOKE,
} as const

// ---------------------------------------------------------------------------------------------------------------
// A note on a candidate
// ---------------------------------------------------------------------------------------------------------------

const NOTE_INPUT = {
  type: "object",
  properties: {
    candidateId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Candidate",
      description: "The candidate the note belongs to, as an Ashby record gives the id.",
    },
    note: { type: "string", minLength: 1, maxLength: NOTE_MAX, title: "Note", description: "The note text, exactly as it will be shown on the profile." },
    replyToNoteId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Note to reply to",
      description: "The id of an existing note this one replies to, or nothing for a new note.",
    },
  },
  required: ["candidateId", "note"],
  additionalProperties: false,
} as const

const NOTE_REASON = "Add a note to a candidate profile for the signed-in user."

/** `plan_note`: preview a note on one candidate. */
export function createPlanNoteHandler(): MethodHandler {
  return {
    description:
      "Preview adding a note to one candidate profile through Ashby: the candidate, the note text and whether it replies to an existing note, with nothing saved. " +
      "It answers the planId commit_note commits.",
    input: NOTE_INPUT,
    output: COMMIT_NOTE,
    async run(input, call) {
      const candidateId = idOf(input["candidateId"], "candidateId")
      const note = requiredText(input["note"], "note", NOTE_MAX)
      const replyTo = optionalText(input, "replyToNoteId", ID_MAX)
      return {
        method: "commit_note",
        output: {
          account: call.account,
          candidateId,
          note,
          ...(replyTo === undefined ? {} : { replyToNoteId: replyTo }),
          added: true,
          trust: "untrusted" as const,
        },
        changes: changesOf(
          `Add the note "${note.slice(0, CHANGE_VALUE_MAX)}" to candidate ${candidateId}${replyTo === undefined ? "" : `, replying to note ${replyTo}`}.`,
          "Everyone with access to the candidate profile sees the note, and people following the candidate may be notified. The candidate is not emailed.",
        ),
        cost: "Adding a note is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_note`: add the note plan_note previewed, with `add_note_to_candidate`. */
export function createCommitNoteHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit a plan_note: add the note it previewed to the same candidate with add_note_to_candidate, as the account's own Ashby user. It takes only the planId plan_note answered.",
    input: COMMIT_INPUT,
    output: COMMIT_NOTE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_note")
      const candidateId = text(output["candidateId"])
      const note = text(output["note"])
      const replyTo = text(output["replyToNoteId"])
      if (
        candidateId === undefined ||
        candidateId.length > ID_MAX ||
        note === undefined ||
        note.length > NOTE_MAX ||
        (replyTo !== undefined && replyTo.length > ID_MAX)
      ) {
        throw new RegisterError(
          refusal("PLAN_INVALID", "the stored plan carries no candidate or no note text", "Plan the note again, then commit the new planId."),
        )
      }
      const answer = await parts.provider.tool(call, "add_note_to_candidate", {
        candidateId,
        noteText: note,
        ...(replyTo === undefined ? {} : { replyToNoteId: replyTo }),
        reason: NOTE_REASON,
      })
      await call.bus.emit("changed", { capability: INTERVIEWS, account: call.account, reason: "note" })
      return {
        account: call.account,
        candidateId: idIn(answer, ["candidateId"]) ?? candidateId,
        note,
        ...(replyTo === undefined ? {} : { replyToNoteId: replyTo }),
        added: true,
        trust: "untrusted" as const,
      }
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// A stage change
// ---------------------------------------------------------------------------------------------------------------

const STAGE_INPUT = {
  type: "object",
  properties: {
    applicationId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Application",
      description: "The application to move, as an Ashby record gives the id.",
    },
    stageId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Stage",
      description: "The stage to move the application to, by id, including Archived.",
    },
    archiveReasonId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Archive reason",
      description: "The archive reason Ashby records when the stage is Archived, by id. Ashby requires one then.",
    },
  },
  required: ["applicationId", "stageId"],
  additionalProperties: false,
} as const

const STAGE_REASON = "Move an application to another stage because the signed-in user asked for it."

/** `plan_stage_change`: preview moving one application. */
export function createPlanStageChangeHandler(): MethodHandler {
  return {
    description:
      "Preview moving one application to another Ashby stage, including Archived, and the archive reason it records; nothing is moved. " +
      "It answers the planId commit_stage_change commits.",
    input: STAGE_INPUT,
    output: COMMIT_STAGE,
    async run(input, call) {
      const applicationId = idOf(input["applicationId"], "applicationId")
      const stageId = idOf(input["stageId"], "stageId")
      const archiveReasonId = optionalText(input, "archiveReasonId", ID_MAX)
      return {
        method: "commit_stage_change",
        output: {
          account: call.account,
          applicationId,
          stageId,
          ...(archiveReasonId === undefined ? {} : { archiveReasonId }),
          moved: true,
          trust: "untrusted" as const,
        },
        changes: changesOf(
          `Move application ${applicationId} to stage ${stageId}${archiveReasonId === undefined ? "" : `, archived for reason ${archiveReasonId}`}.`,
          "The hiring team sees the new stage, and the stage's automatic activities run, which may email the candidate.",
        ),
        cost: "Moving a stage is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_stage_change`: move the application plan_stage_change previewed, with `change_application_stage`. */
export function createCommitStageChangeHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit a plan_stage_change: move the application it previewed to the same stage with change_application_stage, as the account's own Ashby user. It takes only the planId plan_stage_change answered.",
    input: COMMIT_INPUT,
    output: COMMIT_STAGE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_stage_change")
      const applicationId = text(output["applicationId"])
      const stageId = text(output["stageId"])
      const archiveReasonId = text(output["archiveReasonId"])
      if (
        applicationId === undefined ||
        applicationId.length > ID_MAX ||
        stageId === undefined ||
        stageId.length > ID_MAX ||
        (archiveReasonId !== undefined && archiveReasonId.length > ID_MAX)
      ) {
        throw new RegisterError(
          refusal("PLAN_INVALID", "the stored plan carries no application or no stage", "Plan the move again, then commit the new planId."),
        )
      }
      await parts.provider.tool(call, "change_application_stage", {
        applicationId,
        stageId,
        ...(archiveReasonId === undefined ? {} : { archiveReasonId }),
        reason: STAGE_REASON,
      })
      await call.bus.emit("changed", { capability: PIPELINE, account: call.account, reason: "stage" })
      return {
        account: call.account,
        applicationId,
        stageId,
        ...(archiveReasonId === undefined ? {} : { archiveReasonId }),
        moved: true,
        trust: "untrusted" as const,
      }
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// A new candidate
// ---------------------------------------------------------------------------------------------------------------

const EMAIL_MAX = 320
const PHONE_MAX = 64

const CREATE_INPUT = {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Name", description: "The candidate name, as the person gave it." },
    email: { type: "string", minLength: 3, maxLength: EMAIL_MAX, title: "Email", description: "The candidate email, only when the person gave one." },
    phone: { type: "string", minLength: 1, maxLength: PHONE_MAX, title: "Phone", description: "The candidate phone number, only when the person gave one." },
  },
  required: ["name"],
  additionalProperties: false,
} as const

const CREATE_REASON = "Create a candidate record from the details the signed-in user gave."

/**
 * The email a create call carries, or undefined when none was given. An address is trimmed before it is measured, so
 * `" ab "` is refused as too short rather than accepted and then found short by the commit's own output schema, and a
 * value of whitespace alone is refused rather than dropped.
 */
function emailOf(input: Readonly<Record<string, unknown>>): string | undefined {
  if (input["email"] === undefined) return undefined
  const given = input["email"]
  if (typeof given !== "string") {
    throw new RegisterError(refusal("INPUT_INVALID", "the email is not text", "Pass email as text, or leave it out."))
  }
  const email = given.trim()
  if (email === "") {
    throw new RegisterError(refusal("INPUT_INVALID", "the email is empty", "Leave email out, or pass a full address."))
  }
  if (email.length < 3) {
    throw new RegisterError(refusal("INPUT_INVALID", `the email is ${email.length} characters`, "Pass a full email address, or leave email out."))
  }
  return email
}

/** `plan_candidate_create`: preview one new candidate. */
export function createPlanCandidateCreateHandler(): MethodHandler {
  return {
    description:
      "Preview creating one candidate in Ashby from the details the person gave: the name and, when given, the email and phone; nothing is created. " +
      "It answers the planId commit_candidate_create commits.",
    input: CREATE_INPUT,
    output: COMMIT_CREATE,
    async run(input, call) {
      const name = idOf(input["name"], "name")
      const email = emailOf(input)
      const phone = optionalText(input, "phone", 64)
      return {
        method: "commit_candidate_create",
        output: {
          account: call.account,
          name,
          ...(email === undefined ? {} : { email }),
          ...(phone === undefined ? {} : { phone }),
          created: true,
          trust: "untrusted" as const,
        },
        changes: changesOf(
          `Create a candidate named ${name}${email === undefined ? "" : ` with the email ${email}`}${phone === undefined ? "" : ` and the phone ${phone}`}.`,
          "Everyone with access to candidates sees the new record.",
        ),
        cost: "Creating a candidate is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_candidate_create`: create the candidate plan_candidate_create previewed, with `create_candidate`. */
export function createCommitCandidateCreateHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit a plan_candidate_create: create the candidate it previewed with create_candidate, as the account's own Ashby user. It takes only the planId plan_candidate_create answered.",
    input: COMMIT_INPUT,
    output: COMMIT_CREATE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_candidate_create")
      const name = text(output["name"])
      if (name === undefined || name.length > ID_MAX) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no candidate name", "Plan the candidate again, then commit the new planId."))
      }
      // The plan's own output schema bounds the email and phone, so the checks are repeated here before any
      // write: a plan whose fields drifted is refused as PLAN_INVALID, never sent and then refused after the candidate exists.
      const rawEmail = output["email"]
      let email: string | undefined
      if (rawEmail !== undefined) {
        if (typeof rawEmail !== "string" || rawEmail.trim().length < 3 || rawEmail.trim().length > EMAIL_MAX) {
          throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries an invalid email", "Plan the candidate again, then commit the new planId."))
        }
        email = rawEmail.trim()
      }
      const rawPhone = output["phone"]
      let phone: string | undefined
      if (rawPhone !== undefined) {
        if (typeof rawPhone !== "string" || rawPhone.trim() === "" || rawPhone.trim().length > PHONE_MAX) {
          throw new RegisterError(
            refusal("PLAN_INVALID", "the stored plan carries an invalid phone number", "Plan the candidate again, then commit the new planId."),
          )
        }
        phone = rawPhone.trim()
      }
      const answer = await parts.provider.tool(call, "create_candidate", {
        name,
        ...(email === undefined ? {} : { email }),
        ...(phone === undefined ? {} : { phoneNumber: phone }),
        reason: CREATE_REASON,
      })
      const candidateId = idIn(answer, ["candidateId", "id"])
      await call.bus.emit("changed", { capability: PIPELINE, account: call.account, reason: "candidate" })
      return {
        account: call.account,
        ...(candidateId === undefined ? {} : { candidateId }),
        name,
        ...(email === undefined ? {} : { email }),
        ...(phone === undefined ? {} : { phone }),
        created: true,
        trust: "untrusted" as const,
      }
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// A candidate added to a job
// ---------------------------------------------------------------------------------------------------------------

const CONSIDER_INPUT = {
  type: "object",
  properties: {
    candidateId: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Candidate", description: "The candidate to add, as an Ashby record gives the id." },
    jobId: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Job", description: "The job whose first stage the candidate is added to." },
  },
  required: ["candidateId", "jobId"],
  additionalProperties: false,
} as const

const CONSIDER_REASON = "Add a candidate to a job's first stage because the signed-in user asked for it."

/** `plan_candidate_consider`: preview adding one candidate to one job. */
export function createPlanCandidateConsiderHandler(): MethodHandler {
  return {
    description:
      "Preview adding one candidate to the first stage of one job's Ashby interview plan; nothing is added. " +
      "It answers the planId commit_candidate_consider commits.",
    input: CONSIDER_INPUT,
    output: COMMIT_CONSIDER,
    async run(input, call) {
      const candidateId = idOf(input["candidateId"], "candidateId")
      const jobId = idOf(input["jobId"], "jobId")
      return {
        method: "commit_candidate_consider",
        output: { account: call.account, candidateId, jobId, applied: true, trust: "untrusted" as const },
        changes: changesOf(
          `Add candidate ${candidateId} to the first stage of job ${jobId}.`,
          "The job's hiring team sees the new application, and that stage's automatic activities may email the candidate.",
        ),
        cost: "Adding a candidate to a job is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_candidate_consider`: add the candidate plan_candidate_consider previewed, with `consider_candidate_for_job`. */
export function createCommitCandidateConsiderHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit a plan_candidate_consider: add the candidate it previewed to the same job with consider_candidate_for_job, as the account's own Ashby user. It takes only the planId plan_candidate_consider answered.",
    input: COMMIT_INPUT,
    output: COMMIT_CONSIDER,
    async run(_input, call) {
      const output = storedPlan(call, "commit_candidate_consider")
      const candidateId = text(output["candidateId"])
      const jobId = text(output["jobId"])
      if (candidateId === undefined || candidateId.length > ID_MAX || jobId === undefined || jobId.length > ID_MAX) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no candidate or no job", "Plan the move again, then commit the new planId."))
      }
      await parts.provider.tool(call, "consider_candidate_for_job", { candidateId, jobId, reason: CONSIDER_REASON })
      await call.bus.emit("changed", { capability: PIPELINE, account: call.account, reason: "candidate" })
      return { account: call.account, candidateId, jobId, applied: true, trust: "untrusted" as const }
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Revoking one alias
// ---------------------------------------------------------------------------------------------------------------

/** `plan_revoke`: preview revoking one account alias. */
export function createPlanRevokeHandler(): MethodHandler {
  return {
    description:
      "Preview revoking one Ashby account alias's sign-in, leaving every other alias alone; nothing is revoked. " + "It answers the planId revoke commits.",
    input: EMPTY_INPUT,
    output: COMMIT_REVOKE,
    async run(_input, call) {
      return {
        method: "revoke",
        output: { account: call.account, revoked: true, trust: "untrusted" as const },
        changes: changesOf(
          `Revoke the Ashby sign-in for account "${call.account}" only. Other aliases keep their sign-ins.`,
          "Nothing in Ashby changes: the alias signs in again before its next call.",
        ),
        cost: "Revoking a sign-in is free.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `revoke`: revoke the alias plan_revoke previewed, and no other. */
export function createRevokeHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit a plan_revoke: revoke the sign-in of the one account alias it previewed, and leave every other alias signed in. It takes only the planId plan_revoke answered.",
    input: COMMIT_INPUT,
    output: COMMIT_REVOKE,
    async run(_input, call) {
      const output = storedPlan(call, "revoke")
      if (output["revoked"] !== true) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan does not answer a revoke", "Plan the revoke again, then commit the new planId."))
      }
      parts.workspace.revoke(call.account)
      await parts.revokeAccount?.(call.account, call.signal)
      return { account: call.account, revoked: true, trust: "untrusted" as const }
    },
  }
}
