/**
 * Proof for issue #236 on the byte-checked packed entry and the embedded OpenCode 2.6.7 SDK host.
 *
 * The packed v0.0.12 archive is checksum-verified and the v0.0.13 tarball is compared byte-for-byte with dist/index.js
 * by `test/support/packed-host.ts`. Each call records fresh host permission requests with their action and resources,
 * provider and effect tracing, exact state, and account registrations; declines dispatch nothing, fresh approvals
 * dispatch once, replays reuse the cached answer with no second provider attempt, account changes survive and clear
 * persisted host storage across reopened hosts, and event cursors continue across restarts with owner and time bounds.
 * This is independent synthetic evidence, not a generic `runConformance` run or a release qualification.
 */
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { decodeBoundCursor } from "@we-the-rebel-alliance/plugin-contract/cursor"
import { eventHash, resultProblems, type SourceEvent } from "@we-the-rebel-alliance/plugin-contract/events"
import { afterAll, beforeAll, describe, expect, test } from "vitest"
import {
  APPLICATION,
  type BackendRequestRecord,
  CANDIDATE,
  createBackend,
  disposePackedEntry,
  FORM,
  installFakeFetch,
  JOB,
  KEY,
  type PackedRelease,
  PERSON,
  startPackedHost,
} from "../support/packed-host.ts"

const HOME_KEYS = ["HOME", "XDG_CONFIG_HOME", "XDG_CACHE_HOME", "XDG_DATA_HOME", "XDG_STATE_HOME"] as const
type HomeKey = (typeof HOME_KEYS)[number]

const previousHome = new Map<HomeKey, string | undefined>()
let home = ""

beforeAll(async () => {
  home = await mkdtemp(join(tmpdir(), "ashby-proof-home-"))
  for (const key of HOME_KEYS) previousHome.set(key, process.env[key])
  process.env["HOME"] = home
  process.env["XDG_CONFIG_HOME"] = join(home, "config")
  process.env["XDG_CACHE_HOME"] = join(home, "cache")
  process.env["XDG_DATA_HOME"] = join(home, "data")
  process.env["XDG_STATE_HOME"] = join(home, "state")
})

