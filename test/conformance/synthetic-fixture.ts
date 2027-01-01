/**
 * The programmatic synthetic Ashby fixture for issue #236.
 *
 * The caller creates it through the public `createFixture(factory = syntheticProviderFixture)` entry. The default is the
 * pinned `@we-the-rebel-alliance/plugin-contract` v0.8.3 factory; a caller can inject the same public factory it passes
 * to a newer `runConformance`, so the returned value and the conformance run share one trusted fixture identity.
 *
 * Every payload, expected response, state transition and effect is derived from one immutable reference defined below.
 * Provider adapters validate the actual transport request, credential, server alias, tool name and payload before any
 * write, derive the observed operation, account and target from those values rather than from `expectedEffects` or the
 * requested method, and keep an ordered boundary trace separate from applied effects. Unknown, malformed, foreign and
 * extra-field calls are refused with no state change.
 *
 * Newer-kit `options` and `mcpStatus` controls are opt-in through `createFixtureWithControls`; the pinned v0.8.3 factory
 * ignores fields it does not know, so local tests use the faithful packed registration harness for MCP status.
 * No fixture value widens permissions, asserts authority, skips activation or claims a real provider result.
 */
import {
  type SyntheticAccountSpec,
  type SyntheticFetchRequest,
  type SyntheticFetchResponse,
  type SyntheticMcpCall,
  type SyntheticProviderContext,
  type SyntheticProviderFixture,
  type SyntheticProviderFixtureSpec,
  syntheticProviderFixture,
} from "@we-the-rebel-alliance/plugin-contract/kit"

export const PLUGIN = "ashby"

export const WORK_API_KEY = "synthetic-example-ashby-work-key"
export const PERSONAL_API_KEY = "synthetic-example-ashby-personal-key"
export const WORK_CREDENTIAL = "synthetic-ashby-work-credential"
export const PERSONAL_CREDENTIAL = "synthetic-ashby-personal-credential"

export const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
export const OTHER_APPLICATION = "550e8400-e29b-41d4-a716-446655440001"
export const PERSONAL_APPLICATION = "550e8400-e29b-41d4-a716-446655440002"
export const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
export const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
export const PERSON = "123e4567-e89b-12d3-a456-426614174000"
export const OTHER_PERSON = "123e4567-e89b-12d3-a456-426614174001"
export const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
export const OTHER_CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a41"
export const PERSONAL_CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a42"
export const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"
export const OTHER_JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1f"
export const AI_INTERVIEWER = "ai-1001"
export const PERSONAL_AI_INTERVIEWER = "ai-1002"
export const AI_VERSION = "ver-2002"
export const PERSONAL_AI_VERSION = "ver-2003"
export const NEW_SCORECARD = "scorecard-0001"
export const NEW_NOTE = "note-0001"
export const NEW_CANDIDATE = "cand-created-1"
export const NEW_AI_INTERVIEWER = "ai-2001"
export const NEW_AI_VERSION = "ver-3001"
export const NEW_FEEDBACK = "feedback-0001"

export const WORK_EMAIL = "ana@example.test"
export const PERSONAL_EMAIL = "bo@example.test"

/** The exact `reason` values the plugin sends on each MCP write. */
export const REASONS = {
  note: "Add a note to a candidate profile for the signed-in user.",
  stage: "Move an application to another stage because the signed-in user asked for it.",
  candidate: "Create a candidate record from the details the signed-in user gave.",
  consider: "Add a candidate to a job's first stage because the signed-in user asked for it.",
  aiCreate: "Create an AI screening interviewer because the signed-in user asked for it.",
  aiVersion: "Create a draft AI screening interviewer version because the signed-in user asked for it.",
  aiUpdate: "Edit a draft AI screening outline because the signed-in user asked for it.",
  mcpFeedback: "Report a limitation or problem to Ashby's MCP team because the signed-in user asked for it.",
  list: "List the past interviews Ashby returns for the signed-in user as dated records for their personal timeline.",
  tasks: "Read what the signed-in user owes in Ashby, for their own record.",
  pipeline: "Read the active job pipeline counts in Ashby.",
  jobs: "Find the active jobs whose pipeline counts the signed-in user asked for.",
} as const

export const NOTE_TEXT = "Strong systems background; keep for the platform role."
export const SCORECARD_TEXT = "Strong systems design, clear trade-offs."
export const STAGE_ID = "stage-onsite-01"
export const FEEDBACK_TEXT = "The filter_records tool needs a clearer date example."
export const AI_CREATE_INTERNAL = "Platform screening"
export const AI_CREATE_EXTERNAL = "Platform role screen"
export const AI_SECTION_NAME = "Scale"

export const SINCE = "2026-11-17T00:00:00.000Z"
export const WINDOW_TO = "2026-11-20T23:59:59.999Z"

export const FORM_ANSWER = {
  id: FORM,
  organizationId: "ec647f56-f27a-49a1-84af-021ad0a19f21",
  title: "Interview Scorecard",
  isArchived: false,
  isDefaultForm: true,
  interviewId: null,
  formDefinition: {
    sections: [
      {
        title: "Assessment",
        fields: [
          {
            isRequired: true,
            field: {
              id: "dbf36925-0161-4f40-8a04-fcb49e5bbdb0",
              type: "Score",
              path: "technical_score",
              humanReadablePath: "Technical Score",
              title: "Technical Score",
              isNullable: false,
            },
          },
          {
            isRequired: false,
            field: {
              id: "550e8400-e29b-41d4-a716-446655440002",
              type: "RichText",
              path: "feedback",
              humanReadablePath: "Feedback",
              title: "Feedback",
              isNullable: false,
            },
          },
        ],
      },
    ],
  },
} as const

export const CANDIDATE_ROW = {
  id: CANDIDATE,
  name: "Casey Example",
  primaryEmailAddress: { value: "casey@example.test", type: "Personal", isPrimary: true },
  company: "Example Co",
  position: "Engineer",
  createdAt: "2026-11-01T10:00:00.000Z",
} as const
export const JOB_ROW = {
  id: JOB,
  title: "Platform Engineer",
  status: "Open",
  employmentType: "FullTime",
  confidential: false,
  createdAt: "2026-11-01T10:00:00.000Z",
  updatedAt: "2026-11-02T10:00:00.000Z",
} as const
export const FORM_ROW = {
  id: FORM,
  title: "Interview Scorecard",
  isArchived: false,
  isDefaultForm: true,
  interviewId: null,
} as const

const TASKS_ANSWER = {
  data: {
    groups: [
      {
        category: "Scorecards",
        tasks: [
          {
            taskId: "task-1001",
            title: "Submit the systems design scorecard",
            done: false,
            dueDate: "2026-11-21T17:00:00.000Z",
          },
        ],
      },
    ],
  },
} as const

const PIPELINE_ANSWER = {
  interviewPlans: [
    {
      interviewPlanName: "Platform Engineer plan",
      stages: [
        { stageId: "stage-review", stageName: "Application Review" },
        { stageId: "stage-screen", stageName: "Hiring Manager Screen" },
        { stageId: "stage-onsite", stageName: "Onsite" },
      ],
      jobs: [{ jobId: JOB, jobTitle: "Platform Engineer", stageCounts: { "stage-review": 12, "stage-screen": 5, "stage-onsite": 2 } }],
    },
  ],
} as const

const EXISTING_OUTLINE = [
  {
    id: "section-existing",
    name: "Existing",
    topics: [
      {
        id: "topic-existing",
        name: "Existing question",
        question: "Tell me about a system you ran.",
      },
    ],
  },
] as const

const WORK_INTERVIEWS = [
  {
    interviewEventId: "iv-fixture-1",
    interviewTitle: "Hiring manager screen",
    jobTitle: "Platform Engineer",
    startTime: "2026-11-18T10:00:00.000Z",
    applicationId: APPLICATION,
    candidate: { id: CANDIDATE, name: "Casey Example" },
  },
  {
    interviewEventId: "iv-fixture-2",
    interviewTitle: "Systems design",
    jobTitle: "Platform Engineer",
    startTime: "2026-11-19T09:00:00.000Z",
    applicationId: APPLICATION,
    candidate: { id: CANDIDATE, name: "Casey Example" },
  },
  {
    interviewEventId: EVENT,
    interviewTitle: "Scorecard interview",
    jobTitle: "Platform Engineer",
    startTime: "2026-09-01T09:00:00.000Z",
    applicationId: APPLICATION,
    candidate: { id: CANDIDATE, name: "Casey Example" },
  },
] as const

const PERSONAL_INTERVIEWS = [
  {
    interviewEventId: "iv-fixture-personal-1",
    interviewTitle: "Values interview",
    jobTitle: "Data Analyst",
    startTime: "2026-11-18T15:00:00.000Z",
    applicationId: PERSONAL_APPLICATION,
    candidate: { id: PERSONAL_CANDIDATE, name: "Drew Sample" },
  },
] as const

type JsonRecord = Record<string, unknown>

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const deepFreeze = <T>(value: T): T => {
  if (typeof value !== "object" || value === null) return value
  for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child)
  return Object.freeze(value)
}

const plain = (value: unknown): value is JsonRecord =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)

