/**
 * The typed Ashby writes, each previewed and then committed (contract §8).
 *
 * Every pair has the same shape. The preview validates the input, writes nothing and calls neither Ashby nor its MCP
 * server; it answers the exact values the commit would send, the account, who it reaches and what changes, and the
 * `planId` the commit takes. The commit reads the stored plan, refuses a plan whose account or values are not the ones
 * this plugin produced, runs the one Ashby MCP tool the pair declares, and emits `changed` for the source its action
 * applies to: the scorecard and note commits nudge interviews; the stage-change and candidate commits nudge the
 * pipeline. AI screening, feedback and the local revoke emit nothing.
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
import { createHash } from "node:crypto"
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

/** Full SHA-256 hex digest of an account owner's id, stored in `plan.private` and re-verified before committing. */
function ownerDigestOf(owner: { readonly id: string }): string {
  return createHash("sha256").update(owner.id).digest("hex")
}

/** Refuse a plan without an owner digest, or whose current signed-in owner no longer matches the preview. */
async function verifyOwner(call: MethodCall, provider: Provider): Promise<void> {
  const plan = record(call.plan) ? call.plan : {}
  const privateFields = record(plan["private"]) ? plan["private"] : {}
  const expected = text(privateFields["ownerDigest"])
  if (expected === undefined || !/^[0-9a-f]{64}$/.test(expected)) {
    throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no owner binding", "Plan the change again, then commit the new planId."))
  }
  const actual = ownerDigestOf(await provider.owner(call.account))
  if (actual !== expected) {
    throw new RegisterError(
      refusal(
        "ACCOUNT_MISMATCH",
        "the account's signed-in owner changed since this plan was created",
        "Call probe to see who is signed in, then plan the change again.",
      ),
    )
  }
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
interface ActionParts {
  readonly provider: Provider
  readonly workspace: Workspace
  /** The hook that marks one alias's connection as needing a sign-in again. */
  readonly revokeAccount?: ((alias: string, signal: AbortSignal) => Promise<void>) | undefined
}

const COMMIT_NOTE = {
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

const COMMIT_STAGE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    applicationId: { type: "string", minLength: 1 },
    stageId: { type: "string", minLength: 1 },
    archiveReasonId: { type: "string", minLength: 1 },
    extra: { type: "object", additionalProperties: true },
    moved: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "applicationId", "stageId", "moved", "trust"],
  additionalProperties: false,
} as const

const COMMIT_CREATE = {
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

const COMMIT_CONSIDER = {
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

const COMMIT_REVOKE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    revoked: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "revoked", "trust"],
  additionalProperties: false,
} as const

const COMMIT_AI_CREATE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    internalTitle: { type: "string", minLength: 1 },
    externalTitle: { type: "string", minLength: 1 },
    interviewerId: { type: "string", minLength: 1 },
    created: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "internalTitle", "created", "trust"],
  additionalProperties: false,
} as const

const COMMIT_AI_VERSION = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    aiInterviewerId: { type: "string", minLength: 1 },
    source: { type: "string", enum: ["blank", "copy"] },
    copyFromVersionId: { type: "string", minLength: 1 },
    label: { type: "string", minLength: 1 },
    versionId: { type: "string", minLength: 1 },
    allowAdditionalDraft: { type: "boolean" },
    created: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "aiInterviewerId", "source", "created", "trust"],
  additionalProperties: false,
} as const

const OUTLINE_OPERATION = {
  type: "object",
  properties: {
    action: { type: "string", enum: ["add_section", "edit_section", "remove_section", "add_topic", "edit_topic", "remove_topic", "duplicate_topic"] },
    ref: { type: "string", minLength: 1, maxLength: 200 },
    sectionId: { type: "string", minLength: 1, maxLength: 200 },
    topicId: { type: "string", minLength: 1, maxLength: 200 },
    afterSectionId: { type: "string", minLength: 1, maxLength: 200 },
    afterTopicId: { type: "string", minLength: 1, maxLength: 200 },
    placeFirst: { type: "boolean" },
    name: { type: "string", minLength: 1, maxLength: 200 },
    topicType: { type: "string", enum: ["competency", "criteria", "open_ended"] },
    question: { type: "string", minLength: 1, maxLength: 2000 },
    competency: {
      type: "object",
      properties: {
        requirements: { type: "string", minLength: 1, maxLength: 4000 },
        personalizeQuestion: { type: "boolean" },
        probeDepth: { type: "number", minimum: 0, maximum: 2 },
      },
      additionalProperties: false,
    },
    criteria: {
      type: "object",
      properties: {
        criteriaType: { type: "string", enum: ["Affirmative", "Negative", "Custom"] },
        customPrompt: { type: "string", minLength: 1, maxLength: 1000 },
      },
      additionalProperties: false,
    },
    openEnded: {
      type: "object",
      properties: { personalizeQuestion: { type: "boolean" } },
      additionalProperties: false,
    },
  },
  required: ["action"],
  additionalProperties: false,
} as const

const COMMIT_AI_UPDATE = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    versionId: { type: "string", minLength: 1 },
    operations: { type: "array", minItems: 1, maxItems: 25, items: OUTLINE_OPERATION },
    operationCount: { type: "integer", minimum: 1, maximum: 25 },
    updated: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "versionId", "operations", "operationCount", "updated", "trust"],
  additionalProperties: false,
} as const