afterAll(async () => {
  disposePackedEntry()
  for (const key of HOME_KEYS) {
    const value = previousHome.get(key)
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  await rm(home, { recursive: true, force: true })
})

const useDataHome = async (): Promise<{ readonly path: string; readonly restore: () => void }> => {
  const path = await mkdtemp(join(home, "data-"))
  const before = process.env["XDG_DATA_HOME"]
  process.env["XDG_DATA_HOME"] = path
  return {
    path,
    restore: () => {
      if (before === undefined) delete process.env["XDG_DATA_HOME"]
      else process.env["XDG_DATA_HOME"] = before
    },
  }
}

const stateOf = (backend: ReturnType<typeof createBackend>): string =>
  JSON.stringify({
    scorecards: backend.scorecards,
    notes: backend.notes,
    stages: backend.stages,
    candidates: backend.candidates,
    applications: backend.applications,
    aiInterviewers: backend.aiInterviewers,
    aiVersions: backend.aiVersions,
    aiOutlines: backend.aiOutlines,
    mcpFeedback: backend.mcpFeedback,
    next: backend.next,
  })

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const basicAuth = (key: string): string => `Basic ${Buffer.from(`${key}:`, "utf8").toString("base64")}`

const API_HEADERS = {
  authorization: basicAuth(KEY),
  "content-type": "application/json",
  accept: "application/json",
  "ashby-version": "2026-01-01",
} as const

const apiRequest = (operation: string, args: Readonly<Record<string, unknown>>, onBehalfOf?: string): BackendRequestRecord => ({
  account: "work",
  operation,
  args,
  method: "POST",
  headers: { ...API_HEADERS, ...(onBehalfOf === undefined ? {} : { "x-on-behalf-of": onBehalfOf }) },
  body: JSON.stringify(args),
  json: args,
})

const planIdOf = (answer: { readonly ok: boolean; readonly output?: unknown }): string => {
  expect(answer.ok).toBe(true)
  const value = answer.output as { readonly planId?: unknown } | undefined
  expect(typeof value?.planId).toBe("string")
  return String(value?.planId)
}

type BackendRequest = BackendRequestRecord

interface ExpectedEffect {
  readonly operation: string
  readonly account: string
  readonly target: string
}

interface ActionCase {
  readonly id: string
  readonly preview: string
  readonly input: Readonly<Record<string, unknown>>
  readonly commit: string
  readonly resources: readonly string[]
  readonly previewRequests: readonly BackendRequest[]
  readonly requests: readonly BackendRequest[]
  readonly effects: readonly ExpectedEffect[]
  readonly answer: Readonly<Record<string, unknown>>
  readonly mutate: (state: Record<string, any>) => void
}

const NOTE_TEXT = "Strong systems background; keep for the platform role."
const SCORECARD_TEXT = "Strong systems design, clear trade-offs."
const STAGE_ID = "stage-onsite-01"
const FEEDBACK_TEXT = "The filter_records tool needs a clearer date example."
const SCORECARD_INSTANCE = "00000000-0000-4000-8000-000000000001"
const REASONS = {
  note: "Add a note to a candidate profile for the signed-in user.",
  stage: "Move an application to another stage because the signed-in user asked for it.",
  candidate: "Create a candidate record from the details the signed-in user gave.",
  consider: "Add a candidate to a job's first stage because the signed-in user asked for it.",
  aiCreate: "Create an AI screening interviewer because the signed-in user asked for it.",
  aiVersion: "Create a draft AI screening interviewer version because the signed-in user asked for it.",
  aiUpdate: "Edit a draft AI screening outline because the signed-in user asked for it.",
  mcpFeedback: "Report a limitation or problem to Ashby's MCP team because the signed-in user asked for it.",
} as const

const SCORECARD_FIELDS = [
  { path: "technical_score", value: { score: 4 } },
  { path: "feedback", value: { type: "text/plain", value: SCORECARD_TEXT } },
]

const scorecardPreview: readonly BackendRequest[] = [
  apiRequest("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }),
  apiRequest("user.search", { email: "ana@example.test" }),
]

const ACTIONS: readonly ActionCase[] = [
  {
    id: "scorecard",
    preview: "plan_scorecard",
    input: {
      applicationId: APPLICATION,
      formDefinitionId: FORM,
      interviewEventId: "3ae2b801-19f6-41ef-ad28-214bd731948f",
      score: 4,
      text: SCORECARD_TEXT,
    },
    commit: "submit_scorecard",
    resources: ["work:user.search", "work:applicationFeedback.submit"],
    previewRequests: scorecardPreview,
    requests: [
      ...scorecardPreview,
      apiRequest(
        "applicationFeedback.submit",
        {
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          feedbackForm: { fieldSubmissions: SCORECARD_FIELDS },
          userId: PERSON,
          interviewEventId: "3ae2b801-19f6-41ef-ad28-214bd731948f",
        },
        PERSON,
      ),
    ],
    effects: [{ operation: "applicationFeedback.submit", account: "work", target: `application:${APPLICATION}` }],
    answer: {
      account: "work",
      applicationId: APPLICATION,
      formDefinitionId: FORM,
      submittedFormInstanceId: SCORECARD_INSTANCE,
      score: 4,
      attributedTo: "ana@example.test",
      trust: "untrusted",
    },
    mutate: (state) => {
      state.next.scorecard = 1
      state.scorecards[SCORECARD_INSTANCE] = {
        account: "work",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        interviewEventId: "3ae2b801-19f6-41ef-ad28-214bd731948f",
        userId: PERSON,
        onBehalfOf: PERSON,
        fieldSubmissions: SCORECARD_FIELDS,
      }
    },
  },
  {
    id: "note",
    preview: "plan_note",
    input: { candidateId: CANDIDATE, note: NOTE_TEXT },
    commit: "commit_note",
    resources: ["work:add_note_to_candidate"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "add_note_to_candidate",
        args: { candidateId: CANDIDATE, noteText: NOTE_TEXT, reason: REASONS.note },
      },
    ],
    effects: [{ operation: "add_note_to_candidate", account: "work", target: `candidate:${CANDIDATE}` }],
    answer: { account: "work", candidateId: CANDIDATE, note: NOTE_TEXT, added: true, trust: "untrusted" },
    mutate: (state) => {
      state.next.note = 1
      state.notes["note-1"] = { account: "work", candidateId: CANDIDATE, noteText: NOTE_TEXT, reason: REASONS.note }
    },
  },
  {
    id: "stage-change",
    preview: "plan_stage_change",
    input: { applicationId: APPLICATION, stageId: STAGE_ID },
    commit: "commit_stage_change",
    resources: ["work:change_application_stage"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "change_application_stage",
        args: { applicationId: APPLICATION, stageId: STAGE_ID, reason: REASONS.stage },
      },
    ],
    effects: [{ operation: "change_application_stage", account: "work", target: `application:${APPLICATION}` }],
    answer: { account: "work", applicationId: APPLICATION, stageId: STAGE_ID, moved: true, trust: "untrusted" },
    mutate: (state) => {
      state.stages[APPLICATION] = {
        account: "work",
        previousStageId: "stage-review",
        stageId: STAGE_ID,
        reason: REASONS.stage,
      }
    },
  },
  {
    id: "candidate-create",
    preview: "plan_candidate_create",
    input: { name: "Robin Example", email: "robin@example.test" },
    commit: "commit_candidate_create",
    resources: ["work:create_candidate"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "create_candidate",
        args: { name: "Robin Example", email: "robin@example.test", reason: REASONS.candidate },
      },
    ],
    effects: [{ operation: "create_candidate", account: "work", target: "candidate:cand-1" }],
    answer: {
      account: "work",
      candidateId: "cand-1",
      name: "Robin Example",
      email: "robin@example.test",
      created: true,
      trust: "untrusted",
    },
    mutate: (state) => {
      state.next.candidate = 1
      state.candidates["cand-1"] = {
        account: "work",
        name: "Robin Example",
        email: "robin@example.test",
        reason: REASONS.candidate,
      }
    },
  },
  {
    id: "candidate-consider",
    preview: "plan_candidate_consider",
    input: { candidateId: CANDIDATE, jobId: JOB },
    commit: "commit_candidate_consider",
    resources: ["work:consider_candidate_for_job"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "consider_candidate_for_job",
        args: { candidateId: CANDIDATE, jobId: JOB, reason: REASONS.consider },
      },
    ],
    effects: [{ operation: "consider_candidate_for_job", account: "work", target: `application:${CANDIDATE}:${JOB}` }],
    answer: { account: "work", candidateId: CANDIDATE, jobId: JOB, applied: true, trust: "untrusted" },
    mutate: (state) => {
      state.applications[`${CANDIDATE}:${JOB}`] = {
        account: "work",
        candidateId: CANDIDATE,
        jobId: JOB,
        stageId: "stage-first",
        reason: REASONS.consider,
      }
    },
  },
  {
    id: "ai-screening-create",
    preview: "plan_ai_screening_create",
    input: { internalTitle: "Platform screening", externalTitle: "Platform role screen" },
    commit: "commit_ai_screening_create",
    resources: ["work:create_ai_interviewer"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "create_ai_interviewer",
        args: { internalTitle: "Platform screening", externalTitle: "Platform role screen", reason: REASONS.aiCreate },
      },
    ],
    effects: [{ operation: "create_ai_interviewer", account: "work", target: "aiInterviewer:ai-1" }],
    answer: {
      account: "work",
      internalTitle: "Platform screening",
      externalTitle: "Platform role screen",
      interviewerId: "ai-1",
      created: true,
      trust: "untrusted",
    },
    mutate: (state) => {
      state.next.aiInterviewer = 1
      state.aiInterviewers["ai-1"] = {
        account: "work",
        internalTitle: "Platform screening",
        externalTitle: "Platform role screen",
        reason: REASONS.aiCreate,
      }
    },
  },
  {
    id: "ai-screening-version",
    preview: "plan_ai_screening_version",
    input: { aiInterviewerId: "ai-1001", source: "blank" },
    commit: "commit_ai_screening_version",
    resources: ["work:create_ai_interviewer_version"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "create_ai_interviewer_version",
        args: { aiInterviewerId: "ai-1001", source: "blank", reason: REASONS.aiVersion },
      },
    ],
    effects: [{ operation: "create_ai_interviewer_version", account: "work", target: "aiVersion:ver-1" }],
    answer: {
      account: "work",
      aiInterviewerId: "ai-1001",
      source: "blank",
      versionId: "ver-1",
      created: true,
      trust: "untrusted",
    },
    mutate: (state) => {
      state.next.aiVersion = 1
      state.aiVersions["ver-1"] = {
        account: "work",
        aiInterviewerId: "ai-1001",
        source: "blank",
        reason: REASONS.aiVersion,
      }
      state.aiOutlines["ver-1"] = []
    },
  },
  {
    id: "ai-screening-update",
    preview: "plan_ai_screening_update",
    input: { versionId: "ver-2002", operations: [{ action: "add_section", name: "Scale" }] },
    commit: "commit_ai_screening_update",
    resources: ["work:update_ai_interviewer_outline"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "update_ai_interviewer_outline",
        args: {
          versionId: "ver-2002",
          operations: [{ action: "add_section", name: "Scale" }],
          reason: REASONS.aiUpdate,
        },
      },
    ],
    effects: [{ operation: "update_ai_interviewer_outline", account: "work", target: "aiVersion:ver-2002" }],
    answer: {
      account: "work",
      versionId: "ver-2002",
      operations: [{ action: "add_section", name: "Scale" }],
      operationCount: 1,
      updated: true,
      trust: "untrusted",
    },
    mutate: (state) => {
      state.next.section = 1
      state.aiOutlines["ver-2002"] = [
        {
          id: "section-existing",
          name: "Existing",
          topics: [{ id: "topic-existing", name: "Existing question", question: "Tell me about a system you ran." }],
        },
        { id: "section-1", name: "Scale", topics: [] },
      ]
    },
  },
  {
    id: "mcp-feedback",
    preview: "plan_mcp_feedback",
    input: { feedback: FEEDBACK_TEXT },
    commit: "commit_mcp_feedback",
    resources: ["work:submit_mcp_feedback"],
    previewRequests: [],
    requests: [
      {
        account: "work",
        operation: "submit_mcp_feedback",
        args: { feedback: FEEDBACK_TEXT, reason: REASONS.mcpFeedback },
      },
    ],
    effects: [{ operation: "submit_mcp_feedback", account: "work", target: "feedback:feedback-1" }],
    answer: { account: "work", feedback: FEEDBACK_TEXT, sent: true, trust: "untrusted" },
    mutate: (state) => {
      state.next.mcpFeedback = 1
      state.mcpFeedback["feedback-1"] = { account: "work", feedback: FEEDBACK_TEXT, reason: REASONS.mcpFeedback }
    },
  },
  {
    id: "revoke",
    preview: "plan_revoke",
    input: {},
    commit: "revoke",
    resources: ["work:*"],
    previewRequests: [],
    requests: [],
    effects: [],
    answer: { account: "work", revoked: true, trust: "untrusted" },
    mutate: () => {},
  },
]