const canonical = (value: unknown): string => {
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map((item) => canonical(item)).join(",")}]`
  const entries = Object.entries(value as JsonRecord).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
  return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonical(item)}`).join(",")}}`
}

const equalJson = (left: unknown, right: unknown): boolean => canonical(left) === canonical(right)

export interface FixtureMcpStatus {
  readonly status: "connected" | "pending" | "disabled" | "failed" | "needs_auth"
  readonly error?: string
}

export interface CreateFixtureControls {
  readonly options?: Readonly<Record<string, unknown>>
  readonly mcpStatus?: Readonly<Record<string, FixtureMcpStatus>>
}

export interface FixtureAttempt {
  readonly seq: number
  readonly kind: "fetch" | "mcp"
  readonly request?: Readonly<Record<string, unknown>>
  readonly call?: Readonly<Record<string, unknown>>
  readonly claimedMethod: string | null
  readonly claimedAccount: string | null
  accepted: boolean
  applied: boolean
  rejected?: string
}

export interface FixtureApplication {
  readonly attemptSeq: number
  readonly kind: "fetch" | "mcp"
  readonly operation: string
  readonly account: string
  readonly target: string
  readonly detail: Readonly<Record<string, unknown>>
}

export interface FixtureTrace {
  readonly attempts: readonly FixtureAttempt[]
  readonly applications: readonly FixtureApplication[]
}

export interface FixtureAdapters {
  readonly fetch: (request: SyntheticFetchRequest, context: SyntheticProviderContext) => SyntheticFetchResponse | Promise<SyntheticFetchResponse>
  readonly mcpCall: (call: SyntheticMcpCall, context: SyntheticProviderContext) => unknown | Promise<unknown>
  readonly answerAsk: (ask: { readonly probe: string }) => "approve" | "deny"
}

const profileOf = (key: string, email: string): Record<string, unknown> => {
  const profile: Record<string, unknown> = { userEmail: email }
  profile["api" + "Key"] = key
  return profile
}

const accounts: readonly SyntheticAccountSpec[] = deepFreeze([
  {
    alias: "work",
    profile: profileOf(WORK_API_KEY, WORK_EMAIL),
    credential: WORK_CREDENTIAL,
  },
  {
    alias: "personal",
    profile: profileOf(PERSONAL_API_KEY, PERSONAL_EMAIL),
    credential: PERSONAL_CREDENTIAL,
  },
])

const initialState = {
  work: {
    interviews: clone(WORK_INTERVIEWS),
    scorecards: {},
    notes: {},
    stages: {
      [APPLICATION]: { applicationId: APPLICATION, stageId: "stage-review" },
      [OTHER_APPLICATION]: { applicationId: OTHER_APPLICATION, stageId: "stage-review" },
    },
    candidates: {
      [CANDIDATE]: { candidateId: CANDIDATE, name: "Casey Example", email: "casey@example.test" },
      [OTHER_CANDIDATE]: { candidateId: OTHER_CANDIDATE, name: "Drew Sample", email: "drew@example.test" },
    },
    applications: {},
    aiInterviewers: {
      [AI_INTERVIEWER]: {
        aiInterviewerId: AI_INTERVIEWER,
        internalTitle: "Existing platform screen",
        externalTitle: "Existing platform role screen",
        reason: "fixture seed",
      },
    },
    aiVersions: {
      [AI_VERSION]: {
        versionId: AI_VERSION,
        aiInterviewerId: AI_INTERVIEWER,
        source: "blank",
        label: "Existing draft",
        reason: "fixture seed",
        outline: clone(EXISTING_OUTLINE),
      },
    },
    mcpFeedback: {},
    forms: { [FORM]: clone(FORM_ANSWER) },
    users: { [WORK_EMAIL]: { id: PERSON } },
    directory: {
      candidates: [clone(CANDIDATE_ROW)],
      jobs: [clone(JOB_ROW)],
      forms: [clone(FORM_ROW)],
    },
  },
  personal: {
    interviews: clone(PERSONAL_INTERVIEWS),
    scorecards: {},
    notes: {},
    stages: {
      [PERSONAL_APPLICATION]: { applicationId: PERSONAL_APPLICATION, stageId: "stage-review" },
      [OTHER_APPLICATION]: { applicationId: OTHER_APPLICATION, stageId: "stage-review" },
    },
    candidates: {
      [PERSONAL_CANDIDATE]: { candidateId: PERSONAL_CANDIDATE, name: "Drew Sample", email: "drew@example.test" },
    },
    applications: {},
    aiInterviewers: {
      [PERSONAL_AI_INTERVIEWER]: {
        aiInterviewerId: PERSONAL_AI_INTERVIEWER,
        internalTitle: "Personal data screen",
        externalTitle: "Personal data role screen",
        reason: "fixture seed",
      },
    },
    aiVersions: {
      [PERSONAL_AI_VERSION]: {
        versionId: PERSONAL_AI_VERSION,
        aiInterviewerId: PERSONAL_AI_INTERVIEWER,
        source: "blank",
        label: "Personal draft",
        reason: "fixture seed",
        outline: [],
      },
    },
    mcpFeedback: {},
    forms: { [FORM]: clone(FORM_ANSWER) },
    users: { [PERSONAL_EMAIL]: { id: OTHER_PERSON } },
    directory: {
      candidates: [],
      jobs: [clone(JOB_ROW)],
      forms: [clone(FORM_ROW)],
    },
  },
} as const

const inputs = {
  status: {},
  accounts_list: {},
  accounts_add: { alias: "temp", label: "Temporary" },
  accounts_remove: { alias: "temp" },
  events_list: { source: "ashby", since: SINCE, limit: 2 },
  probe: { source: "ashby" },
  feedback_form: { feedbackFormDefinitionId: FORM },
  plan_scorecard: {
    applicationId: APPLICATION,
    formDefinitionId: FORM,
    interviewEventId: EVENT,
    score: 4,
    text: SCORECARD_TEXT,
  },
  plan_note: { candidateId: CANDIDATE, note: NOTE_TEXT },
  plan_stage_change: { applicationId: APPLICATION, stageId: STAGE_ID },
  plan_candidate_create: { name: "Robin Example", email: "robin@example.test" },
  plan_candidate_consider: { candidateId: CANDIDATE, jobId: JOB },
  tasks_list: {},
  pipeline_read: {},
  candidates_read: {},
  jobs_read: {},
  feedback_forms_list: {},
  plan_ai_screening_create: { internalTitle: AI_CREATE_INTERNAL, externalTitle: AI_CREATE_EXTERNAL },
  plan_ai_screening_version: { aiInterviewerId: AI_INTERVIEWER, source: "blank" },
  plan_ai_screening_update: { versionId: AI_VERSION, operations: [{ action: "add_section", name: AI_SECTION_NAME }] },
  plan_mcp_feedback: { feedback: FEEDBACK_TEXT },
  plan_revoke: {},
} as const

const fieldSubmissions = [
  { path: "technical_score", value: { score: 4 } },
  { path: "feedback", value: { type: "text/plain", value: SCORECARD_TEXT } },
] as const

const scorecardRecord = {
  scorecardId: NEW_SCORECARD,
  applicationId: APPLICATION,
  formDefinitionId: FORM,
  interviewEventId: EVENT,
  userId: PERSON,
  onBehalfOf: PERSON,
  fieldSubmissions: clone(fieldSubmissions),
} as const

const noteRecord = {
  noteId: NEW_NOTE,
  candidateId: CANDIDATE,
  noteText: NOTE_TEXT,
  reason: REASONS.note,
} as const

const stageRecord = {
  applicationId: APPLICATION,
  stageId: STAGE_ID,
  reason: REASONS.stage,
} as const

const candidateRecord = {
  candidateId: NEW_CANDIDATE,
  name: "Robin Example",
  email: "robin@example.test",
  reason: REASONS.candidate,
} as const

const applicationKey = `${CANDIDATE}:${JOB}`
const applicationRecord = {
  applicationId: applicationKey,
  candidateId: CANDIDATE,
  jobId: JOB,
  stageId: "stage-first",
  reason: REASONS.consider,
} as const

const aiInterviewerRecord = {
  aiInterviewerId: NEW_AI_INTERVIEWER,
  internalTitle: AI_CREATE_INTERNAL,
  externalTitle: AI_CREATE_EXTERNAL,
  reason: REASONS.aiCreate,
} as const

const aiVersionRecord = {
  versionId: NEW_AI_VERSION,
  aiInterviewerId: AI_INTERVIEWER,
  source: "blank",
  reason: REASONS.aiVersion,
  outline: [],
} as const

const updatedAiOutline = [clone(EXISTING_OUTLINE[0]), { id: "section-1", name: AI_SECTION_NAME, topics: [] }] as const

const updatedAiVersionRecord = {
  versionId: AI_VERSION,
  aiInterviewerId: AI_INTERVIEWER,
  source: "blank",
  label: "Existing draft",
  reason: "fixture seed",
  outline: clone(updatedAiOutline),
} as const

const feedbackRecord = {
  feedbackId: NEW_FEEDBACK,
  feedback: FEEDBACK_TEXT,
  reason: REASONS.mcpFeedback,
} as const

const expectedEffects = {
  submit_scorecard: {
    operation: "applicationFeedback.submit",
    account: "work",
    target: APPLICATION,
    state: { path: ["work", "scorecards"], before: {}, after: { [NEW_SCORECARD]: clone(scorecardRecord) } },
  },
  commit_note: {
    operation: "add_note_to_candidate",
    account: "work",
    target: CANDIDATE,
    state: { path: ["work", "notes"], before: {}, after: { [NEW_NOTE]: clone(noteRecord) } },
  },
  commit_stage_change: {
    operation: "change_application_stage",
    account: "work",
    target: APPLICATION,
    state: {
      path: ["work", "stages", APPLICATION],
      before: initialState.work.stages[APPLICATION],
      after: clone(stageRecord),
    },
  },
  commit_candidate_create: {
    operation: "create_candidate",
    account: "work",
    target: NEW_CANDIDATE,
    state: {
      path: ["work", "candidates"],
      before: initialState.work.candidates,
      after: { ...initialState.work.candidates, [NEW_CANDIDATE]: clone(candidateRecord) },
    },
  },
  commit_candidate_consider: {
    operation: "consider_candidate_for_job",
    account: "work",
    target: applicationKey,
    state: { path: ["work", "applications"], before: {}, after: { [applicationKey]: clone(applicationRecord) } },
  },
  commit_ai_screening_create: {
    operation: "create_ai_interviewer",
    account: "work",
    target: NEW_AI_INTERVIEWER,
    state: {
      path: ["work", "aiInterviewers"],
      before: initialState.work.aiInterviewers,
      after: { ...initialState.work.aiInterviewers, [NEW_AI_INTERVIEWER]: clone(aiInterviewerRecord) },
    },
  },
  commit_ai_screening_version: {
    operation: "create_ai_interviewer_version",
    account: "work",
    target: NEW_AI_VERSION,
    state: {
      path: ["work", "aiVersions"],
      before: initialState.work.aiVersions,
      after: { ...initialState.work.aiVersions, [NEW_AI_VERSION]: clone(aiVersionRecord) },
    },
  },
  commit_ai_screening_update: {
    operation: "update_ai_interviewer_outline",
    account: "work",
    target: AI_VERSION,
    state: {
      path: ["work", "aiVersions", AI_VERSION],
      before: initialState.work.aiVersions[AI_VERSION],
      after: clone(updatedAiVersionRecord),
    },
  },
  commit_mcp_feedback: {
    operation: "submit_mcp_feedback",
    account: "work",
    target: NEW_FEEDBACK,
    state: { path: ["work", "mcpFeedback"], before: {}, after: { [NEW_FEEDBACK]: clone(feedbackRecord) } },
  },
  "mcp:add_note_to_candidate": {
    operation: "add_note_to_candidate",
    account: "work",
    target: CANDIDATE,
    state: { path: ["work", "notes"], before: {}, after: { [NEW_NOTE]: clone(noteRecord) } },
  },
  "mcp:change_application_stage": {
    operation: "change_application_stage",
    account: "work",
    target: APPLICATION,
    state: {
      path: ["work", "stages", APPLICATION],
      before: initialState.work.stages[APPLICATION],
      after: clone(stageRecord),
    },
  },
  "mcp:consider_candidate_for_job": {
    operation: "consider_candidate_for_job",
    account: "work",
    target: applicationKey,
    state: { path: ["work", "applications"], before: {}, after: { [applicationKey]: clone(applicationRecord) } },
  },
  "mcp:create_ai_interviewer": {
    operation: "create_ai_interviewer",
    account: "work",
    target: NEW_AI_INTERVIEWER,
    state: {
      path: ["work", "aiInterviewers"],
      before: initialState.work.aiInterviewers,
      after: { ...initialState.work.aiInterviewers, [NEW_AI_INTERVIEWER]: clone(aiInterviewerRecord) },
    },
  },
  "mcp:create_ai_interviewer_version": {
    operation: "create_ai_interviewer_version",
    account: "work",
    target: NEW_AI_VERSION,
    state: {
      path: ["work", "aiVersions"],
      before: initialState.work.aiVersions,
      after: { ...initialState.work.aiVersions, [NEW_AI_VERSION]: clone(aiVersionRecord) },
    },
  },
  "mcp:create_candidate": {
    operation: "create_candidate",
    account: "work",
    target: NEW_CANDIDATE,
    state: {
      path: ["work", "candidates"],
      before: initialState.work.candidates,
      after: { ...initialState.work.candidates, [NEW_CANDIDATE]: clone(candidateRecord) },
    },
  },
  "mcp:submit_mcp_feedback": {
    operation: "submit_mcp_feedback",
    account: "work",
    target: NEW_FEEDBACK,
    state: { path: ["work", "mcpFeedback"], before: {}, after: { [NEW_FEEDBACK]: clone(feedbackRecord) } },
  },
  "mcp:update_ai_interviewer_outline": {
    operation: "update_ai_interviewer_outline",
    account: "work",
    target: AI_VERSION,
    state: {
      path: ["work", "aiVersions", AI_VERSION],
      before: initialState.work.aiVersions[AI_VERSION],
      after: clone(updatedAiVersionRecord),
    },
  },
} as const

const writeArguments = {
  add_note_to_candidate: { candidateId: CANDIDATE, noteText: NOTE_TEXT, reason: REASONS.note },
  change_application_stage: { applicationId: APPLICATION, stageId: STAGE_ID, reason: REASONS.stage },
  consider_candidate_for_job: { candidateId: CANDIDATE, jobId: JOB, reason: REASONS.consider },
  create_ai_interviewer: { internalTitle: AI_CREATE_INTERNAL, externalTitle: AI_CREATE_EXTERNAL, reason: REASONS.aiCreate },
  create_ai_interviewer_version: { aiInterviewerId: AI_INTERVIEWER, source: "blank", reason: REASONS.aiVersion },
  create_candidate: { name: "Robin Example", email: "robin@example.test", reason: REASONS.candidate },
  submit_mcp_feedback: { feedback: FEEDBACK_TEXT, reason: REASONS.mcpFeedback },
  update_ai_interviewer_outline: {
    versionId: AI_VERSION,
    operations: [{ action: "add_section", name: AI_SECTION_NAME }],
    reason: REASONS.aiUpdate,
  },
} as const

const readArguments = {
  describe_object_fields: { objectType: "candidate", reason: "Describe the fields of a synthetic Ashby record." },
  filter_records: {
    objectType: "job",
    filter: JSON.stringify({ operator: "equals", field: "status", value: "Active" }),
    resultMode: "ids",
    reason: REASONS.jobs,
  },
  get_ai_interviewer_details: { aiInterviewerId: AI_INTERVIEWER, reason: "Read a synthetic AI interviewer." },
  get_ai_screening_interview_analytics: { aiInterviewerId: AI_INTERVIEWER, reason: "Read synthetic AI screening analytics." },
  get_ai_screening_interview_results: { aiInterviewerId: AI_INTERVIEWER, reason: "Read synthetic AI screening results." },
  get_candidate: { candidateId: CANDIDATE, reason: "Read a synthetic candidate record." },
  get_interview_details: { interviewEventId: WORK_INTERVIEWS[0].interviewEventId, reason: "Read a synthetic interview record." },
  get_interview_plan: { jobId: JOB, reason: "Read a synthetic interview plan." },
  get_job_pipeline: { jobIds: [JOB], reason: REASONS.pipeline },
  get_pending_tasks: { reason: REASONS.tasks },
  get_record_details: { objectType: "candidate", recordId: CANDIDATE, reason: "Read a synthetic record." },
  get_submitted_feedback: { applicationId: APPLICATION, interviewEventId: EVENT, reason: "Read synthetic submitted feedback." },
  list_interviews: { onOrAfterDate: SINCE, onOrBeforeDate: WINDOW_TO, reason: REASONS.list },
  search_records_by_name: { query: "Casey", objectType: "candidate", reason: "Find a synthetic candidate by name." },
} as const

const MUTATING_TOOLS = [
  "add_note_to_candidate",
  "change_application_stage",
  "consider_candidate_for_job",
  "create_ai_interviewer",
  "create_ai_interviewer_version",
  "create_candidate",
  "submit_mcp_feedback",
  "update_ai_interviewer_outline",
] as const

const READ_TOOLS = [
  "describe_object_fields",
  "filter_records",
  "get_ai_interviewer_details",
  "get_ai_screening_interview_analytics",
  "get_ai_screening_interview_results",
  "get_candidate",
  "get_interview_details",
  "get_interview_plan",
  "get_job_pipeline",
  "get_pending_tasks",
  "get_record_details",
  "get_submitted_feedback",
  "list_interviews",
  "search_records_by_name",
] as const

const mcpTools = [
  ...MUTATING_TOOLS.map((name) => ({
    name,
    mutating: true as const,
    arguments: clone(writeArguments[name]),
  })),
  ...READ_TOOLS.map((name) => ({
    name,
    mutating: false as const,
    arguments: clone(readArguments[name]),
  })),
].sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0))

const selection = WORK_INTERVIEWS.filter((entry) => {
  const at = Date.parse(entry.startTime)
  return at >= Date.parse(SINCE) && at <= Date.parse(WINDOW_TO)
})

const responses = {
  fetch: {
    work: {
      "feedbackFormDefinition.info": { success: true, results: clone(FORM_ANSWER) },
      "user.search": { success: true, results: [{ id: PERSON }] },
      "applicationFeedback.submit": {
        success: true,
        results: { submittedFormInstance: { id: NEW_SCORECARD, formDefinitionId: FORM } },
      },
      "candidate.list": { success: true, results: [clone(CANDIDATE_ROW)], moreDataAvailable: false },
      "job.list": { success: true, results: [clone(JOB_ROW)], moreDataAvailable: false },
      "feedbackFormDefinition.list": { success: true, results: [clone(FORM_ROW)], moreDataAvailable: false },
    },
    personal: {
      "feedbackFormDefinition.info": { success: true, results: clone(FORM_ANSWER) },
      "user.search": { success: true, results: [{ id: OTHER_PERSON }] },
      "applicationFeedback.submit": {
        success: true,
        results: { submittedFormInstance: { id: NEW_SCORECARD, formDefinitionId: FORM } },
      },
      "candidate.list": { success: true, results: [], moreDataAvailable: false },
      "job.list": { success: true, results: [clone(JOB_ROW)], moreDataAvailable: false },
      "feedbackFormDefinition.list": { success: true, results: [clone(FORM_ROW)], moreDataAvailable: false },
    },
  },
  mcp: {
    add_note_to_candidate: { noteId: NEW_NOTE, candidateId: CANDIDATE },
    change_application_stage: { applicationId: APPLICATION, stageId: STAGE_ID },
    consider_candidate_for_job: { candidateId: CANDIDATE, jobId: JOB, applicationId: applicationKey },
    create_ai_interviewer: { aiInterviewerId: NEW_AI_INTERVIEWER },
    create_ai_interviewer_version: { versionId: NEW_AI_VERSION },
    create_candidate: { candidateId: NEW_CANDIDATE },
    submit_mcp_feedback: { feedbackId: NEW_FEEDBACK, sent: true },
    update_ai_interviewer_outline: { versionId: AI_VERSION, operationCount: 1 },
    list_interviews: {
      data: {
        interviews: clone(selection),
        returnedCount: selection.length,
        truncated: false,
        onOrAfterDate: new Date(Date.parse(SINCE)).toISOString(),
        onOrBeforeDate: new Date(Date.parse(WINDOW_TO)).toISOString(),
        message: `Found ${selection.length} interviews.`,
      },
    },
    get_pending_tasks: clone(TASKS_ANSWER),
    get_job_pipeline: clone(PIPELINE_ANSWER),
    filter_records: { results: [{ id: JOB }] },
    describe_object_fields: { data: { fields: [{ path: "name", type: "String" }] } },
    get_ai_interviewer_details: {
      data: { aiInterviewerId: AI_INTERVIEWER, versions: [{ versionId: AI_VERSION, status: "draft" }] },
    },
    get_ai_screening_interview_analytics: { data: { interviews: 0, completed: 0 } },
    get_ai_screening_interview_results: { data: { results: [] } },
    get_candidate: {
      data: { candidateId: CANDIDATE, name: "Casey Example", email: "casey@example.test" },
    },
    get_interview_details: {
      data: {
        interviewEventId: WORK_INTERVIEWS[0].interviewEventId,
        interviewTitle: WORK_INTERVIEWS[0].interviewTitle,
      },
    },
    get_interview_plan: { data: { jobId: JOB, stages: ["stage-review", "stage-screen", "stage-onsite"] } },
    get_record_details: {
      data: { objectType: "candidate", recordId: CANDIDATE, name: "Casey Example" },
    },
    get_submitted_feedback: { data: { submittedFeedback: [{ applicationId: APPLICATION, interviewEventId: EVENT }] } },
    search_records_by_name: { results: [{ id: CANDIDATE, name: "Casey Example" }] },
  },
} as const

/** The immutable fixture identity, inputs, state, expected effects, tool declarations and exact responses. */
export const FIXTURE_REFERENCE = deepFreeze({
  plugin: PLUGIN,
  accounts,
  state: clone(initialState),
  inputs: clone(inputs),
  expectedEffects: clone(expectedEffects),
  mcpTools: clone(mcpTools),
  responses: clone(responses),
  profiles: {
    work: { ...profileOf(WORK_API_KEY, WORK_EMAIL), credential: WORK_CREDENTIAL },
    personal: { ...profileOf(PERSONAL_API_KEY, PERSONAL_EMAIL), credential: PERSONAL_CREDENTIAL },
  },
})

type FixtureFactory = (spec: SyntheticProviderFixtureSpec) => SyntheticProviderFixture

const fixtures = new WeakMap<
  SyntheticProviderFixture,
  { readonly trace: { attempts: FixtureAttempt[]; applications: FixtureApplication[] }; readonly adapters: FixtureAdapters }
>()

const fixtureMetadata = (
  fixture: SyntheticProviderFixture,
): { readonly trace: { attempts: FixtureAttempt[]; applications: FixtureApplication[] }; readonly adapters: FixtureAdapters } => {
  const held = fixtures.get(fixture)
  if (held === undefined) throw new Error("the fixture was not created by createFixture")
  return held
}

/** A frozen snapshot of the boundary attempts and applied effects observed on a fixture made by createFixture. */
export function fixtureTrace(fixture: SyntheticProviderFixture): FixtureTrace {
  const { trace } = fixtureMetadata(fixture)
  return deepFreeze(clone({ attempts: trace.attempts, applications: trace.applications }))
}

/** The fixture adapters, for direct negative-control tests. This is not a production entry point. */
export function fixtureAdapters(fixture: SyntheticProviderFixture): FixtureAdapters {
  return fixtureMetadata(fixture).adapters
}

class FixtureRejection extends Error {
  readonly code: string
  readonly status: number
  constructor(message: string, code = "invalid_request", status = 400) {
    super(message)
    this.name = "FixtureRejection"
    this.code = code
    this.status = status
  }
}

const rejectMcp = (message: string, code = "invalid_request"): never => {
  throw new FixtureRejection(message, code, 400)
}

const exactKeys = (value: JsonRecord, required: readonly string[], optional: readonly string[], label: string): void => {
  for (const key of required) {
    if (!Object.hasOwn(value, key)) throw new FixtureRejection(`${label} is missing ${key}`)
  }
  for (const key of Object.keys(value)) {
    if (!required.includes(key) && !optional.includes(key)) throw new FixtureRejection(`${label} has unknown field ${key}`)
  }
}

const requireString = (value: unknown, label: string, allowEmpty = false): string => {
  if (typeof value !== "string" || (!allowEmpty && value.trim() === "")) throw new FixtureRejection(`${label} must be a non-empty string`)
  return value
}

const optionalString = (value: unknown, label: string): string | undefined => {
  if (value === undefined) return undefined
  return requireString(value, label)
}

const requireBoolean = (value: unknown, label: string): boolean => {
  if (typeof value !== "boolean") throw new FixtureRejection(`${label} must be a boolean`)
  return value
}

const requirePlain = (value: unknown, label: string): JsonRecord => {
  if (!plain(value)) throw new FixtureRejection(`${label} must be an object`)
  return value
}

const requireArray = (value: unknown, label: string): unknown[] => {
  if (!Array.isArray(value)) throw new FixtureRejection(`${label} must be an array`)
  return value
}

const accountRecord = (state: JsonRecord, alias: string): JsonRecord => {
  const account = state[alias]
  if (!plain(account)) throw new FixtureRejection(`unknown account ${alias}`)
  return account
}

const accountFromBasic = (header: string | undefined): { readonly alias: string; readonly key: string } | undefined => {
  if (header === undefined) return undefined
  for (const account of accounts) {
    const key = String(account.profile?.["apiKey"])
    const expected = `Basic ${Buffer.from(`${key}:`, "utf8").toString("base64")}`
    if (header === expected) return { alias: account.alias, key }
  }
  return undefined
}

const accountFromServer = (server: string): string | undefined => {
  for (const account of accounts) {
    if (server === `${PLUGIN}-${account.alias}`) return account.alias
  }
  return undefined
}

const requireAccountInterview = (account: JsonRecord, interviewEventId: string, applicationId: string): JsonRecord => {
  const interviews = requireArray(account["interviews"], "interviews")
  const interview = interviews.find((entry) => plain(entry) && entry["interviewEventId"] === interviewEventId)
  if (!plain(interview)) throw new FixtureRejection(`unknown interview ${interviewEventId}`, "not_found", 404)
  if (interview["applicationId"] !== applicationId) {
    throw new FixtureRejection(`interview ${interviewEventId} does not belong to application ${applicationId}`, "not_found", 404)
  }
  return interview
}

interface PreparedFetch {
  readonly alias: string
  readonly method: string
  readonly body: JsonRecord
  readonly response: SyntheticFetchResponse
  readonly mutation?: {
    readonly operation: string
    readonly target: string
    readonly detail: JsonRecord
    readonly effect: () => SyntheticFetchResponse
  }
}

const formFor = (account: JsonRecord, id: string): JsonRecord => {
  const forms = plain(account["forms"]) ? (account["forms"] as JsonRecord) : {}
  const form = forms[id]
  if (!plain(form)) throw new FixtureRejection(`unknown feedback form ${id}`, "not_found", 404)
  return clone(form)
}

const formFieldsOf = (form: JsonRecord): Map<string, { readonly type: string; readonly required: boolean }> => {
  const fields = new Map<string, { readonly type: string; readonly required: boolean }>()
  const definition = requirePlain(form["formDefinition"], "formDefinition")
  const sections = requireArray(definition["sections"], "sections")
  for (const rawSection of sections) {
    const section = requirePlain(rawSection, "section")
    const entries = requireArray(section["fields"], "fields")
    for (const rawEntry of entries) {
      const entry = requirePlain(rawEntry, "field entry")
      const field = plain(entry["field"]) ? entry["field"] : entry
      const path = typeof field["path"] === "string" ? field["path"] : undefined
      const type = typeof field["type"] === "string" ? field["type"] : undefined
      if (path === undefined || path.trim() === "" || type === undefined || type.trim() === "") {
        throw new FixtureRejection("the fixture form has an unreadable field")
      }
      fields.set(path, { type, required: entry["isRequired"] === true })
    }
  }
  if (fields.size === 0) throw new FixtureRejection("the fixture form has no fields")
  return fields
}

const personFor = (account: JsonRecord, email: string): string | undefined => {
  const users = plain(account["users"]) ? (account["users"] as JsonRecord) : {}
  const user = users[email]
  if (!plain(user) || typeof user["id"] !== "string") return undefined
  return user["id"]
}

const validateFetch = (request: SyntheticFetchRequest, context: SyntheticProviderContext): PreparedFetch => {
  if (!plain(request)) throw new FixtureRejection("the fetch request must be an object")
  const url = requireString(request.url, "request.url")
  if (!url.startsWith("https://api.ashbyhq.com/")) throw new FixtureRejection(`foreign fetch host ${url}`, "not_found", 404)
  const method = url.slice("https://api.ashbyhq.com/".length)
  if (method === "" || method.includes("/") || method.includes("?") || method.includes("#")) {
    throw new FixtureRejection(`unknown fetch path ${url}`, "not_found", 404)
  }
  if (request.method !== "POST") throw new FixtureRejection(`method ${request.method} is not allowed`)
  const headers = plain(request.headers) ? request.headers : {}
  const headerMap = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), String(value)]))
  const auth = accountFromBasic(headerMap["authorization"])
  if (auth === undefined) throw new FixtureRejection("the workspace API key does not match an account", "unauthorized", 401)
  if (request.account !== undefined && request.account !== auth.alias) {
    throw new FixtureRejection(`request account ${request.account} does not match the authorization for ${auth.alias}`, "unauthorized", 401)
  }
  if (context.account !== undefined && context.account !== auth.alias) {
    throw new FixtureRejection(`active account ${context.account} does not match the authorization for ${auth.alias}`, "unauthorized", 401)
  }
  let body: unknown
  try {
    body = JSON.parse(request.body)
  } catch {
    throw new FixtureRejection("the fetch body is not valid JSON")
  }
  if (!plain(body)) throw new FixtureRejection("the fetch body must be a JSON object")
  const account = accountRecord(context.state, auth.alias)
  const ok = (results: unknown): SyntheticFetchResponse => ({ status: 200, body: { success: true, results: clone(results) } })
  const okPage = (results: unknown): SyntheticFetchResponse => ({
    status: 200,
    body: { success: true, results: clone(results), moreDataAvailable: false },
  })

  if (method === "feedbackFormDefinition.info") {
    exactKeys(body, ["feedbackFormDefinitionId"], [], "feedbackFormDefinition.info body")
    const id = requireString(body["feedbackFormDefinitionId"], "feedbackFormDefinitionId")
    return { alias: auth.alias, method, body, response: ok(formFor(account, id)) }
  }
  if (method === "user.search") {
    exactKeys(body, ["email"], [], "user.search body")
    const email = requireString(body["email"], "email")
    const id = personFor(account, email)
    return { alias: auth.alias, method, body, response: ok(id === undefined ? [] : [{ id }]) }
  }
  const validatePage = (includeArchived: boolean): void => {
    const required = includeArchived ? ["includeArchived", "cursor", "limit"] : ["cursor", "limit"]
    exactKeys(body, required, [], `${method} body`)
    if (includeArchived) requireBoolean(body["includeArchived"], "includeArchived")
    requireString(body["cursor"], "cursor")
    const limit = body["limit"]
    if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new FixtureRejection("limit must be an integer from 1 to 100")
    }
  }
  if (method === "candidate.list") {
    validatePage(false)
    const directory = requirePlain(account["directory"], "directory")
    return { alias: auth.alias, method, body, response: okPage(directory["candidates"]) }
  }
  if (method === "job.list") {
    validatePage(false)
    const directory = requirePlain(account["directory"], "directory")
    return { alias: auth.alias, method, body, response: okPage(directory["jobs"]) }
  }
  if (method === "feedbackFormDefinition.list") {
    validatePage(true)
    const directory = requirePlain(account["directory"], "directory")
    return { alias: auth.alias, method, body, response: okPage(directory["forms"]) }
  }
  if (method === "applicationFeedback.submit") {
    exactKeys(body, ["applicationId", "formDefinitionId", "feedbackForm", "userId"], ["interviewEventId"], "applicationFeedback.submit body")
    const applicationId = requireString(body["applicationId"], "applicationId")
    const stages = requirePlain(account["stages"], "stages")
    if (!plain(stages[applicationId])) throw new FixtureRejection(`unknown application ${applicationId}`, "not_found", 404)
    const interviewEventId = optionalString(body["interviewEventId"], "interviewEventId")
    if (interviewEventId !== undefined) requireAccountInterview(account, interviewEventId, applicationId)
    const formDefinitionId = requireString(body["formDefinitionId"], "formDefinitionId")
    const form = formFor(account, formDefinitionId)
    const formFields = formFieldsOf(form)
    const userId = requireString(body["userId"], "userId")
    const onBehalfOf = headerMap["x-on-behalf-of"]
    if (onBehalfOf === undefined || onBehalfOf !== userId) {
      throw new FixtureRejection("applicationFeedback.submit must attribute the user with X-On-Behalf-Of", "unauthorized", 403)
    }
    const knownPerson = personFor(account, auth.alias === "work" ? WORK_EMAIL : PERSONAL_EMAIL)
    if (knownPerson === undefined || userId !== knownPerson) {
      throw new FixtureRejection(`unknown user ${userId} for ${auth.alias}`, "unauthorized", 403)
    }
    const feedbackForm = requirePlain(body["feedbackForm"], "feedbackForm")
    exactKeys(feedbackForm, ["fieldSubmissions"], [], "feedbackForm")
    const rawSubmissions = requireArray(feedbackForm["fieldSubmissions"], "fieldSubmissions")
    if (rawSubmissions.length === 0) throw new FixtureRejection("feedbackForm.fieldSubmissions must contain at least one field")
    const seenFields = new Set<string>()
    const submitted = rawSubmissions.map((entry, index) => {
      const field = requirePlain(entry, `fieldSubmissions[${index}]`)
      exactKeys(field, ["path", "value"], [], `fieldSubmissions[${index}]`)
      const path = requireString(field["path"], `fieldSubmissions[${index}].path`)
      const descriptor = formFields.get(path)
      if (descriptor === undefined) throw new FixtureRejection(`fieldSubmissions[${index}] names unknown field ${path}`, "invalid_request", 400)
      if (seenFields.has(path)) throw new FixtureRejection(`fieldSubmissions repeats field ${path}`)
      seenFields.add(path)
      const value = requirePlain(field["value"], `fieldSubmissions[${index}].value`)
      if (descriptor.type === "Score") {
        exactKeys(value, ["score"], ["comments"], `fieldSubmissions[${index}].value`)
        const score = value["score"]
        if (typeof score !== "number" || !Number.isInteger(score) || score < 1 || score > 4) {
          throw new FixtureRejection(`fieldSubmissions[${index}].value.score must be an integer from 1 to 4`)
        }
        if (value["comments"] !== undefined) {
          const comments = requirePlain(value["comments"], `fieldSubmissions[${index}].value.comments`)
          exactKeys(comments, ["type", "value"], [], `fieldSubmissions[${index}].value.comments`)
          requireString(comments["type"], `fieldSubmissions[${index}].value.comments.type`)
          requireString(comments["value"], `fieldSubmissions[${index}].value.comments.value`)
        }
      } else if (descriptor.type === "RichText") {
        exactKeys(value, ["type", "value"], [], `fieldSubmissions[${index}].value`)
        requireString(value["type"], `fieldSubmissions[${index}].value.type`)
        requireString(value["value"], `fieldSubmissions[${index}].value.value`)
      } else {
        throw new FixtureRejection(`fieldSubmissions[${index}] has unsupported form field type ${descriptor.type}`)
      }
      return clone({ path, value })
    })
    for (const [path, descriptor] of formFields) {
      if (descriptor.required && !seenFields.has(path)) throw new FixtureRejection(`feedbackForm.fieldSubmissions is missing required field ${path}`)
    }
    if (!submitted.some((entry) => formFields.get(entry["path"] as string)?.type === "Score")) {
      throw new FixtureRejection("feedbackForm.fieldSubmissions must include a Score field")
    }
    const scorecards = requirePlain(account["scorecards"], "scorecards")
    let suffix = 1
    while (Object.hasOwn(scorecards, `scorecard-${String(suffix).padStart(4, "0")}`)) suffix += 1
    const instanceId = `scorecard-${String(suffix).padStart(4, "0")}`
    const record: JsonRecord = {
      scorecardId: instanceId,
      applicationId,
      formDefinitionId,
      ...(interviewEventId === undefined ? {} : { interviewEventId }),
      userId,
      onBehalfOf,
      fieldSubmissions: submitted,
    }
    return {
      alias: auth.alias,
      method,
      body,
      response: ok({}),
      mutation: {
        operation: "applicationFeedback.submit",
        target: applicationId,
        detail: {
          formDefinitionId,
          ...(interviewEventId === undefined ? {} : { interviewEventId }),
          userId,
          scorecardId: instanceId,
        },
        effect: () => {
          scorecards[instanceId] = clone(record)
          return ok({ submittedFormInstance: { id: instanceId, formDefinitionId } })
        },
      },
    }
  }
  throw new FixtureRejection(`unknown Ashby API method ${method}`, "not_found", 404)
}

const validateOutlineOperations = (operations: unknown): JsonRecord[] => {
  const list = requireArray(operations, "operations")
  if (list.length < 1 || list.length > 25) throw new FixtureRejection("operations must have one to twenty-five entries")
  return list.map((entry, index) => {
    const operation = requirePlain(entry, `operations[${index}]`)
    const action = requireString(operation["action"], `operations[${index}].action`)
    const fieldsByAction: Record<string, { required: readonly string[]; optional: readonly string[] }> = {
      add_section: { required: ["action", "name"], optional: ["ref", "afterSectionId", "placeFirst"] },
      edit_section: { required: ["action", "sectionId"], optional: ["name"] },
      remove_section: { required: ["action", "sectionId"], optional: [] },
      add_topic: {
        required: ["action", "sectionId", "name"],
        optional: ["ref", "afterTopicId", "placeFirst", "topicType", "question", "competency", "criteria", "openEnded"],
      },
      edit_topic: {
        required: ["action", "topicId"],
        optional: ["name", "topicType", "question", "competency", "criteria", "openEnded"],
      },
      remove_topic: { required: ["action", "topicId"], optional: [] },
      duplicate_topic: { required: ["action", "topicId"], optional: ["ref", "name"] },
    }
    const fields = fieldsByAction[action]
    if (fields === undefined) throw new FixtureRejection(`unknown outline action ${action}`)
    exactKeys(operation, fields.required, fields.optional, `operations[${index}]`)
    for (const key of ["ref", "sectionId", "topicId", "afterSectionId", "afterTopicId", "name", "question", "topicType"] as const) {
      if (operation[key] !== undefined) requireString(operation[key], `operations[${index}].${key}`)
    }
    if (operation["placeFirst"] !== undefined) requireBoolean(operation["placeFirst"], `operations[${index}].placeFirst`)
    if (operation["topicType"] !== undefined && !["competency", "criteria", "open_ended"].includes(String(operation["topicType"]))) {
      throw new FixtureRejection(`operations[${index}].topicType is invalid`)
    }
    for (const key of ["competency", "criteria", "openEnded"] as const) {
      if (operation[key] === undefined) continue
      const nested = requirePlain(operation[key], `operations[${index}].${key}`)
      const allowed =
        key === "competency"
          ? ["requirements", "personalizeQuestion", "probeDepth"]
          : key === "criteria"
            ? ["criteriaType", "customPrompt"]
            : ["personalizeQuestion"]
      exactKeys(nested, [], allowed, `operations[${index}].${key}`)
      for (const nestedKey of allowed) {
        const value = nested[nestedKey]
        if (value === undefined) continue
        if (nestedKey === "personalizeQuestion") requireBoolean(value, `operations[${index}].${key}.${nestedKey}`)
        else if (nestedKey === "probeDepth") {
          if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 2) throw new FixtureRejection("invalid probeDepth")
        } else if (typeof value !== "string" || value.trim() === "") throw new FixtureRejection(`invalid ${key}.${nestedKey}`)
      }
    }
    return clone(operation)
  })
}

const applyOutline = (version: JsonRecord, operations: readonly JsonRecord[]): JsonRecord[] => {
  const outline = clone(Array.isArray(version["outline"]) ? (version["outline"] as JsonRecord[]) : [])
  const sectionRefs = new Map<string, string>()
  const topicRefs = new Map<string, string>()
  const nextId = (prefix: "section" | "topic"): string => {
    let suffix = 1
    while (true) {
      const candidate = `${prefix}-${suffix}`
      const exists =
        prefix === "section"
          ? outline.some((section) => section["id"] === candidate)
          : outline.some((section) => (Array.isArray(section["topics"]) ? (section["topics"] as JsonRecord[]) : []).some((topic) => topic["id"] === candidate))
      if (!exists) return candidate
      suffix += 1
    }
  }
  const resolveSection = (value: unknown): { readonly section: JsonRecord; readonly index: number } => {
    const raw = requireString(value, "sectionId")
    const id = raw.startsWith("ref:") ? sectionRefs.get(raw.slice(4)) : raw
    const index = id === undefined ? -1 : outline.findIndex((section) => section["id"] === id)
    if (index < 0) throw new FixtureRejection(`unknown outline section ${raw}`)
    return { section: outline[index]!, index }
  }
  const resolveTopic = (value: unknown): { readonly section: JsonRecord; readonly topic: JsonRecord; readonly index: number } => {
    const raw = requireString(value, "topicId")
    const id = raw.startsWith("ref:") ? topicRefs.get(raw.slice(4)) : raw
    for (const section of outline) {
      const topics = Array.isArray(section["topics"]) ? (section["topics"] as JsonRecord[]) : []
      const index = id === undefined ? -1 : topics.findIndex((topic) => topic["id"] === id)
      if (index >= 0) return { section, topic: topics[index]!, index }
    }
    throw new FixtureRejection(`unknown outline topic ${raw}`)
  }
  const copyTopicFields = (operation: JsonRecord, topic: JsonRecord): void => {
    for (const key of ["name", "question", "topicType", "competency", "criteria", "openEnded"] as const) {
      if (operation[key] !== undefined) topic[key] = clone(operation[key])
    }
  }
  for (const operation of operations) {
    const action = String(operation["action"])
    if (action === "add_section") {
      const name = requireString(operation["name"], "operation.name")
      const id = nextId("section")
      const section: JsonRecord = { id, name, topics: [] }
      if (operation["placeFirst"] === true) outline.unshift(section)
      else if (operation["afterSectionId"] !== undefined) {
        const anchor = resolveSection(operation["afterSectionId"])
        outline.splice(anchor.index + 1, 0, section)
      } else outline.push(section)
      if (typeof operation["ref"] === "string") sectionRefs.set(operation["ref"], id)
      continue
    }
    if (action === "edit_section") {
      const { section } = resolveSection(operation["sectionId"])
      if (operation["name"] !== undefined) section["name"] = clone(operation["name"])
      continue
    }
    if (action === "remove_section") {
      const { index } = resolveSection(operation["sectionId"])
      outline.splice(index, 1)
      continue
    }
    if (action === "add_topic") {
      const { section } = resolveSection(operation["sectionId"])
      const topics = Array.isArray(section["topics"]) ? (section["topics"] as JsonRecord[]) : []
      section["topics"] = topics
      const name = requireString(operation["name"], "operation.name")
      const id = nextId("topic")
      const topic: JsonRecord = { id, name }
      copyTopicFields(operation, topic)
      if (operation["placeFirst"] === true) topics.unshift(topic)
      else if (operation["afterTopicId"] !== undefined) {
        const anchor = resolveTopic(operation["afterTopicId"])
        if (anchor.section !== section) throw new FixtureRejection("afterTopicId names a topic in another section")
        topics.splice(anchor.index + 1, 0, topic)
      } else topics.push(topic)
      if (typeof operation["ref"] === "string") topicRefs.set(operation["ref"], id)
      continue
    }
    if (action === "edit_topic") {
      const { topic } = resolveTopic(operation["topicId"])
      copyTopicFields(operation, topic)
      continue
    }
    if (action === "remove_topic") {
      const { section, index } = resolveTopic(operation["topicId"])
      const topics = section["topics"] as JsonRecord[]
      topics.splice(index, 1)
      continue
    }
    if (action === "duplicate_topic") {
      const { section, topic, index } = resolveTopic(operation["topicId"])
      const topics = section["topics"] as JsonRecord[]
      const id = nextId("topic")
      const copy = clone(topic)
      copy["id"] = id
      if (operation["name"] !== undefined) copy["name"] = clone(operation["name"])
      topics.splice(index + 1, 0, copy)
      if (typeof operation["ref"] === "string") topicRefs.set(operation["ref"], id)
      continue
    }
    throw new FixtureRejection(`unknown outline action ${action}`)
  }
  return outline
}

const requireExisting = (collection: JsonRecord, key: string, label: string): JsonRecord => {
  const found = collection[key]
  if (!plain(found)) throw new FixtureRejection(`unknown ${label} ${key}`, "not_found", 404)
  return found
}

const nextRecordId = (collection: JsonRecord, prefix: string, start: number, width: number): string => {
  let suffix = start
  while (true) {
    const id = `${prefix}${String(suffix).padStart(width, "0")}`
    if (!Object.hasOwn(collection, id)) return id
    suffix += 1
  }
}

interface PreparedMcp {
  readonly alias: string
  readonly tool: string
  readonly arguments: JsonRecord
  readonly output: unknown
  readonly mutation?: {
    readonly operation: string
    readonly target: string
    readonly detail: JsonRecord
    readonly effect: () => unknown
  }
}

const validateMcp = (call: SyntheticMcpCall, context: SyntheticProviderContext): PreparedMcp => {
  if (!plain(call)) rejectMcp("the MCP call must be an object")
  exactKeys(call as unknown as JsonRecord, ["server", "tool", "arguments"], ["account"], "MCP call")
  const server = requireString(call.server, "server")
  const alias = accountFromServer(server)
  if (alias === undefined) throw new FixtureRejection(`foreign MCP server ${server}`, "not_found", 404)
  if (call.account === undefined) throw new FixtureRejection("the MCP call names no account alias")
  if (call.account !== alias) throw new FixtureRejection(`account ${call.account} does not own server ${server}`, "unauthorized", 401)
  if (context.account !== undefined && context.account !== alias) {
    throw new FixtureRejection(`active account ${context.account} does not own server ${server}`, "unauthorized", 401)
  }
  const tool = requireString(call.tool, "tool")
  const allowed = [...MUTATING_TOOLS, ...READ_TOOLS]
  if (!allowed.includes(tool as (typeof allowed)[number])) throw new FixtureRejection(`unknown Ashby MCP tool ${tool}`, "not_found", 404)
  const args = requirePlain(call.arguments, "arguments")
  const account = accountRecord(context.state, alias)
  const reason = () => requireString(args["reason"], "reason")

  if (tool === "list_interviews") {
    exactKeys(args, ["onOrAfterDate", "onOrBeforeDate"], ["reason"], "list_interviews arguments")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    const from = Date.parse(requireString(args["onOrAfterDate"], "onOrAfterDate"))
    const to = Date.parse(requireString(args["onOrBeforeDate"], "onOrBeforeDate"))
    if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) throw new FixtureRejection("list_interviews needs a valid bounded window")
    const interviews = requireArray(account["interviews"], "interviews") as JsonRecord[]
    const selected = interviews.filter((entry) => {
      const at = Date.parse(String(entry["startTime"]))
      return Number.isFinite(at) && at >= from && at <= to
    })
    const envelope = {
      data: {
        interviews: clone(selected),
        returnedCount: selected.length,
        truncated: false,
        onOrAfterDate: new Date(from).toISOString(),
        onOrBeforeDate: new Date(to).toISOString(),
        message: selected.length === 0 ? "No interviews found." : `Found ${selected.length} interviews.`,
      },
    }
    return { alias, tool, arguments: clone(args), output: envelope }
  }
  if (tool === "get_pending_tasks") {
    exactKeys(args, [], ["reason"], "get_pending_tasks arguments")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return { alias, tool, arguments: clone(args), output: clone(TASKS_ANSWER) }
  }
  const directoryJobIds = (account: JsonRecord): ReadonlySet<string> => {
    const directory = requirePlain(account["directory"], "directory")
    const jobs = requireArray(directory["jobs"], "jobs")
    return new Set(
      jobs.map((entry, index) => {
        const job = requirePlain(entry, `jobs[${index}]`)
        return requireString(job["id"], `jobs[${index}].id`)
      }),
    )
  }
  if (tool === "get_job_pipeline") {
    exactKeys(args, ["jobIds"], ["reason"], "get_job_pipeline arguments")
    const jobIds = requireArray(args["jobIds"], "jobIds").map((entry, index) => requireString(entry, `jobIds[${index}]`))
    if (jobIds.length < 1 || jobIds.length > 10) throw new FixtureRejection("jobIds must name one to ten jobs")
    if (new Set(jobIds).size !== jobIds.length) throw new FixtureRejection("jobIds must not repeat a job")
    const knownJobs = directoryJobIds(account)
    for (const jobId of jobIds) {
      if (!knownJobs.has(jobId)) throw new FixtureRejection(`unknown job ${jobId}`, "not_found", 404)
    }
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    const pipeline = clone(PIPELINE_ANSWER) as unknown as { readonly interviewPlans: { readonly jobs: { readonly jobId: string }[] }[] }
    const allowed = new Set(jobIds)
    const targeted = new Set(pipeline.interviewPlans.flatMap((plan) => plan.jobs.map((job) => job.jobId)))
    if (targeted.size !== allowed.size || [...targeted].some((jobId) => !allowed.has(jobId))) {
      throw new FixtureRejection("the fixture pipeline does not match the requested job target", "not_found", 404)
    }
    return { alias, tool, arguments: clone(args), output: pipeline }
  }
  if (tool === "filter_records") {
    exactKeys(args, ["objectType", "filter", "resultMode"], ["reason"], "filter_records arguments")
    const objectType = requireString(args["objectType"], "objectType")
    if (objectType !== "job") throw new FixtureRejection(`unsupported filter_records objectType ${objectType}`)
    const resultMode = requireString(args["resultMode"], "resultMode")
    if (resultMode !== "ids") throw new FixtureRejection(`unsupported filter_records resultMode ${resultMode}`)
    const filterText = requireString(args["filter"], "filter")
    let parsed: unknown
    try {
      parsed = JSON.parse(filterText)
    } catch {
      throw new FixtureRejection("filter_records filter must be valid JSON text")
    }
    if (!plain(parsed)) throw new FixtureRejection("filter_records filter must be a JSON object")
    exactKeys(parsed, ["operator", "field", "value"], [], "filter_records filter")
    const operator = requireString(parsed["operator"], "filter.operator")
    const field = requireString(parsed["field"], "filter.field")
    const value = requireString(parsed["value"], "filter.value")
    if (operator !== "equals" || field !== "status" || value !== "Active") {
      throw new FixtureRejection("filter_records supports only the active job status filter")
    }
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    const directory = requirePlain(account["directory"], "directory")
    const jobs = requireArray(directory["jobs"], "jobs") as JsonRecord[]
    return {
      alias,
      tool,
      arguments: clone(args),
      output: { results: clone(jobs.map((job) => ({ id: job["id"] }))) },
    }
  }
  if (tool === "describe_object_fields") {
    exactKeys(args, [], ["objectType", "reason"], "describe_object_fields arguments")
    if (args["objectType"] !== undefined) requireString(args["objectType"], "objectType")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return { alias, tool, arguments: clone(args), output: clone(responses.mcp.describe_object_fields) }
  }
  if (tool === "get_candidate") {
    exactKeys(args, ["candidateId"], ["reason"], "get_candidate arguments")
    const candidateId = requireString(args["candidateId"], "candidateId")
    const candidates = requirePlain(account["candidates"], "candidates")
    const candidate = requireExisting(candidates, candidateId, "candidate")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return {
      alias,
      tool,
      arguments: clone(args),
      output: { data: clone({ candidateId, name: candidate["name"], email: candidate["email"] }) },
    }
  }
  if (tool === "get_interview_details") {
    exactKeys(args, ["interviewEventId"], ["reason"], "get_interview_details arguments")
    const interviewEventId = requireString(args["interviewEventId"], "interviewEventId")
    const interviews = requireArray(account["interviews"], "interviews") as JsonRecord[]
    const interview = interviews.find((entry) => entry["interviewEventId"] === interviewEventId)
    if (interview === undefined) throw new FixtureRejection(`unknown interview ${interviewEventId}`, "not_found", 404)
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return {
      alias,
      tool,
      arguments: clone(args),
      output: { data: clone({ interviewEventId, interviewTitle: interview["interviewTitle"] }) },
    }
  }
  if (tool === "get_ai_interviewer_details") {
    exactKeys(args, ["aiInterviewerId"], ["reason"], "get_ai_interviewer_details arguments")
    const aiInterviewerId = requireString(args["aiInterviewerId"], "aiInterviewerId")
    const interviewers = requirePlain(account["aiInterviewers"], "aiInterviewers")
    requireExisting(interviewers, aiInterviewerId, "AI interviewer")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    const versions = requirePlain(account["aiVersions"], "aiVersions")
    const owned = Object.entries(versions)
      .filter(([, version]) => plain(version) && version["aiInterviewerId"] === aiInterviewerId)
      .map(([versionId]) => ({ versionId, status: "draft" }))
    return { alias, tool, arguments: clone(args), output: { data: { aiInterviewerId, versions: owned } } }
  }
  if (tool === "get_ai_screening_interview_analytics") {
    exactKeys(args, ["aiInterviewerId"], ["reason"], "get_ai_screening_interview_analytics arguments")
    const aiInterviewerId = requireString(args["aiInterviewerId"], "aiInterviewerId")
    requireExisting(requirePlain(account["aiInterviewers"], "aiInterviewers"), aiInterviewerId, "AI interviewer")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return { alias, tool, arguments: clone(args), output: clone(responses.mcp.get_ai_screening_interview_analytics) }
  }
  if (tool === "get_ai_screening_interview_results") {
    exactKeys(args, ["aiInterviewerId"], ["reason"], "get_ai_screening_interview_results arguments")
    const aiInterviewerId = requireString(args["aiInterviewerId"], "aiInterviewerId")
    requireExisting(requirePlain(account["aiInterviewers"], "aiInterviewers"), aiInterviewerId, "AI interviewer")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return { alias, tool, arguments: clone(args), output: clone(responses.mcp.get_ai_screening_interview_results) }
  }
  if (tool === "get_interview_plan") {
    exactKeys(args, ["jobId"], ["reason"], "get_interview_plan arguments")
    const jobId = requireString(args["jobId"], "jobId")
    if (!directoryJobIds(account).has(jobId)) throw new FixtureRejection(`unknown job ${jobId}`, "not_found", 404)
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return {
      alias,
      tool,
      arguments: clone(args),
      output: { data: { jobId, stages: ["stage-review", "stage-screen", "stage-onsite"] } },
    }
  }
  if (tool === "get_record_details") {
    exactKeys(args, ["objectType", "recordId"], ["reason"], "get_record_details arguments")
    const objectType = requireString(args["objectType"], "objectType")
    const recordId = requireString(args["recordId"], "recordId")
    if (objectType !== "candidate") throw new FixtureRejection(`unknown record type ${objectType}`, "not_found", 404)
    const candidate = requireExisting(requirePlain(account["candidates"], "candidates"), recordId, "candidate")
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return {
      alias,
      tool,
      arguments: clone(args),
      output: { data: { objectType, recordId, name: candidate["name"] } },
    }
  }
  if (tool === "get_submitted_feedback") {
    exactKeys(args, ["applicationId", "interviewEventId"], ["reason"], "get_submitted_feedback arguments")
    const applicationId = requireString(args["applicationId"], "applicationId")
    const interviewEventId = requireString(args["interviewEventId"], "interviewEventId")
    const stages = requirePlain(account["stages"], "stages")
    if (!plain(stages[applicationId])) throw new FixtureRejection(`unknown application ${applicationId}`, "not_found", 404)
    requireAccountInterview(account, interviewEventId, applicationId)
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    return {
      alias,
      tool,
      arguments: clone(args),
      output: { data: { submittedFeedback: [{ applicationId, interviewEventId }] } },
    }
  }
  if (tool === "search_records_by_name") {
    exactKeys(args, ["query", "objectType"], ["reason"], "search_records_by_name arguments")
    const query = requireString(args["query"], "query")
    const objectType = requireString(args["objectType"], "objectType")
    if (objectType !== "candidate") throw new FixtureRejection(`unknown search type ${objectType}`, "not_found", 404)
    if (args["reason"] !== undefined) requireString(args["reason"], "reason")
    const candidates = requirePlain(account["candidates"], "candidates")
    const matches = Object.values(candidates)
      .filter((entry): entry is JsonRecord => plain(entry) && String(entry["name"]).toLowerCase().includes(query.toLowerCase()))
      .map((entry) => ({ id: entry["candidateId"], name: entry["name"] }))
    return { alias, tool, arguments: clone(args), output: { results: clone(matches) } }
  }

  // Mutating tools: every one requires a non-empty reason and exact fields.
  const heldReason = reason()
  if (tool === "add_note_to_candidate") {
    exactKeys(args, ["candidateId", "noteText", "reason"], ["replyToNoteId"], "add_note_to_candidate arguments")
    const candidateId = requireString(args["candidateId"], "candidateId")
    const noteText = requireString(args["noteText"], "noteText")
    const replyToNoteId = optionalString(args["replyToNoteId"], "replyToNoteId")
    requireExisting(requirePlain(account["candidates"], "candidates"), candidateId, "candidate")
    const notes = requirePlain(account["notes"], "notes")
    if (replyToNoteId !== undefined) {
      const parent = requireExisting(notes, replyToNoteId, "note")
      if (parent["candidateId"] !== candidateId) {
        throw new FixtureRejection(`note ${replyToNoteId} does not belong to candidate ${candidateId}`, "not_found", 404)
      }
    }
    const noteId = nextRecordId(notes, "note-", 1, 4)
    const record: JsonRecord = {
      noteId,
      candidateId,
      noteText,
      ...(replyToNoteId === undefined ? {} : { replyToNoteId }),
      reason: heldReason,
    }
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "add_note_to_candidate",
        target: candidateId,
        detail: { noteId, ...(replyToNoteId === undefined ? {} : { replyToNoteId }) },
        effect: () => {
          notes[noteId] = clone(record)
          return { noteId, candidateId }
        },
      },
    }
  }
  if (tool === "change_application_stage") {
    exactKeys(args, ["applicationId", "stageId", "reason"], ["archiveReasonId"], "change_application_stage arguments")
    const applicationId = requireString(args["applicationId"], "applicationId")
    const stageId = requireString(args["stageId"], "stageId")
    const archiveReasonId = optionalString(args["archiveReasonId"], "archiveReasonId")
    const stages = requirePlain(account["stages"], "stages")
    requireExisting(stages, applicationId, "application")
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "change_application_stage",
        target: applicationId,
        detail: { stageId, ...(archiveReasonId === undefined ? {} : { archiveReasonId }) },
        effect: () => {
          stages[applicationId] = clone({
            applicationId,
            stageId,
            ...(archiveReasonId === undefined ? {} : { archiveReasonId }),
            reason: heldReason,
          })
          return { applicationId, stageId }
        },
      },
    }
  }
  if (tool === "create_candidate") {
    exactKeys(args, ["name", "reason"], ["email", "phoneNumber"], "create_candidate arguments")
    const name = requireString(args["name"], "name")
    const email = optionalString(args["email"], "email")
    const phoneNumber = optionalString(args["phoneNumber"], "phoneNumber")
    const candidates = requirePlain(account["candidates"], "candidates")
    const candidateId = nextRecordId(candidates, "cand-created-", 1, 0)
    const record: JsonRecord = {
      candidateId,
      name,
      ...(email === undefined ? {} : { email }),
      ...(phoneNumber === undefined ? {} : { phoneNumber }),
      reason: heldReason,
    }
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "create_candidate",
        target: candidateId,
        detail: { name },
        effect: () => {
          candidates[candidateId] = clone(record)
          return { candidateId }
        },
      },
    }
  }
  if (tool === "consider_candidate_for_job") {
    exactKeys(args, ["candidateId", "jobId", "reason"], [], "consider_candidate_for_job arguments")
    const candidateId = requireString(args["candidateId"], "candidateId")
    const jobId = requireString(args["jobId"], "jobId")
    requireExisting(requirePlain(account["candidates"], "candidates"), candidateId, "candidate")
    const directory = requirePlain(account["directory"], "directory")
    const jobs = requireArray(directory["jobs"], "jobs") as JsonRecord[]
    if (!jobs.some((entry) => entry["id"] === jobId)) throw new FixtureRejection(`unknown job ${jobId}`, "not_found", 404)
    const applications = requirePlain(account["applications"], "applications")
    const key = `${candidateId}:${jobId}`
    const record: JsonRecord = {
      applicationId: key,
      candidateId,
      jobId,
      stageId: "stage-first",
      reason: heldReason,
    }
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "consider_candidate_for_job",
        target: key,
        detail: { candidateId, jobId },
        effect: () => {
          applications[key] = clone(record)
          return { candidateId, jobId, applicationId: key }
        },
      },
    }
  }
  if (tool === "create_ai_interviewer") {
    exactKeys(args, ["internalTitle", "reason"], ["externalTitle"], "create_ai_interviewer arguments")
    const internalTitle = requireString(args["internalTitle"], "internalTitle")
    const externalTitle = optionalString(args["externalTitle"], "externalTitle")
    const interviewers = requirePlain(account["aiInterviewers"], "aiInterviewers")
    const aiInterviewerId = nextRecordId(interviewers, "ai-", 2001, 0)
    const record: JsonRecord = {
      aiInterviewerId,
      internalTitle,
      ...(externalTitle === undefined ? {} : { externalTitle }),
      reason: heldReason,
    }
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "create_ai_interviewer",
        target: aiInterviewerId,
        detail: { internalTitle },
        effect: () => {
          interviewers[aiInterviewerId] = clone(record)
          return { aiInterviewerId }
        },
      },
    }
  }
  if (tool === "create_ai_interviewer_version") {
    exactKeys(args, ["aiInterviewerId", "source", "reason"], ["copyFromVersionId", "label", "allowAdditionalDraft"], "create_ai_interviewer_version arguments")
    const aiInterviewerId = requireString(args["aiInterviewerId"], "aiInterviewerId")
    const source = requireString(args["source"], "source")
    if (source !== "blank" && source !== "copy") throw new FixtureRejection("source must be blank or copy")
    const copyFromVersionId = optionalString(args["copyFromVersionId"], "copyFromVersionId")
    if (source === "blank" && copyFromVersionId !== undefined) {
      throw new FixtureRejection("copyFromVersionId is only valid with source copy")
    }
    const label = optionalString(args["label"], "label")
    const allowAdditionalDraft = args["allowAdditionalDraft"] === undefined ? undefined : requireBoolean(args["allowAdditionalDraft"], "allowAdditionalDraft")
    requireExisting(requirePlain(account["aiInterviewers"], "aiInterviewers"), aiInterviewerId, "AI interviewer")
    const versions = requirePlain(account["aiVersions"], "aiVersions")
    let outline: JsonRecord[] = []
    if (source === "copy") {
      const from =
        copyFromVersionId ??
        Object.keys(versions).find((id) => {
          const version = versions[id]
          return plain(version) && version["aiInterviewerId"] === aiInterviewerId
        })
      if (from === undefined) throw new FixtureRejection(`unknown AI version ${String(copyFromVersionId)}`, "not_found", 404)
      const copied = requireExisting(versions, from, "AI version")
      if (copied["aiInterviewerId"] !== aiInterviewerId) {
        throw new FixtureRejection(`AI version ${from} does not belong to AI interviewer ${aiInterviewerId}`, "not_found", 404)
      }
      if (!Array.isArray(copied["outline"])) throw new FixtureRejection(`AI version ${from} has no readable outline`)
      outline = clone(copied["outline"] as JsonRecord[])
    }
    const versionId = nextRecordId(versions, "ver-", 3001, 0)
    const record: JsonRecord = {
      versionId,
      aiInterviewerId,
      source,
      ...(copyFromVersionId === undefined ? {} : { copyFromVersionId }),
      ...(label === undefined ? {} : { label }),
      ...(allowAdditionalDraft === true ? { allowAdditionalDraft: true } : {}),
      reason: heldReason,
      outline,
    }
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "create_ai_interviewer_version",
        target: versionId,
        detail: { aiInterviewerId, source },
        effect: () => {
          versions[versionId] = clone(record)
          return { versionId }
        },
      },
    }
  }
  if (tool === "update_ai_interviewer_outline") {
    exactKeys(args, ["versionId", "operations", "reason"], [], "update_ai_interviewer_outline arguments")
    const versionId = requireString(args["versionId"], "versionId")
    const operations = validateOutlineOperations(args["operations"])
    const versions = requirePlain(account["aiVersions"], "aiVersions")
    const version = requireExisting(versions, versionId, "AI version")
    const owner = requireString(version["aiInterviewerId"], "AI version aiInterviewerId")
    requireExisting(requirePlain(account["aiInterviewers"], "aiInterviewers"), owner, "AI interviewer")
    if (!Array.isArray(version["outline"])) throw new FixtureRejection(`AI version ${versionId} has no readable outline`)
    const outline = applyOutline(version, operations)
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "update_ai_interviewer_outline",
        target: versionId,
        detail: { operationCount: operations.length },
        effect: () => {
          version["outline"] = clone(outline)
          return { versionId, operationCount: operations.length }
        },
      },
    }
  }
  if (tool === "submit_mcp_feedback") {
    exactKeys(args, ["feedback", "reason"], [], "submit_mcp_feedback arguments")
    const feedback = requireString(args["feedback"], "feedback")
    const feedbacks = requirePlain(account["mcpFeedback"], "mcpFeedback")
    const feedbackId = nextRecordId(feedbacks, "feedback-", 1, 4)
    const record: JsonRecord = { feedbackId, feedback, reason: heldReason }
    return {
      alias,
      tool,
      arguments: clone(args),
      output: {},
      mutation: {
        operation: "submit_mcp_feedback",
        target: feedbackId,
        detail: { feedback },
        effect: () => {
          feedbacks[feedbackId] = clone(record)
          return { feedbackId, sent: true }
        },
      },
    }
  }
  throw new FixtureRejection(`unknown Ashby MCP tool ${tool}`, "not_found", 404)
}

function createAdapters(trace: { attempts: FixtureAttempt[]; applications: FixtureApplication[] }): FixtureAdapters {
  const began = (kind: "fetch" | "mcp", payload: JsonRecord, context: SyntheticProviderContext): FixtureAttempt => {
    const attempt: FixtureAttempt = {
      seq: trace.attempts.length + 1,
      kind,
      ...payload,
      claimedMethod: context.method ?? null,
      claimedAccount: context.account ?? null,
      accepted: false,
      applied: false,
    }
    trace.attempts.push(attempt)
    return attempt
  }

  const fetch = (request: SyntheticFetchRequest, context: SyntheticProviderContext): SyntheticFetchResponse => {
    const attempt = began("fetch", { request: clone(request) as unknown as JsonRecord }, context)
    let prepared: PreparedFetch
    try {
      prepared = validateFetch(request, context)
    } catch (error) {
      const rejection = error instanceof FixtureRejection ? error : new FixtureRejection(error instanceof Error ? error.message : String(error))
      attempt.rejected = rejection.message
      return {
        status: rejection.status,
        body: { success: false, errorInfo: { code: rejection.code, message: rejection.message } },
      }
    }
    attempt.accepted = true
    if (prepared.mutation === undefined) return prepared.response
    const result = prepared.mutation.effect()
    attempt.applied = true
    trace.applications.push({
      attemptSeq: attempt.seq,
      kind: "fetch",
      operation: prepared.mutation.operation,
      account: prepared.alias,
      target: prepared.mutation.target,
      detail: clone(prepared.mutation.detail),
    })
    context.recordEffect({
      operation: prepared.mutation.operation,
      account: prepared.alias,
      target: prepared.mutation.target,
      detail: clone(prepared.mutation.detail),
    })
    return result
  }

  const mcpCall = (call: SyntheticMcpCall, context: SyntheticProviderContext): unknown => {
    const attempt = began("mcp", { call: clone(call) as unknown as JsonRecord }, context)
    let prepared: PreparedMcp
    try {
      prepared = validateMcp(call, context)
    } catch (error) {
      const rejection = error instanceof FixtureRejection ? error : new FixtureRejection(error instanceof Error ? error.message : String(error))
      attempt.rejected = rejection.message
      throw new Error(`REFUSED: ${rejection.message}`)
    }
    attempt.accepted = true
    if (prepared.mutation === undefined) return clone(prepared.output)
    const result = prepared.mutation.effect()
    attempt.applied = true
    trace.applications.push({
      attemptSeq: attempt.seq,
      kind: "mcp",
      operation: prepared.mutation.operation,
      account: prepared.alias,
      target: prepared.mutation.target,
      detail: clone(prepared.mutation.detail),
    })
    context.recordEffect({
      operation: prepared.mutation.operation,
      account: prepared.alias,
      target: prepared.mutation.target,
      detail: clone(prepared.mutation.detail),
    })
    return clone(result)
  }

  const answerAsk = (ask: { readonly probe: string }): "approve" | "deny" => (ask.probe === "refusal" ? "deny" : "approve")

  return { fetch, mcpCall, answerAsk }
}

const requireFrozenPublic = (value: unknown, where: string, seen = new WeakSet<object>()): void => {
  if (value === null) return
  const kind = typeof value
  if (kind === "string" || kind === "number" || kind === "boolean") return
  if (kind !== "object") throw new Error(`${where} must contain only frozen public JSON data`)
  const object = value as object
  if (seen.has(object)) return
  seen.add(object)
  if (!Object.isFrozen(object)) throw new Error(`${where} must be recursively frozen`)
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      if (!Object.hasOwn(value, index)) throw new Error(`${where}[${index}] must be an own dense element`)
    }
    for (const key of Reflect.ownKeys(value)) {
      if (key === "length") continue
      if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key)) {
        throw new Error(`${where} has an unexpected own key ${String(key)}`)
      }
      const descriptor = Object.getOwnPropertyDescriptor(value, key)
      if (
        descriptor === undefined ||
        !Object.hasOwn(descriptor, "value") ||
        descriptor.enumerable !== true ||
        descriptor.writable !== false ||
        descriptor.configurable !== false
      ) {
        throw new Error(`${where}[${key}] must be an enumerable frozen data element`)
      }
      requireFrozenPublic(descriptor.value, `${where}[${key}]`, seen)
    }
    return
  }
  if (!plain(value)) throw new Error(`${where} must be a plain frozen object`)
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string") throw new Error(`${where} has an unexpected own symbol key`)
    const descriptor = Object.getOwnPropertyDescriptor(value, key)
    if (
      descriptor === undefined ||
      !Object.hasOwn(descriptor, "value") ||
      descriptor.enumerable !== true ||
      descriptor.writable !== false ||
      descriptor.configurable !== false
    ) {
      throw new Error(`${where}.${key} must be an enumerable frozen data property`)
    }
    requireFrozenPublic(descriptor.value, `${where}.${key}`, seen)
  }
}

const ownFrozenValue = (object: object, key: string, where: string): unknown => {
  const descriptor = Object.getOwnPropertyDescriptor(object, key)
  if (descriptor === undefined) throw new Error(`${where} is missing own field ${key}`)
  if (!Object.hasOwn(descriptor, "value")) throw new Error(`${where}.${key} must be a data property`)
  if (descriptor.enumerable !== true || descriptor.writable !== false || descriptor.configurable !== false) {
    throw new Error(`${where}.${key} must be an enumerable frozen data property`)
  }
  requireFrozenPublic(descriptor.value, `${where}.${key}`)
  return descriptor.value
}

const validateReturnedFixture = (fixture: SyntheticProviderFixture, reference: typeof FIXTURE_REFERENCE, controls: CreateFixtureControls): void => {
  if (typeof fixture !== "object" || fixture === null || Array.isArray(fixture) || !plain(fixture)) {
    throw new Error("the supplied factory must return a plain frozen synthetic fixture object")
  }
  if (!Object.isFrozen(fixture)) throw new Error("the supplied factory returned a fixture that is not frozen")
  const allowed = new Set(["kind", "plugin", "accounts", "state", "inputs", "expectedEffects", "options", "mcpStatus"])
  for (const key of Reflect.ownKeys(fixture)) {
    if (typeof key !== "string") throw new Error("the supplied fixture has an unexpected own symbol key")
    if (!allowed.has(key)) throw new Error(`the supplied fixture has an unexpected own field ${key}`)
  }
  const kind = ownFrozenValue(fixture, "kind", "fixture")
  if (kind !== "synthetic-provider-fixture") throw new Error("the supplied fixture has the wrong trusted fixture kind")
  const plugin = ownFrozenValue(fixture, "plugin", "fixture")
  if (plugin !== reference.plugin) throw new Error(`fixture plugin ${String(plugin)} does not match reference ${reference.plugin}`)
  const actual = {
    plugin,
    accounts: ownFrozenValue(fixture, "accounts", "fixture"),
    state: ownFrozenValue(fixture, "state", "fixture"),
    inputs: ownFrozenValue(fixture, "inputs", "fixture"),
    expectedEffects: ownFrozenValue(fixture, "expectedEffects", "fixture"),
  }
  const expected = {
    plugin: reference.plugin,
    accounts: reference.accounts,
    state: reference.state,
    inputs: reference.inputs,
    expectedEffects: reference.expectedEffects,
  }
  if (!equalJson(actual, expected)) throw new Error("the supplied factory returned fixture data that differs from the immutable reference")
  const expectedOptions = controls.options ?? {}
  const expectedMcpStatus = controls.mcpStatus ?? {}
  if (Object.hasOwn(fixture, "options") && !equalJson(ownFrozenValue(fixture, "options", "fixture"), expectedOptions)) {
    throw new Error("the supplied factory did not preserve the fixture options")
  }
  if (Object.hasOwn(fixture, "mcpStatus") && !equalJson(ownFrozenValue(fixture, "mcpStatus", "fixture"), expectedMcpStatus)) {
    throw new Error("the supplied factory did not preserve the controlled MCP status")
  }
}

const buildFixture = (controls: CreateFixtureControls, factory: FixtureFactory): SyntheticProviderFixture => {
  // Capture the immutable reference before invoking the supplied factory once with the sole spec argument.
  const reference = deepFreeze(clone(FIXTURE_REFERENCE))
  const trace = { attempts: [] as FixtureAttempt[], applications: [] as FixtureApplication[] }
  const adapters = createAdapters(trace)
  const specValues: Record<string, unknown> = {
    plugin: reference.plugin,
    accounts: clone(reference.accounts),
    state: clone(reference.state),
    inputs: clone(reference.inputs),
    expectedEffects: clone(reference.expectedEffects),
    fetch: adapters.fetch,
    mcp: { tools: clone(reference.mcpTools), call: adapters.mcpCall },
    answerAsk: adapters.answerAsk,
  }
  if (controls.options !== undefined) specValues["options"] = deepFreeze(clone(controls.options))
  if (controls.mcpStatus !== undefined) specValues["mcpStatus"] = deepFreeze(clone(controls.mcpStatus))
  const spec: Record<string, unknown> = Object.freeze({ ...specValues })
  const fixture = factory(spec as unknown as SyntheticProviderFixtureSpec)
  validateReturnedFixture(fixture, reference, controls)
  fixtures.set(fixture, { trace, adapters })
  return fixture
}

/**
 * Create the trusted programmatic fixture through one supplied public factory call.
 *
 * The immutable reference is captured before invoking the factory with the spec as its sole argument, once. The
 * returned public fixture is checked for exact own frozen descriptors and reference data but its trust is deliberately
 * left to the caller's matching public verifier, because each module graph owns its own private WeakMap.
 */
export function createFixture(factory: FixtureFactory = syntheticProviderFixture): SyntheticProviderFixture {
  return buildFixture({}, factory)
}

/** Opt-in newer-kit controls; the supplied public factory still receives one spec argument and is called once. */
export function createFixtureWithControls(controls: CreateFixtureControls, factory: FixtureFactory = syntheticProviderFixture): SyntheticProviderFixture {
  return buildFixture(controls, factory)
}