const COMMIT_MCP_FEEDBACK = {
  type: "object",
  properties: {
    account: { type: "string", minLength: 1 },
    feedback: { type: "string", minLength: 1 },
    sent: { type: "boolean" },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["account", "feedback", "sent", "trust"],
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
  commit_ai_screening_create: COMMIT_AI_CREATE,
  commit_ai_screening_version: COMMIT_AI_VERSION,
  commit_ai_screening_update: COMMIT_AI_UPDATE,
  commit_mcp_feedback: COMMIT_MCP_FEEDBACK,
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
export function createPlanNoteHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview adding a note to one Ashby candidate profile without saving; it calls neither Ashby nor its MCP server. Inputs: account, candidateId, note, optional replyToNoteId. Returns the planId commit_note commits through add_note_to_candidate.",
    input: NOTE_INPUT,
    output: COMMIT_NOTE,
    async run(input, call) {
      const candidateId = idOf(input["candidateId"], "candidateId")
      const note = requiredText(input["note"], "note", NOTE_MAX)
      const replyTo = optionalText(input, "replyToNoteId", ID_MAX)
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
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
        private: { ownerDigest },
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
      "Commit the note plan_note previewed using add_note_to_candidate, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan; emits changed for ashby.interviews and replays a completed plan.",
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
      await verifyOwner(call, parts.provider)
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
    extra: {
      type: "object",
      additionalProperties: true,
      title: "Extra vendor fields",
      description: "Optional additional fields passed to Ashby's change_application_stage tool, checked against its live input schema when available.",
    },
  },
  required: ["applicationId", "stageId"],
  additionalProperties: false,
} as const

const STAGE_REASON = "Move an application to another stage because the signed-in user asked for it."
const STAGE_RESERVED_KEYS = new Set(["applicationId", "stageId", "archiveReasonId", "reason"])

/** Basic JSON Schema check for one vendor extra field value against the live tool schema. */
function matchesSchema(value: unknown, schema: Readonly<Record<string, unknown>>): string | undefined {
  if ("const" in schema && value !== schema["const"]) {
    return `must equal ${JSON.stringify(schema["const"])}`
  }
  if (Array.isArray(schema["enum"]) && !schema["enum"].some((item) => item === value)) {
    return `must be one of ${schema["enum"].map((item) => JSON.stringify(item)).join(", ")}`
  }
  const branches = Array.isArray(schema["anyOf"]) ? schema["anyOf"] : Array.isArray(schema["oneOf"]) ? schema["oneOf"] : undefined
  if (branches !== undefined && branches.length > 0) {
    const matched = branches.some((branch) => !record(branch) || matchesSchema(value, branch) === undefined)
    if (!matched) return "does not match any allowed type in the live schema"
  }
  const type = schema["type"]
  const types = typeof type === "string" ? [type] : Array.isArray(type) ? type.filter((item): item is string => typeof item === "string") : undefined
  if (types !== undefined && types.length > 0) {
    const isType = (candidate: string): boolean => {
      switch (candidate) {
        case "null":
          return value === null
        case "boolean":
          return typeof value === "boolean"
        case "string":
          return typeof value === "string"
        case "number":
          return typeof value === "number" && Number.isFinite(value)
        case "integer":
          return typeof value === "number" && Number.isInteger(value)
        case "array":
          return Array.isArray(value)
        case "object":
          return record(value)
        default:
          return true
      }
    }
    if (!types.some(isType)) return `must be ${types.join(" or ")}`
  }
  if (typeof value === "string") {
    if (typeof schema["minLength"] === "number" && value.length < schema["minLength"]) return `must be at least ${schema["minLength"]} characters`
    if (typeof schema["maxLength"] === "number" && value.length > schema["maxLength"]) return `must be at most ${schema["maxLength"]} characters`
  }
  return undefined
}

/** Validate optional additional vendor fields and check them against the live tool schema when available. */
function validateStageExtra(
  raw: unknown,
  schema: Readonly<Record<string, unknown>> | undefined,
  code: "INPUT_INVALID" | "PLAN_INVALID",
): Record<string, unknown> | undefined {
  if (raw === undefined) return undefined
  if (!record(raw)) {
    throw new RegisterError(refusal(code, "extra must be a JSON object of additional vendor fields", "Pass extra as an object, or leave it out."))
  }
  const entries = Object.entries(raw)
  if (entries.length === 0) return undefined
  const properties = schema !== undefined && record(schema["properties"]) ? schema["properties"] : undefined
  for (const [key, value] of entries) {
    if (STAGE_RESERVED_KEYS.has(key)) {
      throw new RegisterError(refusal(code, `extra cannot override ${key}`, `Pass ${key} as its own top-level field instead of inside extra.`))
    }
    let encoded: string
    try {
      encoded = JSON.stringify(value) ?? String(value)
    } catch {
      throw new RegisterError(refusal(code, `extra.${key} is not JSON-serializable`, "Pass only plain JSON values in extra."))
    }
    const line = `Extra ${key}: ${encoded}`
    if (line.length > CHANGE_MAX) {
      throw new RegisterError(
        refusal(
          code,
          `extra.${key} is too long to show word by word in the ${CHANGE_MAX}-character preview line`,
          `Shorten extra.${key} so the preview can show it in full.`,
        ),
      )
    }
    if (properties !== undefined) {
      if (!Object.hasOwn(properties, key)) {
        const allowed = Object.keys(properties)
          .filter((name) => !STAGE_RESERVED_KEYS.has(name))
          .sort()
        throw new RegisterError(
          refusal(
            code,
            `Ashby's live change_application_stage schema does not accept ${key}`,
            allowed.length === 0 ? "Remove it from extra." : `Use only fields Ashby accepts: ${allowed.join(", ")}.`,
          ),
        )
      }
      const fieldSchema = properties[key]
      if (record(fieldSchema)) {
        const problem = matchesSchema(value, fieldSchema)
        if (problem !== undefined) {
          throw new RegisterError(
            refusal(code, `extra.${key} ${problem} according to Ashby's live change_application_stage schema`, `Fix extra.${key} and try again.`),
          )
        }
      }
    }
  }
  return Object.fromEntries(entries)
}

/** `plan_stage_change`: preview moving one application. */
export function createPlanStageChangeHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview moving one Ashby application to another stage, including Archived with its archiveReasonId, without moving it. Inputs: account, applicationId, stageId, optional archiveReasonId and extra vendor fields. Returns the planId commit_stage_change commits.",
    input: STAGE_INPUT,
    output: COMMIT_STAGE,
    async run(input, call) {
      const applicationId = idOf(input["applicationId"], "applicationId")
      const stageId = idOf(input["stageId"], "stageId")
      const archiveReasonId = optionalText(input, "archiveReasonId", ID_MAX)
      const schema =
        input["extra"] === undefined || provider.toolSchema === undefined ? undefined : await provider.toolSchema(call.account, "change_application_stage")
      if (input["extra"] !== undefined && !record(schema?.["properties"])) {
        throw new RegisterError(
          refusal(
            "UNAVAILABLE",
            "Ashby's live input for change_application_stage is not known, so extra cannot be checked",
            "Leave extra out, or plan again once the account's Ashby server is connected.",
          ),
        )
      }
      const extra = validateStageExtra(input["extra"], schema, "INPUT_INVALID")
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
      const extraLines = extra === undefined ? [] : Object.entries(extra).map(([key, value]) => `Extra ${key}: ${JSON.stringify(value)}`)
      const changes =
        archiveReasonId !== undefined
          ? changesOf(
              `May email the candidate. Upcoming scheduled interviews are cancelled${extra === undefined ? "." : " by default (check extra fields below)."}`,
              `Archive application ${applicationId} to stage ${stageId} for reason ${archiveReasonId}.`,
              "The hiring team sees the new stage, and the stage's automatic activities run.",
              ...extraLines,
            )
          : changesOf(
              `May email the candidate. Move application ${applicationId} to stage ${stageId}.`,
              "The hiring team sees the new stage, and the stage's automatic activities run.",
              ...extraLines,
            )
      return {
        method: "commit_stage_change",
        output: {
          account: call.account,
          applicationId,
          stageId,
          ...(archiveReasonId === undefined ? {} : { archiveReasonId }),
          ...(extra === undefined ? {} : { extra }),
          moved: true,
          trust: "untrusted" as const,
        },
        private: { ownerDigest },
        changes,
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
      "Commit the stage move plan_stage_change previewed using change_application_stage, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan; emits changed for ashby.pipeline and replays a completed plan.",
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
      const extra = validateStageExtra(output["extra"], undefined, "PLAN_INVALID")
      await verifyOwner(call, parts.provider)
      await parts.provider.tool(call, "change_application_stage", {
        ...(extra ?? {}),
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
        ...(extra === undefined ? {} : { extra }),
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
export function createPlanCandidateCreateHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview creating one Ashby candidate from the person's contact details without writing. Inputs: account, name, optional email and phone. Returns the planId commit_candidate_create commits; use ashby_create_candidate only for a direct call.",
    input: CREATE_INPUT,
    output: COMMIT_CREATE,
    async run(input, call) {
      const name = idOf(input["name"], "name")
      const email = emailOf(input)
      const phone = optionalText(input, "phone", 64)
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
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
        private: { ownerDigest },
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
      "Commit the candidate plan_candidate_create previewed using create_candidate, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan; emits changed for ashby.pipeline and replays a completed plan.",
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
      await verifyOwner(call, parts.provider)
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
export function createPlanCandidateConsiderHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview adding one Ashby candidate to the first stage of one job's interview plan without adding them. Inputs: account, candidateId, jobId. Returns the planId commit_candidate_consider commits; use ashby_consider_candidate_for_job only for a direct call.",
    input: CONSIDER_INPUT,
    output: COMMIT_CONSIDER,
    async run(input, call) {
      const candidateId = idOf(input["candidateId"], "candidateId")
      const jobId = idOf(input["jobId"], "jobId")
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
      return {
        method: "commit_candidate_consider",
        output: { account: call.account, candidateId, jobId, applied: true, trust: "untrusted" as const },
        private: { ownerDigest },
        changes: changesOf(
          `May email the candidate. Add candidate ${candidateId} to the first stage of job ${jobId}.`,
          "The job's hiring team sees the new application, and that stage's automatic activities run.",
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
      "Commit the job placement plan_candidate_consider previewed using consider_candidate_for_job, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan; emits changed for ashby.pipeline and replays a completed plan.",
    input: COMMIT_INPUT,
    output: COMMIT_CONSIDER,
    async run(_input, call) {
      const output = storedPlan(call, "commit_candidate_consider")
      const candidateId = text(output["candidateId"])
      const jobId = text(output["jobId"])
      if (candidateId === undefined || candidateId.length > ID_MAX || jobId === undefined || jobId.length > ID_MAX) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no candidate or no job", "Plan the move again, then commit the new planId."))
      }
      await verifyOwner(call, parts.provider)
      await parts.provider.tool(call, "consider_candidate_for_job", { candidateId, jobId, reason: CONSIDER_REASON })
      await call.bus.emit("changed", { capability: PIPELINE, account: call.account, reason: "candidate" })
      return { account: call.account, candidateId, jobId, applied: true, trust: "untrusted" as const }
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// AI screening interviewers: create, version and outline update
// ---------------------------------------------------------------------------------------------------------------

const AI_CREATE_INPUT = {
  type: "object",
  properties: {
    internalTitle: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Internal title", description: "Title shown to your team in Ashby." },
    externalTitle: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "External title",
      description: "Optional title shown to candidates; defaults to the internal title.",
    },
  },
  required: ["internalTitle"],
  additionalProperties: false,
} as const

const AI_VERSION_INPUT = {
  type: "object",
  properties: {
    aiInterviewerId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "AI interviewer",
      description: "The AI interviewer's id, as Ashby's tools give it.",
    },
    source: { type: "string", enum: ["blank", "copy"], title: "Source", description: "Either blank or copy, as Ashby names the draft source." },
    copyFromVersionId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Version to copy",
      description: "Optional version id to copy when source is copy.",
    },
    label: { type: "string", minLength: 1, maxLength: ID_MAX, title: "Label", description: "Optional label for the draft version." },
    allowAdditionalDraft: {
      type: "boolean",
      title: "Allow another draft",
      description: "Create a draft even if the interviewer already has one; set only when the person asked for another draft.",
    },
  },
  required: ["aiInterviewerId", "source"],
  additionalProperties: false,
} as const

const AI_UPDATE_INPUT = {
  type: "object",
  properties: {
    versionId: {
      type: "string",
      minLength: 1,
      maxLength: ID_MAX,
      title: "Draft version",
      description: "The draft version id from an AI interviewer's details or create call.",
    },
    operations: {
      type: "array",
      minItems: 1,
      maxItems: 25,
      title: "Operations",
      description: "Outline operations to apply in order, one to twenty-five.",
      items: {
        ...OUTLINE_OPERATION,
        properties: {
          action: { ...OUTLINE_OPERATION.properties.action, title: "Action", description: "Which outline change to make." },
          ref: {
            ...OUTLINE_OPERATION.properties.ref,
            title: "Reference",
            description: "Optional name for a created section or topic that later operations can point at as ref:<ref>.",
          },
          sectionId: { ...OUTLINE_OPERATION.properties.sectionId, title: "Section", description: "Section id or ref:<ref> the operation targets." },
          topicId: { ...OUTLINE_OPERATION.properties.topicId, title: "Topic", description: "Topic id or ref:<ref> the operation targets." },
          afterSectionId: { ...OUTLINE_OPERATION.properties.afterSectionId, title: "After section", description: "Place the section after this section." },
          afterTopicId: { ...OUTLINE_OPERATION.properties.afterTopicId, title: "After topic", description: "Place the topic after this topic." },
          placeFirst: {
            ...OUTLINE_OPERATION.properties.placeFirst,
            title: "Place first",
            description: "Place the section or topic first; exclusive with the after fields.",
          },
          name: { ...OUTLINE_OPERATION.properties.name, title: "Name", description: "Section or topic name, required for add_section and add_topic." },
          topicType: { ...OUTLINE_OPERATION.properties.topicType, title: "Topic type", description: "How the new topic's answers are judged." },
          question: { ...OUTLINE_OPERATION.properties.question, title: "Question", description: "Question the AI interviewer asks for this topic." },
          competency: {
            ...OUTLINE_OPERATION.properties.competency,
            title: "Competency fields",
            description: "Competency topic fields.",
            properties: {
              requirements: {
                ...OUTLINE_OPERATION.properties.competency.properties.requirements,
                title: "Requirements",
                description: "What a great answer demonstrates for this skill.",
              },
              personalizeQuestion: {
                ...OUTLINE_OPERATION.properties.competency.properties.personalizeQuestion,
                title: "Personalize question",
                description: "Tailor the question using resume details.",
              },
              probeDepth: {
                ...OUTLINE_OPERATION.properties.competency.properties.probeDepth,
                title: "Probe depth",
                description: "Follow-up depth from 0 to 2.",
              },
            },
          },
          criteria: {
            ...OUTLINE_OPERATION.properties.criteria,
            title: "Criteria fields",
            description: "Criteria topic fields.",
            properties: {
              criteriaType: { ...OUTLINE_OPERATION.properties.criteria.properties.criteriaType, title: "Criteria type", description: "How the answer passes." },
              customPrompt: {
                ...OUTLINE_OPERATION.properties.criteria.properties.customPrompt,
                title: "Custom prompt",
                description: "Pass condition for a Custom criteria topic.",
              },
            },
          },
          openEnded: {
            ...OUTLINE_OPERATION.properties.openEnded,
            title: "Open-ended fields",
            description: "Open-ended topic fields.",
            properties: {
              personalizeQuestion: {
                ...OUTLINE_OPERATION.properties.openEnded.properties.personalizeQuestion,
                title: "Personalize question",
                description: "Tailor the question using resume details.",
              },
            },
          },
        },
        title: "Outline operation",
        description: "One change to a draft AI screening outline.",
      },
    },
  },
  required: ["versionId", "operations"],
  additionalProperties: false,
} as const

const MCP_FEEDBACK_INPUT = {
  type: "object",
  properties: {
    feedback: {
      type: "string",
      minLength: 1,
      maxLength: 4000,
      title: "Feedback",
      description: "The feedback text to send to Ashby's team; write for an engineer and include no candidate data.",
    },
  },
  required: ["feedback"],
  additionalProperties: false,
} as const

const AI_CREATE_REASON = "Create an AI screening interviewer because the signed-in user asked for it."
const AI_VERSION_REASON = "Create a draft AI screening interviewer version because the signed-in user asked for it."
const AI_UPDATE_REASON = "Edit a draft AI screening outline because the signed-in user asked for it."
const MCP_FEEDBACK_REASON = "Report a limitation or problem to Ashby's MCP team because the signed-in user asked for it."

/** The eight outline actions Ashby's live tool accepts. */
const OUTLINE_ACTIONS = new Set(["add_section", "edit_section", "remove_section", "add_topic", "edit_topic", "remove_topic", "duplicate_topic"])
const OUTLINE_KEYS = new Set([
  "action",
  "ref",
  "sectionId",
  "topicId",
  "afterSectionId",
  "afterTopicId",
  "placeFirst",
  "name",
  "topicType",
  "question",
  "competency",
  "criteria",
  "openEnded",
])

/** One optional bounded string in an outline operation, trimmed and refused when blank or over-long. */
function outlineText(value: unknown, field: string, max: number, code: "INPUT_INVALID" | "PLAN_INVALID"): string | undefined {
  if (value === undefined) return undefined
  if (typeof value !== "string") {
    throw new RegisterError(refusal(code, `${field} is not text`, `Pass ${field} as text, or leave it out.`))
  }
  const found = value.trim()
  if (found === "" || found.length > max) {
    throw new RegisterError(refusal(code, `${field} must be 1 to ${max} characters`, `Pass ${field} within that length, or leave it out.`))
  }
  return found
}

function outlineBoolean(value: unknown, field: string, code: "INPUT_INVALID" | "PLAN_INVALID"): boolean | undefined {
  if (value === undefined) return undefined
  if (typeof value !== "boolean") throw new RegisterError(refusal(code, `${field} is not true or false`, `Pass ${field} as a boolean, or leave it out.`))
  return value
}

/** One outline operation, normalized to the fields Ashby's live tool accepts. */
function outlineOperationOf(raw: unknown, index: number, code: "INPUT_INVALID" | "PLAN_INVALID"): Record<string, unknown> {
  if (!record(raw)) {
    throw new RegisterError(refusal(code, `operation ${index + 1} is not an object`, "Pass each outline operation as a JSON object."))
  }
  for (const key of Object.keys(raw)) {
    if (!OUTLINE_KEYS.has(key)) {
      throw new RegisterError(refusal(code, `operation ${index + 1} carries unknown field ${key}`, "Use only fields Ashby's outline tool accepts."))
    }
  }
  const action = raw["action"]
  if (typeof action !== "string" || !OUTLINE_ACTIONS.has(action)) {
    throw new RegisterError(
      refusal(
        code,
        `operation ${index + 1} names no outline action`,
        "Use one of add_section, edit_section, remove_section, add_topic, edit_topic, remove_topic or duplicate_topic.",
      ),
    )
  }
  const operation: Record<string, unknown> = { action }
  const strings: readonly [string, number][] = [
    ["ref", ID_MAX],
    ["sectionId", ID_MAX],
    ["topicId", ID_MAX],
    ["afterSectionId", ID_MAX],
    ["afterTopicId", ID_MAX],
    ["name", ID_MAX],
    ["question", 2000],
  ]
  for (const [field, max] of strings) {
    const value = outlineText(raw[field], `${field} on operation ${index + 1}`, max, code)
    if (value !== undefined) operation[field] = value
  }
  const placeFirst = outlineBoolean(raw["placeFirst"], `placeFirst on operation ${index + 1}`, code)
  if (placeFirst !== undefined) operation["placeFirst"] = placeFirst
  const topicType = raw["topicType"]
  if (topicType !== undefined) {
    if (topicType !== "competency" && topicType !== "criteria" && topicType !== "open_ended") {
      throw new RegisterError(refusal(code, `topicType on operation ${index + 1} is not competency, criteria or open_ended`, "Use one of Ashby's topic types."))
    }
    operation["topicType"] = topicType
  }
  const competency = raw["competency"]
  if (competency !== undefined) {
    if (!record(competency))
      throw new RegisterError(refusal(code, `competency on operation ${index + 1} is not an object`, "Pass competency fields as an object."))
    const allowed = new Set(["requirements", "personalizeQuestion", "probeDepth"])
    for (const key of Object.keys(competency)) {
      if (!allowed.has(key))
        throw new RegisterError(
          refusal(code, `competency on operation ${index + 1} carries unknown field ${key}`, "Use only requirements, personalizeQuestion and probeDepth."),
        )
    }
    const fields: Record<string, unknown> = {}
    const req = outlineText(competency["requirements"], `competency.requirements on operation ${index + 1}`, 4000, code)
    if (req !== undefined) fields["requirements"] = req
    const personalize = outlineBoolean(competency["personalizeQuestion"], `competency.personalizeQuestion on operation ${index + 1}`, code)
    if (personalize !== undefined) fields["personalizeQuestion"] = personalize
    const depth = competency["probeDepth"]
    if (depth !== undefined) {
      if (typeof depth !== "number" || !Number.isFinite(depth) || depth < 0 || depth > 2) {
        throw new RegisterError(
          refusal(code, `competency.probeDepth on operation ${index + 1} is not between 0 and 2`, "Pass probeDepth as a number from 0 to 2."),
        )
      }
      fields["probeDepth"] = depth
    }
    operation["competency"] = fields
  }
  const criteria = raw["criteria"]
  if (criteria !== undefined) {
    if (!record(criteria)) throw new RegisterError(refusal(code, `criteria on operation ${index + 1} is not an object`, "Pass criteria fields as an object."))
    const allowed = new Set(["criteriaType", "customPrompt"])
    for (const key of Object.keys(criteria)) {
      if (!allowed.has(key))
        throw new RegisterError(refusal(code, `criteria on operation ${index + 1} carries unknown field ${key}`, "Use only criteriaType and customPrompt."))
    }
    const fields: Record<string, unknown> = {}
    const type = criteria["criteriaType"]
    if (type !== undefined) {
      if (type !== "Affirmative" && type !== "Negative" && type !== "Custom") {
        throw new RegisterError(
          refusal(code, `criteria.criteriaType on operation ${index + 1} is not Affirmative, Negative or Custom`, "Use one of Ashby's criteria types."),
        )
      }
      fields["criteriaType"] = type
    }
    const prompt = outlineText(criteria["customPrompt"], `criteria.customPrompt on operation ${index + 1}`, 1000, code)
    if (prompt !== undefined) fields["customPrompt"] = prompt
    operation["criteria"] = fields
  }
  const openEnded = raw["openEnded"]
  if (openEnded !== undefined) {
    if (!record(openEnded))
      throw new RegisterError(refusal(code, `openEnded on operation ${index + 1} is not an object`, "Pass openEnded fields as an object."))
    for (const key of Object.keys(openEnded)) {
      if (key !== "personalizeQuestion")
        throw new RegisterError(refusal(code, `openEnded on operation ${index + 1} carries unknown field ${key}`, "Use only personalizeQuestion."))
    }
    const personalize = outlineBoolean(openEnded["personalizeQuestion"], `openEnded.personalizeQuestion on operation ${index + 1}`, code)
    operation["openEnded"] = personalize === undefined ? {} : { personalizeQuestion: personalize }
  }
  return operation
}

function outlineOperationsOf(value: unknown, code: "INPUT_INVALID" | "PLAN_INVALID"): Record<string, unknown>[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 25) {
    throw new RegisterError(refusal(code, "operations must name 1 to 25 outline operations", "Pass one to twenty-five outline operations in one call."))
  }
  return value.map((entry, index) => outlineOperationOf(entry, index, code))
}

/** One preview line naming an outline operation without echoing a whole question. */
function outlineOperationLine(operation: Readonly<Record<string, unknown>>, index: number): string {
  const label = typeof operation["name"] === "string" ? ` "${operation["name"]}"` : ""
  const section = typeof operation["sectionId"] === "string" ? ` in section ${operation["sectionId"]}` : ""
  const topic = typeof operation["topicId"] === "string" ? ` topic ${operation["topicId"]}` : ""
  return `${index + 1}. ${String(operation["action"])}${label}${section}${topic}.`
}

/** `plan_ai_screening_create`: preview creating a blank AI screening interviewer. */
export function createPlanAiScreeningCreateHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview creating one blank AI screening interviewer, without calling Ashby. Inputs: account, internalTitle, optional externalTitle. Returns the planId commit_ai_screening_create commits through create_ai_interviewer.",
    input: AI_CREATE_INPUT,
    output: COMMIT_AI_CREATE,
    async run(input, call) {
      const internalTitle = requiredText(input["internalTitle"], "internalTitle", ID_MAX)
      const externalTitle = optionalText(input, "externalTitle", ID_MAX)
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
      return {
        method: "commit_ai_screening_create",
        output: {
          account: call.account,
          internalTitle,
          ...(externalTitle === undefined ? {} : { externalTitle }),
          created: true,
          trust: "untrusted" as const,
        },
        private: { ownerDigest },
        changes: changesOf(
          `Create a blank AI screening interviewer with the internal title "${internalTitle}"${externalTitle === undefined ? "" : ` and the external title "${externalTitle}"`}.`,
          "It starts as an empty draft outline, which the hiring team sees; nothing reaches a candidate until someone publishes it and assigns it to a job in Ashby.",
        ),
        cost: "Creating an AI screening interviewer is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_ai_screening_create`: create the interviewer plan_ai_screening_create previewed. */
export function createCommitAiScreeningCreateHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit the AI screening interviewer plan_ai_screening_create previewed using create_ai_interviewer, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan and replays a completed plan.",
    input: COMMIT_INPUT,
    output: COMMIT_AI_CREATE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_ai_screening_create")
      const internalTitle = text(output["internalTitle"])
      const externalTitle = text(output["externalTitle"])
      if (internalTitle === undefined || internalTitle.length > ID_MAX || (externalTitle !== undefined && externalTitle.length > ID_MAX)) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no internal title", "Plan the interviewer again, then commit the new planId."))
      }
      await verifyOwner(call, parts.provider)
      const answer = await parts.provider.tool(call, "create_ai_interviewer", {
        internalTitle,
        ...(externalTitle === undefined ? {} : { externalTitle }),
        reason: AI_CREATE_REASON,
      })
      const interviewerId = idIn(answer, ["aiInterviewerId", "interviewerId", "id"])
      return {
        account: call.account,
        internalTitle,
        ...(externalTitle === undefined ? {} : { externalTitle }),
        ...(interviewerId === undefined ? {} : { interviewerId }),
        created: true,
        trust: "untrusted" as const,
      }
    },
  }
}

/** `plan_ai_screening_version`: preview creating a blank or copied AI screening draft version. */
export function createPlanAiScreeningVersionHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview creating a blank or copied draft version of one AI screening interviewer, without calling Ashby. Inputs: account, aiInterviewerId, source, optional copyFromVersionId, label and allowAdditionalDraft. Returns the planId commit_ai_screening_version commits.",
    input: AI_VERSION_INPUT,
    output: COMMIT_AI_VERSION,
    async run(input, call) {
      const aiInterviewerId = idOf(input["aiInterviewerId"], "aiInterviewerId")
      const source = input["source"]
      if (source !== "blank" && source !== "copy") {
        throw new RegisterError(refusal("INPUT_INVALID", 'source must be "blank" or "copy"', 'Pass source as "blank" or "copy".'))
      }
      const copyFromVersionId = optionalText(input, "copyFromVersionId", ID_MAX)
      if (source === "blank" && copyFromVersionId !== undefined) {
        throw new RegisterError(
          refusal("INPUT_INVALID", "copyFromVersionId is only valid with source copy", 'Leave copyFromVersionId out when source is "blank".'),
        )
      }
      const label = optionalText(input, "label", ID_MAX)
      const allow = input["allowAdditionalDraft"]
      if (allow !== undefined && typeof allow !== "boolean") {
        throw new RegisterError(
          refusal("INPUT_INVALID", "allowAdditionalDraft is not true or false", "Pass allowAdditionalDraft as a boolean, or leave it out."),
        )
      }
      const allowAdditionalDraft = allow === true
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
      const described =
        source === "copy"
          ? `Copy ${copyFromVersionId === undefined ? "the active version" : `version ${copyFromVersionId}`} as a new draft of AI interviewer ${aiInterviewerId}`
          : `Create a blank draft version of AI interviewer ${aiInterviewerId}`
      return {
        method: "commit_ai_screening_version",
        output: {
          account: call.account,
          aiInterviewerId,
          source,
          ...(copyFromVersionId === undefined ? {} : { copyFromVersionId }),
          ...(label === undefined ? {} : { label }),
          ...(allowAdditionalDraft ? { allowAdditionalDraft: true } : {}),
          created: true,
          trust: "untrusted" as const,
        },
        private: { ownerDigest },
        changes: changesOf(
          `${described}${label === undefined ? "" : ` labelled "${label}"`}.`,
          ...(allowAdditionalDraft ? ["Ashby may create another draft even though one already exists."] : []),
          "It changes only a draft; the hiring team sees it, and nothing reaches a candidate until someone publishes it and assigns it to a job in Ashby.",
        ),
        cost: "Creating a draft version is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_ai_screening_version`: create the draft version plan_ai_screening_version previewed. */
export function createCommitAiScreeningVersionHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit the AI screening draft plan_ai_screening_version previewed using create_ai_interviewer_version, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan and replays a completed plan.",
    input: COMMIT_INPUT,
    output: COMMIT_AI_VERSION,
    async run(_input, call) {
      const output = storedPlan(call, "commit_ai_screening_version")
      const aiInterviewerId = text(output["aiInterviewerId"])
      const source = output["source"]
      if (
        aiInterviewerId === undefined ||
        aiInterviewerId.length > ID_MAX ||
        (source !== "blank" && source !== "copy") ||
        (output["label"] !== undefined && (typeof output["label"] !== "string" || output["label"].length > ID_MAX)) ||
        (output["allowAdditionalDraft"] !== undefined && typeof output["allowAdditionalDraft"] !== "boolean")
      ) {
        throw new RegisterError(
          refusal("PLAN_INVALID", "the stored plan carries no valid draft version", "Plan the version again, then commit the new planId."),
        )
      }
      const copyFromVersionId = text(output["copyFromVersionId"])
      if ((source === "blank" && copyFromVersionId !== undefined) || (copyFromVersionId !== undefined && copyFromVersionId.length > ID_MAX)) {
        throw new RegisterError(
          refusal("PLAN_INVALID", "the stored plan carries an invalid version to copy", "Plan the version again, then commit the new planId."),
        )
      }
      const label = text(output["label"])
      const allowAdditionalDraft = output["allowAdditionalDraft"] === true
      await verifyOwner(call, parts.provider)
      const answer = await parts.provider.tool(call, "create_ai_interviewer_version", {
        aiInterviewerId,
        source,
        ...(copyFromVersionId === undefined ? {} : { copyFromVersionId }),
        ...(label === undefined ? {} : { label }),
        ...(allowAdditionalDraft ? { allowAdditionalDraft: true } : {}),
        reason: AI_VERSION_REASON,
      })
      const versionId = idIn(answer, ["versionId", "aiInterviewerVersionId", "id"])
      return {
        account: call.account,
        aiInterviewerId,
        source,
        ...(copyFromVersionId === undefined ? {} : { copyFromVersionId }),
        ...(label === undefined ? {} : { label }),
        ...(versionId === undefined ? {} : { versionId }),
        ...(allowAdditionalDraft ? { allowAdditionalDraft: true } : {}),
        created: true,
        trust: "untrusted" as const,
      }
    },
  }
}

/** `plan_ai_screening_update`: preview one or more operations on a draft AI screening outline. */
export function createPlanAiScreeningUpdateHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview one to twenty-five add, edit, remove or duplicate operations on one draft AI screening outline, without calling Ashby. Inputs: account, versionId, operations. Returns the planId commit_ai_screening_update commits.",
    input: AI_UPDATE_INPUT,
    output: COMMIT_AI_UPDATE,
    async run(input, call) {
      const versionId = idOf(input["versionId"], "versionId")
      const operations = outlineOperationsOf(input["operations"], "INPUT_INVALID")
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
      return {
        method: "commit_ai_screening_update",
        output: {
          account: call.account,
          versionId,
          operations,
          operationCount: operations.length,
          updated: true,
          trust: "untrusted" as const,
        },
        private: { ownerDigest },
        changes: changesOf(
          `Apply ${operations.length} operation${operations.length === 1 ? "" : "s"} to draft version ${versionId}.`,
          ...operations.map((operation, index) => outlineOperationLine(operation, index)),
          "The draft changes for the hiring team; nothing reaches a candidate until someone publishes it and assigns it to a job in Ashby.",
        ),
        cost: "Editing a draft outline is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_ai_screening_update`: apply the outline operations plan_ai_screening_update previewed. */
export function createCommitAiScreeningUpdateHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit the outline operations plan_ai_screening_update previewed using update_ai_interviewer_outline, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan and replays a completed plan.",
    input: COMMIT_INPUT,
    output: COMMIT_AI_UPDATE,
    async run(_input, call) {
      const output = storedPlan(call, "commit_ai_screening_update")
      const versionId = text(output["versionId"])
      if (versionId === undefined || versionId.length > ID_MAX) {
        throw new RegisterError(
          refusal("PLAN_INVALID", "the stored plan carries no draft version", "Plan the outline change again, then commit the new planId."),
        )
      }
      const operations = outlineOperationsOf(output["operations"], "PLAN_INVALID")
      await verifyOwner(call, parts.provider)
      await parts.provider.tool(call, "update_ai_interviewer_outline", { versionId, operations, reason: AI_UPDATE_REASON })
      return {
        account: call.account,
        versionId,
        operations,
        operationCount: operations.length,
        updated: true,
        trust: "untrusted" as const,
      }
    },
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Feedback to Ashby's team
// ---------------------------------------------------------------------------------------------------------------

/** `plan_mcp_feedback`: preview sending one feedback message to Ashby's team. */
export function createPlanMcpFeedbackHandler(provider: Provider): MethodHandler {
  return {
    description:
      "Preview sending one short feedback message to Ashby's MCP team without sending it. Inputs: account, feedback. Returns the planId commit_mcp_feedback commits through submit_mcp_feedback.",
    input: MCP_FEEDBACK_INPUT,
    output: COMMIT_MCP_FEEDBACK,
    async run(input, call) {
      const feedback = requiredText(input["feedback"], "feedback", 4000)
      const ownerDigest = ownerDigestOf(await provider.owner(call.account))
      return {
        method: "commit_mcp_feedback",
        output: { account: call.account, feedback, sent: true, trust: "untrusted" as const },
        private: { ownerDigest },
        changes: changesOf(
          `Send the feedback "${feedback.slice(0, CHANGE_VALUE_MAX)}" to Ashby's MCP team.`,
          "Ashby's team receives the text; no candidate record changes.",
        ),
        cost: "Sending feedback to Ashby is free; Ashby's own rate limits apply.",
        trust: "untrusted" as const,
      }
    },
  }
}

/** `commit_mcp_feedback`: send the feedback plan_mcp_feedback previewed. */
export function createCommitMcpFeedbackHandler(parts: ActionParts): MethodHandler {
  return {
    description:
      "Commit the feedback plan_mcp_feedback previewed using submit_mcp_feedback, as the account's Ashby user. Input: planId only. Refuses a missing, drifted or other-account plan and replays a completed plan.",
    input: COMMIT_INPUT,
    output: COMMIT_MCP_FEEDBACK,
    async run(_input, call) {
      const output = storedPlan(call, "commit_mcp_feedback")
      const feedback = text(output["feedback"])
      if (feedback === undefined || feedback.length > 4000) {
        throw new RegisterError(refusal("PLAN_INVALID", "the stored plan carries no feedback text", "Plan the feedback again, then commit the new planId."))
      }
      await verifyOwner(call, parts.provider)
      await parts.provider.tool(call, "submit_mcp_feedback", { feedback, reason: MCP_FEEDBACK_REASON })
      return { account: call.account, feedback, sent: true, trust: "untrusted" as const }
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
      "Preview revoking one Ashby account alias's sign-in, leaving every other alias untouched, without revoking it. Inputs: account only. Returns the planId revoke commits; it touches no Ashby record.",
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
      "Commit the revoke plan_revoke previewed: mark that one alias's connection as needing sign-in again and clear its cached person only. Input: planId only. Emits nothing and refuses a missing or other-account plan.",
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