const PREVIEW_ANSWERS: Record<string, Readonly<Record<string, unknown>>> = {
  scorecard: {
    method: "submit_scorecard",
    output: {
      account: "work",
      applicationId: APPLICATION,
      formDefinitionId: FORM,
      interviewEventId: "3ae2b801-19f6-41ef-ad28-214bd731948f",
      score: 4,
      text: SCORECARD_TEXT,
      attributedTo: "ana@example.test",
      trust: "untrusted",
    },
    changes: [
      `Submit 4 of Technical Score and the scorecard's text on the form Interview Scorecard for application ${APPLICATION}, credited to ana@example.test.`,
    ],
    cost: "Submitting a scorecard is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  note: {
    method: "commit_note",
    output: { account: "work", candidateId: CANDIDATE, note: NOTE_TEXT, added: true, trust: "untrusted" },
    changes: [
      `Add the note "${NOTE_TEXT}" to candidate ${CANDIDATE}.`,
      "Everyone with access to the candidate profile sees the note, and people following the candidate may be notified. The candidate is not emailed.",
    ],
    cost: "Adding a note is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  "stage-change": {
    method: "commit_stage_change",
    output: { account: "work", applicationId: APPLICATION, stageId: STAGE_ID, moved: true, trust: "untrusted" },
    changes: [
      `May email the candidate. Move application ${APPLICATION} to stage ${STAGE_ID}.`,
      "The hiring team sees the new stage, and the stage's automatic activities run.",
    ],
    cost: "Moving a stage is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  "candidate-create": {
    method: "commit_candidate_create",
    output: { account: "work", name: "Robin Example", email: "robin@example.test", created: true, trust: "untrusted" },
    changes: ["Create a candidate named Robin Example with the email robin@example.test.", "Everyone with access to candidates sees the new record."],
    cost: "Creating a candidate is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  "candidate-consider": {
    method: "commit_candidate_consider",
    output: { account: "work", candidateId: CANDIDATE, jobId: JOB, applied: true, trust: "untrusted" },
    changes: [
      `May email the candidate. Add candidate ${CANDIDATE} to the first stage of job ${JOB}.`,
      "The job's hiring team sees the new application, and that stage's automatic activities run.",
    ],
    cost: "Adding a candidate to a job is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  "ai-screening-create": {
    method: "commit_ai_screening_create",
    output: {
      account: "work",
      internalTitle: "Platform screening",
      externalTitle: "Platform role screen",
      created: true,
      trust: "untrusted",
    },
    changes: [
      'Create a blank AI screening interviewer with the internal title "Platform screening" and the external title "Platform role screen".',
      "It starts as an empty draft outline, which the hiring team sees; nothing reaches a candidate until someone publishes it and assigns it to a job in Ashby.",
    ],
    cost: "Creating an AI screening interviewer is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  "ai-screening-version": {
    method: "commit_ai_screening_version",
    output: { account: "work", aiInterviewerId: "ai-1001", source: "blank", created: true, trust: "untrusted" },
    changes: [
      "Create a blank draft version of AI interviewer ai-1001.",
      "It changes only a draft; the hiring team sees it, and nothing reaches a candidate until someone publishes it and assigns it to a job in Ashby.",
    ],
    cost: "Creating a draft version is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  "ai-screening-update": {
    method: "commit_ai_screening_update",
    output: {
      account: "work",
      versionId: "ver-2002",
      operations: [{ action: "add_section", name: "Scale" }],
      operationCount: 1,
      updated: true,
      trust: "untrusted",
    },
    changes: [
      "Apply 1 operation to draft version ver-2002.",
      '1. add_section "Scale".',
      "The draft changes for the hiring team; nothing reaches a candidate until someone publishes it and assigns it to a job in Ashby.",
    ],
    cost: "Editing a draft outline is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  "mcp-feedback": {
    method: "commit_mcp_feedback",
    output: { account: "work", feedback: FEEDBACK_TEXT, sent: true, trust: "untrusted" },
    changes: [`Send the feedback "${FEEDBACK_TEXT}" to Ashby's MCP team.`, "Ashby's team receives the text; no candidate record changes."],
    cost: "Sending feedback to Ashby is free; Ashby's own rate limits apply.",
    trust: "untrusted",
  },
  revoke: {
    method: "revoke",
    output: { account: "work", revoked: true, trust: "untrusted" },
    changes: [
      'Revoke the Ashby sign-in for account "work" only. Other aliases keep their sign-ins.',
      "Nothing in Ashby changes: the alias signs in again before its next call.",
    ],
    cost: "Revoking a sign-in is free.",
    trust: "untrusted",
  },
}

const traceAfter = (backend: ReturnType<typeof createBackend>, start: number): string[] => backend.trace.slice(start)

const expectFreshAsk = (
  asked: readonly { readonly requestID: string; readonly action: string; readonly resources: readonly string[]; readonly decision: string }[],
  start: number,
  action: string,
  resources: readonly string[],
  decision: "approve" | "deny",
  priorRequestIDs: Set<string>,
): string => {
  const fresh = asked.slice(start)
  expect(fresh).toHaveLength(1)
  expect(fresh[0]).toMatchObject({ action, resources, decision })
  expect(fresh[0]!.requestID).not.toBe("")
  expect(priorRequestIDs.has(fresh[0]!.requestID)).toBe(false)
  priorRequestIDs.add(fresh[0]!.requestID)
  return fresh[0]!.requestID
}

const expectNoDispatchBeforeDecision = (
  trace: readonly string[],
  requestID: string,
  action: string,
  resources: readonly string[],
  decision: string,
  expectDispatch = false,
): void => {
  const requestLine = `permission:request:${requestID}:${action}:${resources.join(",")}`
  const prereplyLine = `permission:prereply:${requestID}:${decision}`
  const decisionLine = `permission:decision:${requestID}:${decision}`
  const decisionIndex = trace.indexOf(decisionLine)
  expect(decisionIndex).toBeGreaterThanOrEqual(0)
  expect(trace.slice(0, decisionIndex)).toEqual([requestLine, prereplyLine])
  expect(trace[decisionIndex]).toBe(decisionLine)
  const after = trace.slice(decisionIndex + 1)
  if (expectDispatch) {
    expect(after.some((line) => line.startsWith("provider:") || line.startsWith("effect:") || line.startsWith("status:"))).toBe(true)
  } else {
    expect(after).toEqual([])
  }
}

const assertRevokedAccounts = async (host: Awaited<ReturnType<typeof startPackedHost>>): Promise<void> => {
  expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
  const listed = await host.call("accounts_list", {})
  expect(listed.ok).toBe(true)
  if (listed.ok) {
    expect(listed.output).toEqual({
      accounts: [
        { account: "work", server: "ashby-work", integrationID: "ashby-work", active: false },
        {
          account: "personal",
          server: "ashby-personal",
          integrationID: "ashby-personal",
          credentialID: "cred-personal",
          label: "Ashby (personal)",
          active: true,
        },
      ],
      trust: "untrusted",
    })
  }
}

describe.each(["0.0.12", "0.0.13"] as const)("ten actions on the packed %s entry", (release: PackedRelease) => {
  test("require a fresh permission decision, refuse before any dispatch, approve once and replay without a second attempt", async () => {
    const project = await mkdtemp(join(home, `actions-${release}-`))
    const data = await useDataHome()
    const backend = createBackend()
    const restoreFetch = installFakeFetch(backend, KEY)
    const pluginOptions = { access: "ask-changes", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" }, personal: {} } }
    const host = await startPackedHost(project, backend, pluginOptions, release)
    try {
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      // Negative account routing: a work plan cannot be committed under the sibling alias and writes nothing.
      const wrongPlan = await host.call("plan_note", { account: "work", candidateId: CANDIDATE, note: "Wrong account plan." }, "approve")
      const wrongPlanId = planIdOf(wrongPlan)
      const wrongAccountBefore = { effects: backend.effects.length, requests: backend.requests.length, state: stateOf(backend) }
      const wrongAccount = await host.call("commit_note", { account: "personal", planId: wrongPlanId }, "approve")
      expect(wrongAccount.ok).toBe(false)
      expect(["PLAN_INVALID", "INPUT_INVALID", "rpc.invalid_input"]).toContain(wrongAccount.code)
      expect(backend.effects.length).toBe(wrongAccountBefore.effects)
      expect(backend.requests.length).toBe(wrongAccountBefore.requests)
      expect(stateOf(backend)).toBe(wrongAccountBefore.state)
      const requestIDs = new Set<string>()
      const expectedState = JSON.parse(stateOf(backend)) as Record<string, any>
      for (const item of ACTIONS) {
        const beforePreview = {
          asked: host.asked.length,
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
          statuses: host.statusChanges.length,
        }
        const previewState = clone(expectedState)
        const plan = await host.call(item.preview, { account: "work", ...item.input }, "deny")
        const planId = planIdOf(plan)
        expect(plan.ok).toBe(true)
        if (plan.ok) {
          const planOutput = plan.output as Record<string, unknown>
          expect(Object.keys(planOutput).sort()).toEqual(["changes", "cost", "method", "output", "planId", "trust"])
          const { planId: answeredPlanId, ...previewAnswer } = planOutput
          expect(answeredPlanId).toBe(planId)
          expect(previewAnswer).toEqual(PREVIEW_ANSWERS[item.id])
        }
        expect({ id: item.id, previewEffects: backend.effects.length }).toEqual({ id: item.id, previewEffects: beforePreview.effects })
        expect(host.statusChanges.length).toBe(beforePreview.statuses)
        expect(JSON.parse(stateOf(backend))).toEqual(previewState)
        expect(backend.requests.slice(beforePreview.requests)).toEqual(item.previewRequests)
        expect(backend.calls.slice(beforePreview.calls)).toEqual(item.previewRequests)
        expect(host.asked.length).toBe(beforePreview.asked)
        const afterPreview = {
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
          statuses: host.statusChanges.length,
          state: JSON.parse(stateOf(backend)),
        }

        const denyStart = {
          asked: host.asked.length,
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
          statuses: host.statusChanges.length,
        }
        const refused = await host.call(item.commit, { planId }, "deny")
        expect({ id: item.id, ok: refused.ok, code: refused.code, output: refused.output }).toEqual({
          id: item.id,
          ok: false,
          code: "PERMISSION_DENIED",
          output: undefined,
        })
        const denyID = expectFreshAsk(host.asked, denyStart.asked, `ashby.${item.commit}`, item.resources, "deny", requestIDs)
        expectNoDispatchBeforeDecision(traceAfter(backend, denyStart.trace), denyID, `ashby.${item.commit}`, item.resources, "deny")
        expect(backend.effects.length).toBe(denyStart.effects)
        expect(backend.requests.length).toBe(denyStart.requests)
        expect(backend.calls.length).toBe(denyStart.calls)
        expect(host.statusChanges.length).toBe(denyStart.statuses)
        expect(JSON.parse(stateOf(backend))).toEqual(previewState)
        expect(afterPreview.state).toEqual(previewState)

        const approveStart = {
          asked: host.asked.length,
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
          statuses: host.statusChanges.length,
        }
        const approved = await host.call(item.commit, { planId }, "approve")
        expect({ id: item.id, ok: approved.ok, message: approved.message }).toEqual({ id: item.id, ok: true, message: undefined })
        if (approved.ok) expect(approved.output).toEqual(item.answer)
        const approveID = expectFreshAsk(host.asked, approveStart.asked, `ashby.${item.commit}`, item.resources, "approve", requestIDs)
        expect(approveID).not.toBe(denyID)
        const approveTrace = traceAfter(backend, approveStart.trace)
        expectNoDispatchBeforeDecision(
          approveTrace,
          approveID,
          `ashby.${item.commit}`,
          item.resources,
          "approve",
          item.requests.length > 0 || item.id === "revoke",
        )
        expect(backend.requests.slice(beforePreview.requests)).toEqual(item.requests)
        expect(backend.calls.slice(beforePreview.calls)).toEqual(item.requests)
        expect(backend.effects.slice(approveStart.effects)).toEqual(item.effects)
        expect(backend.effects.length).toBe(approveStart.effects + item.effects.length)
        if (item.id === "revoke") {
          expect(host.statusChanges.slice(approveStart.statuses)).toEqual([
            {
              integrationID: "ashby-work",
              status: {
                status: "needs_auth",
                message: "The Ashby sign-in for work was revoked. Sign in again to use this account.",
              },
            },
          ])
          await assertRevokedAccounts(host)
        } else {
          expect(host.statusChanges.length).toBe(approveStart.statuses)
        }
        item.mutate(expectedState)
        expect(JSON.parse(stateOf(backend))).toEqual(expectedState)
        const afterApproval = {
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
          state: stateOf(backend),
          statuses: host.statusChanges.length,
        }

        const replayRefuseStart = { asked: host.asked.length, trace: backend.trace.length }
        const replayRefused = await host.call(item.commit, { planId }, "deny")
        expect({ id: item.id, ok: replayRefused.ok, code: replayRefused.code, output: replayRefused.output }).toEqual({
          id: item.id,
          ok: false,
          code: "PERMISSION_DENIED",
          output: undefined,
        })
        const replayRefuseID = expectFreshAsk(host.asked, replayRefuseStart.asked, `ashby.${item.commit}`, item.resources, "deny", requestIDs)
        expectNoDispatchBeforeDecision(traceAfter(backend, replayRefuseStart.trace), replayRefuseID, `ashby.${item.commit}`, item.resources, "deny")

        const replayStart = { asked: host.asked.length, trace: backend.trace.length }
        const replayed = await host.call(item.commit, { planId }, "approve")
        expect({ id: item.id, ok: replayed.ok, message: replayed.message }).toEqual({ id: item.id, ok: true, message: undefined })
        if (replayed.ok) expect(replayed.output).toEqual(item.answer)
        if (replayed.ok && approved.ok) expect(replayed.output).toEqual(approved.output)
        const replayID = expectFreshAsk(host.asked, replayStart.asked, `ashby.${item.commit}`, item.resources, "approve", requestIDs)
        expect(replayID).not.toBe(approveID)
        const replayTrace = traceAfter(backend, replayStart.trace)
        expect(replayTrace).toEqual([
          `permission:request:${replayID}:ashby.${item.commit}:${item.resources.join(",")}`,
          `permission:prereply:${replayID}:approve`,
          `permission:decision:${replayID}:approve`,
        ])
        expect(backend.effects.length).toBe(afterApproval.effects)
        expect(backend.requests.length).toBe(afterApproval.requests)
        expect(backend.calls.length).toBe(afterApproval.calls)
        expect(stateOf(backend)).toBe(afterApproval.state)
        expect(host.statusChanges.length).toBe(afterApproval.statuses)
        if (item.id === "revoke") await assertRevokedAccounts(host)
      }
      expect(JSON.parse(stateOf(backend))).toEqual(expectedState)
      expect(requestIDs.size).toBe(ACTIONS.length * 4)
      expect(new Set(host.asked.map((ask) => ask.requestID)).size).toBe(host.asked.length)
    } finally {
      await host.close()
      restoreFetch()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 180_000)

  test("surfaces a permission reply failure before any decision or provider dispatch", async () => {
    const project = await mkdtemp(join(home, `reply-failure-${release}-`))
    const data = await useDataHome()
    const backend = createBackend()
    const restoreFetch = installFakeFetch(backend, KEY)
    const pluginOptions = { access: "ask-changes", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" }, personal: {} } }
    const host = await startPackedHost(project, backend, pluginOptions, release)
    try {
      const plan = await host.call("plan_note", { account: "work", candidateId: CANDIDATE, note: "Reply failure probe." }, "deny")
      const planId = planIdOf(plan)
      host.failNextPermissionReply("synthetic host rejected the reply")
      const start = {
        asked: host.asked.length,
        trace: backend.trace.length,
        effects: backend.effects.length,
        requests: backend.requests.length,
        calls: backend.calls.length,
        state: stateOf(backend),
      }
      const failed = await host.call("commit_note", { planId }, "approve")
      expect(failed).toEqual({ ok: false, code: "UNAVAILABLE", message: "permission reply failed: synthetic host rejected the reply" })
      const fresh = host.asked.slice(start.asked)
      expect(fresh).toHaveLength(1)
      expect(fresh[0]).toMatchObject({ action: "ashby.commit_note", resources: ["work:add_note_to_candidate"], decision: "approve" })
      const requestID = fresh[0]!.requestID
      expect(traceAfter(backend, start.trace)).toEqual([
        `permission:request:${requestID}:ashby.commit_note:work:add_note_to_candidate`,
        `permission:prereply:${requestID}:approve`,
        `permission:reply-error:${requestID}`,
      ])
      expect(backend.effects.length).toBe(start.effects)
      expect(backend.requests.length).toBe(start.requests)
      expect(backend.calls.length).toBe(start.calls)
      expect(stateOf(backend)).toBe(start.state)
    } finally {
      await host.close()
      restoreFetch()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 120_000)
})

describe.each(["0.0.12", "0.0.13"] as const)("dynamic account storage and registrations on the packed %s entry", (release: PackedRelease) => {
  test("persists additions, refusals and removals across reopened hosts, keeps sibling identities and rejects a removed account's plan", async () => {
    const project = await mkdtemp(join(home, `accounts-${release}-`))
    const data = await useDataHome()
    const backend = createBackend()
    const restoreFetch = installFakeFetch(backend, KEY)
    const pluginOptions = { access: "ask-changes", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" }, personal: {} } }
    const expectedWork = {
      account: "work",
      server: "ashby-work",
      integrationID: "ashby-work",
      credentialID: "cred-work",
      label: "Ashby (work)",
      active: true,
    }
    const expectedPersonal = {
      account: "personal",
      server: "ashby-personal",
      integrationID: "ashby-personal",
      credentialID: "cred-personal",
      label: "Ashby (personal)",
      active: true,
    }
    const expectedTemp = {
      account: "temp",
      server: "ashby-temp",
      integrationID: "ashby-temp",
      credentialID: "cred-temp",
      label: "Ashby (temp)",
      active: true,
    }
    const resources = ["default:*"]
    const initialState = stateOf(backend)
    let host: Awaited<ReturnType<typeof startPackedHost>> | undefined
    const open = () => startPackedHost(project, backend, pluginOptions, release)
    const expectAccounts = async (expected: readonly Record<string, unknown>[]): Promise<void> => {
      const listed = await host!.call("accounts_list", {})
      expect(listed.ok).toBe(true)
      if (listed.ok) expect(listed.output).toEqual({ accounts: expected, trust: "untrusted" })
      expect(stateOf(backend)).toBe(initialState)
      expect(backend.requests).toEqual([])
      expect(backend.effects).toEqual([])
      expect(host!.statusChanges).toEqual([])
    }
    try {
      // Initial host: a refused addition leaves storage, registrations and identities untouched.
      host = await open()
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal])
      const denyAddStart = { asked: host.asked.length, trace: backend.trace.length }
      const deniedAdd = await host.call("accounts_add", { alias: "temp", label: "Temporary" }, "deny")
      expect({ ok: deniedAdd.ok, code: deniedAdd.code, output: deniedAdd.output }).toEqual({
        ok: false,
        code: "PERMISSION_DENIED",
        output: undefined,
      })
      const denyAddID = expectFreshAsk(host.asked, denyAddStart.asked, "ashby.accounts_add", resources, "deny", new Set())
      expect(traceAfter(backend, denyAddStart.trace)).toEqual([
        `permission:request:${denyAddID}:ashby.accounts_add:default:*`,
        `permission:prereply:${denyAddID}:deny`,
        `permission:decision:${denyAddID}:deny`,
      ])
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal])
      await host.close()
      host = undefined

      // Reopen immediately after the refusal: nothing persisted, then approve a fresh addition.
      host = await open()
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal])
      const addStart = { asked: host.asked.length, trace: backend.trace.length }
      const added = await host.call("accounts_add", { alias: "temp", label: "Temporary" }, "approve")
      expect(added.ok).toBe(true)
      if (added.ok) {
        expect(Object.keys(added.output as Record<string, unknown>).sort()).toEqual(["addedAt", "alias", "label", "name", "problems"])
        expect(added.output).toMatchObject({ alias: "temp", name: "ashby-temp", label: "Temporary", problems: [] })
        expect(Number.isFinite(Date.parse(String((added.output as { addedAt?: unknown }).addedAt)))).toBe(true)
      }
      const addID = expectFreshAsk(host.asked, addStart.asked, "ashby.accounts_add", resources, "approve", new Set())
      const addedAt = added.ok ? String((added.output as { readonly addedAt?: unknown }).addedAt) : ""
      const serverConfig = { type: "remote", url: "https://mcp.ashbyhq.com/mcp/v1", oauth: {}, timeout: { execution: 120_000 } }
      const addTrace = traceAfter(backend, addStart.trace)
      expect(addTrace).toHaveLength(7)
      expect(addTrace.slice(0, 3)).toEqual([
        `permission:request:${addID}:ashby.accounts_add:default:*`,
        `permission:prereply:${addID}:approve`,
        `permission:decision:${addID}:approve`,
      ])
      expect(addTrace[3]).toBe(`storage:set:accounts.dynamic.v1:${JSON.stringify([{ alias: "temp", label: "Temporary", addedAt }])}`)
      expect(addTrace[4]).toBe(`registration:set:ashby-work:${JSON.stringify(serverConfig)}`)
      expect(addTrace[5]).toBe(`registration:set:ashby-personal:${JSON.stringify(serverConfig)}`)
      expect(addTrace[6]).toBe(`registration:set:ashby-temp:${JSON.stringify(serverConfig)}`)
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-temp", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal, expectedTemp])
      await host.close()
      host = undefined

      // Reopen after the addition: the dynamic alias and registration persisted, then refuse its removal.
      host = await open()
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-temp", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal, expectedTemp])
      const denyRemoveStart = { asked: host.asked.length, trace: backend.trace.length }
      const deniedRemove = await host.call("accounts_remove", { alias: "temp" }, "deny")
      expect({ ok: deniedRemove.ok, code: deniedRemove.code, output: deniedRemove.output }).toEqual({
        ok: false,
        code: "PERMISSION_DENIED",
        output: undefined,
      })
      const denyRemoveID = expectFreshAsk(host.asked, denyRemoveStart.asked, "ashby.accounts_remove", resources, "deny", new Set())
      expect(traceAfter(backend, denyRemoveStart.trace)).toEqual([
        `permission:request:${denyRemoveID}:ashby.accounts_remove:default:*`,
        `permission:prereply:${denyRemoveID}:deny`,
        `permission:decision:${denyRemoveID}:deny`,
      ])
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-temp", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal, expectedTemp])
      await host.close()
      host = undefined

      // Reopen immediately after the removal refusal: the account remains, then approve a fresh removal.
      host = await open()
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-temp", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal, expectedTemp])
      const plan = await host.call("plan_note", { account: "temp", candidateId: CANDIDATE, note: "Temporary account note." }, "approve")
      const planId = planIdOf(plan)
      expect(stateOf(backend)).toBe(initialState)
      const removeStart = { asked: host.asked.length, trace: backend.trace.length }
      const removed = await host.call("accounts_remove", { alias: "temp" }, "approve")
      expect(removed.ok).toBe(true)
      if (removed.ok) expect(removed.output).toEqual({ alias: "temp", name: "ashby-temp", removed: true, problems: [] })
      const removeID = expectFreshAsk(host.asked, removeStart.asked, "ashby.accounts_remove", resources, "approve", new Set())
      const removeTrace = traceAfter(backend, removeStart.trace)
      expect(removeTrace).toHaveLength(7)
      expect(removeTrace.slice(0, 3)).toEqual([
        `permission:request:${removeID}:ashby.accounts_remove:default:*`,
        `permission:prereply:${removeID}:approve`,
        `permission:decision:${removeID}:approve`,
      ])
      expect(removeTrace[3]).toBe("storage:set:accounts.dynamic.v1:[]")
      expect(removeTrace[4]).toBe(`registration:set:ashby-work:${JSON.stringify(serverConfig)}`)
      expect(removeTrace[5]).toBe(`registration:set:ashby-personal:${JSON.stringify(serverConfig)}`)
      expect(removeTrace[6]).toBe("registration:remove:ashby-temp")
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal])

      const stale = await host.call("commit_note", { planId }, "approve")
      expect({ ok: stale.ok, code: stale.code }).toEqual({ ok: false, code: "ACCOUNT_UNKNOWN" })
      expect(stateOf(backend)).toBe(initialState)
      expect(backend.requests).toEqual([])
      expect(backend.effects).toEqual([])
      await host.close()
      host = undefined

      // Another fresh host proves the removal persisted and the siblings' identities remained intact.
      host = await open()
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      await expectAccounts([expectedWork, expectedPersonal])
      const closing = host
      const disposeStart = backend.trace.length
      await closing.close()
      host = undefined
      expect(closing.registeredServers()).toEqual([])
      expect(traceAfter(backend, disposeStart)).toEqual(["registration:remove:ashby-work", "registration:remove:ashby-personal"])
    } finally {
      await host?.close()
      restoreFetch()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 180_000)
})

const EVENT_PAGE_KEYS = ["account", "asOf", "cursor", "events", "more", "owner", "plugin", "source", "trust"].sort()
const EVENT_PLUGIN = "@we-the-rebel-alliance/ashby-plugin"
const LIST_REASON = "List the past interviews Ashby returns for the signed-in user as dated records for their personal timeline."

const expectedEventMetadata = (interview: {
  readonly interviewEventId: string
  readonly interviewTitle: string
  readonly jobTitle: string
  readonly startTime: string
  readonly applicationId: string
  readonly candidate: { readonly id: string; readonly name: string }
}): Readonly<Record<string, unknown>> => {
  const event = {
    source: "ashby",
    account: "work",
    external_id: interview.interviewEventId,
    kind: "meeting" as const,
    occurred_at: new Date(Date.parse(interview.startTime)).toISOString(),
    thread: null,
    actors: [{ role: "candidate" as const, id: `ashby:candidate:${interview.candidate.id}`, name: interview.candidate.name }],
    title: `${interview.interviewTitle} - ${interview.jobTitle}`,
    text: "",
    url: null,
    labels: [],
    ids: {
      interviewEventId: interview.interviewEventId,
      candidateId: interview.candidate.id,
      applicationId: interview.applicationId,
    },
  }
  return { ...event, hash: eventHash(event as unknown as Omit<SourceEvent, "hash">) }
}

const expectCompleteEventPage = (
  answer: unknown,
  expected: {
    readonly account: string
    readonly owner: Readonly<Record<string, unknown>>
    readonly events: readonly Readonly<Record<string, unknown>>[]
    readonly more: boolean
    readonly previousCursor?: string
  },
): Record<string, unknown> => {
  const page = answer as Record<string, unknown>
  expect(Object.keys(page).sort()).toEqual(EVENT_PAGE_KEYS)
  expect(resultProblems(page, 100, 65_536)).toEqual([])
  expect(page["source"]).toBe("ashby")
  expect(page["account"]).toBe(expected.account)
  expect(page["owner"]).toEqual(expected.owner)
  expect(page["trust"]).toBe("untrusted")
  expect(page["plugin"]).toBe(EVENT_PLUGIN)
  expect(page["more"]).toBe(expected.more)
  expect(Number.isFinite(Date.parse(String(page["asOf"])))).toBe(true)
  expect(typeof page["cursor"]).toBe("string")
  expect((page["cursor"] as string).length).toBeGreaterThan(0)
  if (expected.previousCursor !== undefined) expect(page["cursor"]).not.toBe(expected.previousCursor)
  expect(page["events"]).toEqual(expected.events)
  expect(page["removals"]).toBeUndefined()
  expect(page["refused"]).toBeUndefined()
  return page
}

const EVENT_SETTLE_MS = 30 * 60_000
const isoFloor = (time: number): string => new Date(Math.floor(time / 1000) * 1000).toISOString()
const isoCeil = (time: number): string => new Date(Math.ceil(time / 1000) * 1000).toISOString()

interface EventCursorState {
  readonly t: number
  readonly f: number
  readonly i: string
}

const decodeEventCursor = (cursor: unknown, label: string, account = "work"): EventCursorState => {
  const decoded = decodeBoundCursor({ plugin: "ashby", source: "ashby", account }, String(cursor))
  expect(decoded.ok, `${label} decodes`).toBe(true)
  if (!decoded.ok) throw new Error(`${label} did not decode: ${decoded.reason}`)
  const { t, f, i } = decoded.state
  expect(typeof t, `${label} position`).toBe("number")
  expect(typeof f, `${label} floor`).toBe("number")
  expect(typeof i, `${label} tiebreak`).toBe("string")
  return { t: t as number, f: f as number, i: i as string }
}

const eventRequest = (from: number, to: number) => ({
  account: "work",
  operation: "list_interviews",
  args: { onOrAfterDate: isoFloor(from), onOrBeforeDate: isoCeil(to), reason: LIST_REASON },
})

const expectOrderedEventRequests = (
  requests: readonly unknown[],
  expected: { readonly floorSince: number; readonly before?: EventCursorState; readonly page: Record<string, unknown> },
  label: string,
): void => {
  const end = Date.parse(String(expected.page["asOf"])) - EVENT_SETTLE_MS
  const ordered =
    expected.before !== undefined && expected.before.f < expected.before.t
      ? [eventRequest(expected.before.f, expected.before.t), eventRequest(expected.before.t, end)]
      : [eventRequest(expected.before?.t ?? expected.floorSince, end)]
  expect(requests, label).toEqual(ordered)
}

describe.each(["0.0.12", "0.0.13"] as const)("owned events continuation on the packed %s entry", (release: PackedRelease) => {
  test("continues two nonempty pages across restarts, rejects wrong alias and owner, ends empty and then lists a new row once", async () => {
    const project = await mkdtemp(join(home, `events-${release}-`))
    const data = await useDataHome()
    const now = Date.now()
    const since = new Date(now - 12 * 3_600_000).toISOString()
    const backend = createBackend(now)
    const old = {
      interviewEventId: "iv-packed-before-since",
      interviewTitle: "Too old for since",
      jobTitle: "Platform Engineer",
      startTime: new Date(now - 13 * 3_600_000).toISOString(),
      applicationId: APPLICATION,
      candidate: { id: CANDIDATE, name: "Casey Example" },
    }
    ;(backend.interviews as unknown as (typeof backend.interviews)[number][]).push(old)
    const pluginOptions = { access: "all", accounts: { work: {}, personal: {} } }
    const owner = { id: "ashby:credential:cred-work", label: "Ashby (work)", verified: false }
    const sinceMs = Date.parse(since)
    const floorSince = Math.floor(sinceMs / 1000) * 1000
    let host: Awaited<ReturnType<typeof startPackedHost>> | undefined
    const interviewFor = (id: string) => {
      const interview = backend.interviews.find((entry) => entry.interviewEventId === id)
      if (interview === undefined) throw new Error(`the backend has no interview ${id}`)
      return interview
    }
    const eventFor = (id: string): Readonly<Record<string, unknown>> => expectedEventMetadata(interviewFor(id))
    const expectZeroProviderAttempts = async (call: () => Promise<{ readonly ok: boolean; readonly code?: string }>, code: string): Promise<void> => {
      const before = { trace: backend.trace.length, requests: backend.requests.length, calls: backend.calls.length, effects: backend.effects.length }
      const answer = await call()
      expect({ ok: answer.ok, code: answer.code }).toEqual({ ok: false, code })
      expect(backend.trace.length).toBe(before.trace)
      expect(backend.requests.length).toBe(before.requests)
      expect(backend.calls.length).toBe(before.calls)
      expect(backend.effects.length).toBe(before.effects)
    }
    try {
      host = await startPackedHost(project, backend, pluginOptions, release)
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      const requestStart = backend.requests.length
      const first = await host.call("events_list", { account: "work", since, limit: 1 }, "approve")
      expect(first.ok).toBe(true)
      if (!first.ok) throw new Error("events_list failed")
      const page1 = expectCompleteEventPage(first.output, {
        account: "work",
        owner,
        events: [eventFor("iv-packed-2")],
        more: true,
      })
      const cursor1 = decodeEventCursor(page1["cursor"], "first page cursor")
      expect(cursor1).toEqual({ t: Date.parse(interviewFor("iv-packed-2").startTime), f: sinceMs, i: "iv-packed-2" })
      expectOrderedEventRequests(backend.requests.slice(requestStart), { floorSince, page: page1 }, "first page")
      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "personal", cursor: page1["cursor"], limit: 1 }, "approve"), "CURSOR_INVALID")
      host.setCredential("work", { id: "cred-work-swapped", label: "Ashby (work swapped)" })
      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "work", cursor: page1["cursor"], limit: 1 }, "approve"), "ACCOUNT_MISMATCH")
      await host.close()
      host = undefined

      // The second page continues the same cursor after a fresh process restart and has no lost or repeated id.
      host = await startPackedHost(project, backend, pluginOptions, release)
      const resumedStart = backend.requests.length
      const second = await host.call("events_list", { account: "work", cursor: page1["cursor"], limit: 1 }, "approve")
      expect(second.ok).toBe(true)
      if (!second.ok) throw new Error("resumed events_list failed")
      const page2 = expectCompleteEventPage(second.output, {
        account: "work",
        owner,
        events: [eventFor("iv-packed-1")],
        more: false,
        previousCursor: String(page1["cursor"]),
      })
      const cursor2 = decodeEventCursor(page2["cursor"], "second page cursor")
      expect(cursor2).toEqual({ t: Date.parse(interviewFor("iv-packed-1").startTime), f: sinceMs, i: "iv-packed-1" })
      expectOrderedEventRequests(backend.requests.slice(resumedStart), { floorSince, before: cursor1, page: page2 }, "second page")
      const ids = [
        ...(page1["events"] as { readonly external_id: string }[]).map((event) => event.external_id),
        ...(page2["events"] as { readonly external_id: string }[]).map((event) => event.external_id),
      ]
      expect(ids).toEqual(["iv-packed-2", "iv-packed-1"])
      expect(new Set(ids).size).toBe(2)
      expect(ids).not.toContain(old.interviewEventId)

      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "personal", cursor: page2["cursor"] }, "approve"), "CURSOR_INVALID")
      host.setCredential("work", { id: "cred-work-swapped", label: "Ashby (work swapped)" })
      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "work", cursor: page2["cursor"] }, "approve"), "ACCOUNT_MISMATCH")
      await host.close()
      host = undefined

      // Continue from the final cursor after another restart: the exact terminal empty page.
      host = await startPackedHost(project, backend, pluginOptions, release)
      const terminalStart = backend.requests.length
      const terminal = await host.call("events_list", { account: "work", cursor: page2["cursor"] }, "approve")
      expect(terminal.ok).toBe(true)
      if (!terminal.ok) throw new Error("terminal events_list failed")
      const page3 = expectCompleteEventPage(terminal.output, {
        account: "work",
        owner,
        events: [],
        more: false,
        previousCursor: String(page2["cursor"]),
      })
      const cursor3 = decodeEventCursor(page3["cursor"], "terminal page cursor")
      expect(cursor3).toEqual({ t: Date.parse(String(page3["asOf"])) - EVENT_SETTLE_MS, f: sinceMs, i: "" })
      expectOrderedEventRequests(backend.requests.slice(terminalStart), { floorSince, before: cursor2, page: page3 }, "terminal page")
      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "personal", cursor: page3["cursor"] }, "approve"), "CURSOR_INVALID")
      host.setCredential("work", { id: "cred-work-swapped", label: "Ashby (work swapped)" })
      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "work", cursor: page3["cursor"] }, "approve"), "ACCOUNT_MISMATCH")
      await host.close()
      host = undefined

      // A restart after a newly added, settled interview lists only that row from the final cursor, once.
      const added = {
        interviewEventId: "iv-packed-new",
        interviewTitle: "New interview",
        jobTitle: "Platform Engineer",
        startTime: new Date(Date.now() - 45 * 60_000).toISOString(),
        applicationId: APPLICATION,
        candidate: { id: CANDIDATE, name: "Casey Example" },
      }
      ;(backend.interviews as unknown as (typeof backend.interviews)[number][]).push(added)
      host = await startPackedHost(project, backend, pluginOptions, release)
      const newStart = backend.requests.length
      const withNew = await host.call("events_list", { account: "work", cursor: page3["cursor"] }, "approve")
      expect(withNew.ok).toBe(true)
      if (!withNew.ok) throw new Error("new-row events_list failed")
      const page4 = expectCompleteEventPage(withNew.output, {
        account: "work",
        owner,
        events: [expectedEventMetadata(added)],
        more: false,
        previousCursor: String(page3["cursor"]),
      })
      const cursor4 = decodeEventCursor(page4["cursor"], "new-row page cursor")
      expect(cursor4).toEqual({ t: Date.parse(String(page4["asOf"])) - EVENT_SETTLE_MS, f: sinceMs, i: "" })
      expectOrderedEventRequests(backend.requests.slice(newStart), { floorSince, before: cursor3, page: page4 }, "new-row page")

      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "personal", cursor: page4["cursor"] }, "approve"), "CURSOR_INVALID")
      host.setCredential("work", { id: "cred-work-swapped", label: "Ashby (work swapped)" })
      await expectZeroProviderAttempts(() => host!.call("events_list", { account: "work", cursor: page4["cursor"] }, "approve"), "ACCOUNT_MISMATCH")
      host.setCredential("work", { id: "cred-work", label: "Ashby (work)" })
      const nextStart = backend.requests.length
      const next = await host.call("events_list", { account: "work", cursor: page4["cursor"] }, "approve")
      expect(next.ok).toBe(true)
      if (!next.ok) throw new Error("post-row events_list failed")
      const page5 = expectCompleteEventPage(next.output, {
        account: "work",
        owner,
        events: [],
        more: false,
        previousCursor: String(page4["cursor"]),
      })
      expectOrderedEventRequests(backend.requests.slice(nextStart), { floorSince, before: cursor4, page: page5 }, "post-row empty page")
      expect(backend.effects).toEqual([])
    } finally {
      await host?.close()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 180_000)
})

describe("packed host fetch boundary recording", () => {
  test("records full method, headers and body before parsing, including malformed JSON", async () => {
    const backend = createBackend()
    const restoreFetch = installFakeFetch(backend, KEY)
    try {
      const malformed = await fetch("https://api.ashbyhq.com/feedbackFormDefinition.info", {
        method: "POST",
        headers: { Authorization: basicAuth(KEY), "Content-Type": "application/json" },
        body: "{not-json",
      }).catch((error: unknown) => error)
      expect(malformed).toBeInstanceOf(Error)
      expect(backend.requests).toHaveLength(1)
      expect(backend.calls).toHaveLength(1)
      expect(backend.requests[0]).toEqual({
        account: "work",
        operation: "feedbackFormDefinition.info",
        args: {},
        method: "POST",
        headers: { authorization: basicAuth(KEY), "content-type": "application/json" },
        body: "{not-json",
        parseError: expect.any(String),
      })
      expect(backend.trace).toEqual(["provider:feedbackFormDefinition.info:work"])

      const body = JSON.stringify({ feedbackFormDefinitionId: FORM })
      const good = await fetch("https://api.ashbyhq.com/feedbackFormDefinition.info", {
        method: "POST",
        headers: { Authorization: basicAuth(KEY), "Content-Type": "application/json" },
        body,
      })
      expect(good.status).toBe(200)
      expect(backend.requests).toHaveLength(2)
      expect(backend.requests[1]).toEqual({
        account: "work",
        operation: "feedbackFormDefinition.info",
        args: { feedbackFormDefinitionId: FORM },
        method: "POST",
        headers: { authorization: basicAuth(KEY), "content-type": "application/json" },
        body,
        json: { feedbackFormDefinitionId: FORM },
      })
      expect(backend.calls[1]).toEqual(backend.requests[1])
      expect(backend.trace).toEqual(["provider:feedbackFormDefinition.info:work", "provider:feedbackFormDefinition.info:work"])
    } finally {
      restoreFetch()
    }
  })
})
