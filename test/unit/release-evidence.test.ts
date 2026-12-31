/**
 * Release evidence for the 30 December sweep: real plugin doors over a synthetic Ashby, with fixture values.
 *
 * Two account aliases carry similar-titled interviews; previews name the selected account and exact target. Dynamic
 * account removal, wrong-account commits and declined commits make no downstream call. The scorecard, note and stage
 * change survive a caller-lost reply across a fresh harness with the same durable journal, and an ambiguous provider
 * failure remains consumed across a restart with no automatic duplicate. Every candidate and screening commit answers
 * confirmation and repeat-safety at the tool door, and an events cursor resumes across overlapping pages and a host
 * restart. The real embedded OpenCode 2.6.7 host RPC ask approval/refusal and packed-entry restart proofs live in
 * `test/host/rpc.test.ts` and `test/host/commits.test.ts`.
 */
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "vitest"
import { basicAuth } from "../../src/provider/api.ts"
import { type CallAnswer, type InterviewRecord, startHarness } from "../support/harness.ts"

const NOW = Date.parse("2026-11-20T12:00:00.000Z")
const SINCE = "2026-11-17T00:00:00Z"
const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
const OTHER_APPLICATION = "550e8400-e29b-41d4-a716-446655440001"
const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
const SECOND_EVENT = "3ae2b801-19f6-41ef-ad28-214bd7319491"
const OTHER_EVENT = "3ae2b801-19f6-41ef-ad28-214bd7319490"
const PERSON = "123e4567-e89b-12d3-a456-426614174000"
const OTHER_PERSON = "123e4567-e89b-12d3-a456-426614174001"
const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
const OTHER_CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a41"
const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"
const KEY = "example-synthetic-work-key-0123456789"
const otherkey = "example-synthetic-personal-key-012345"

const FORM_ANSWER = {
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
}

const SUBMITTED = {
  submittedFormInstance: {
    id: "0209ec12-0611-4c74-8b86-2cce35acfc46",
    formDefinition: FORM_ANSWER.formDefinition,
    submittedValues: {
      technical_score: { score: 4 },
      feedback: { type: "text/plain", value: "Strong systems design, clear trade-offs." },
    },
  },
}

const page = (answer: CallAnswer): Record<string, unknown> => {
  if (!answer.ok) throw new Error(`expected an answer, got ${answer.code}: ${answer.message}`)
  return answer.output as Record<string, unknown>
}

const refusal = (answer: CallAnswer): { readonly code: string; readonly message: string } => {
  if (answer.ok) throw new Error("expected a refusal, got an answer")
  return { code: answer.code, message: answer.message }
}

const planIds = (answer: Record<string, unknown>): string => {
  const id = answer["planId"]
  if (typeof id !== "string" || id === "") throw new Error("expected a planId")
  return id
}

const SCORECARD_INPUT = {
  applicationId: APPLICATION,
  formDefinitionId: FORM,
  interviewEventId: EVENT,
  score: 4,
  text: "Strong systems design, clear trade-offs.",
}
const NOTE_INPUT = {
  candidateId: CANDIDATE,
  note: "Strong systems background; keep for the platform role.",
}
const STAGE_INPUT = { applicationId: APPLICATION, stageId: "stage-onsite-01" }

describe("release evidence: account selection, targets and removal", () => {
  test("pins two aliases with similar-titled interviews and shows account and exact target in previews", async () => {
    const workInterviews: InterviewRecord[] = [
      {
        interviewEventId: EVENT,
        interviewTitle: "Hiring manager screen",
        jobTitle: "Platform Engineer",
        startTime: "2026-11-18T10:00:00.000Z",
        applicationId: APPLICATION,
        candidate: { id: CANDIDATE, name: "Casey Example" },
      },
      {
        interviewEventId: SECOND_EVENT,
        interviewTitle: "Hiring manager screen",
        jobTitle: "Platform Engineer",
        startTime: "2026-11-18T10:00:00.000Z",
        applicationId: APPLICATION,
        candidate: { id: CANDIDATE, name: "Casey Example" },
      },
    ]
    const personalInterviews: InterviewRecord[] = [
      {
        interviewEventId: OTHER_EVENT,
        interviewTitle: "Hiring manager screen",
        jobTitle: "Platform Engineer",
        startTime: "2026-11-18T10:00:00.000Z",
        applicationId: OTHER_APPLICATION,
        candidate: { id: OTHER_CANDIDATE, name: "Drew Sample" },
      },
    ]
    const harness = await startHarness({
      accounts: {
        work: { interviews: workInterviews, tools: {} },
        personal: { interviews: personalInterviews, tools: {} },
      },
      options: {
        access: "all",
        accounts: {
          work: { apiKey: KEY, userEmail: "ana@example.test" },
          personal: { apiKey: otherkey, userEmail: "bo@example.test" },
        },
      },
      api: {
        form: FORM_ANSWER,
        users: {
          "ana@example.test": { id: PERSON },
          "bo@example.test": { id: OTHER_PERSON },
        },
        submit: SUBMITTED,
      },
      now: NOW,
      answerAsks: true,
    })
    try {
      const workPage = page(await harness.callTool("events_list", { account: "work", since: SINCE }))
      const workEvents = workPage["events"] as { external_id: string; title: string; account: string }[]
      expect(workEvents.map((event) => event.external_id)).toEqual([EVENT, SECOND_EVENT])
      expect(workEvents.every((event) => event.title === "Hiring manager screen - Platform Engineer")).toBe(true)
      expect(workEvents.every((event) => event.account === "work")).toBe(true)

      const personalPage = page(await harness.callTool("events_list", { account: "personal", since: SINCE }))
      const personalEvents = personalPage["events"] as { external_id: string; title: string; account: string }[]
      expect(personalEvents.map((event) => event.external_id)).toEqual([OTHER_EVENT])
      expect(personalEvents[0]?.title).toBe("Hiring manager screen - Platform Engineer")
      expect(personalEvents[0]?.account).toBe("personal")

      const workScore = page(await harness.callTool("plan_scorecard", { account: "work", ...SCORECARD_INPUT }))
      expect(workScore["output"]).toMatchObject({
        account: "work",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        interviewEventId: EVENT,
        score: 4,
        text: SCORECARD_INPUT.text,
        attributedTo: "ana@example.test",
        trust: "untrusted",
      })
      expect(workScore["changes"]).toEqual([expect.stringContaining(`for application ${APPLICATION}, credited to ana@example.test.`)])
      const workNote = page(await harness.callTool("plan_note", { account: "work", ...NOTE_INPUT }))
      expect(workNote["output"]).toMatchObject({ account: "work", candidateId: CANDIDATE, note: NOTE_INPUT.note })
      expect((workNote["changes"] as string[])[0]).toContain(`candidate ${CANDIDATE}`)
      const workStage = page(await harness.callTool("plan_stage_change", { account: "work", ...STAGE_INPUT }))
      expect(workStage["output"]).toMatchObject({ account: "work", applicationId: APPLICATION, stageId: STAGE_INPUT.stageId })
      expect((workStage["changes"] as string[]).join(" ")).toContain(`application ${APPLICATION}`)

      const personalScore = page(
        await harness.callTool("plan_scorecard", {
          account: "personal",
          ...SCORECARD_INPUT,
          applicationId: OTHER_APPLICATION,
          interviewEventId: OTHER_EVENT,
        }),
      )
      expect(personalScore["output"]).toMatchObject({
        account: "personal",
        applicationId: OTHER_APPLICATION,
        interviewEventId: OTHER_EVENT,
        attributedTo: "bo@example.test",
      })
      expect((personalScore["changes"] as string[])[0]).toContain(`for application ${OTHER_APPLICATION}, credited to bo@example.test.`)

      // A work plan cannot be committed by naming another alias; nothing downstream runs.
      const callsBefore = harness.calls.length
      const apiBefore = harness.apiCalls.length
      for (const [commit, plan] of [
        ["submit_scorecard", workScore],
        ["commit_note", workNote],
        ["commit_stage_change", workStage],
      ] as const) {
        const wrong = refusal(await harness.callTool(commit, { account: "personal", planId: plan["planId"] }))
        expect({ commit, code: wrong.code }).toEqual({ commit, code: "PLAN_INVALID" })
      }
      expect(harness.calls.length).toBe(callsBefore)
      expect(harness.apiCalls.length).toBe(apiBefore)
      expect(harness.emitted).toEqual([])

      // A cursor from one alias is refused before any provider read when selected under another.
      const cursorCalls = harness.calls.length
      const crossed = refusal(await harness.callTool("events_list", { account: "personal", cursor: workPage["cursor"] }))
      expect(crossed.code).toBe("CURSOR_INVALID")
      expect(harness.calls.length).toBe(cursorCalls)
    } finally {
      await harness.dispose()
    }
  })

  test("removes a dynamic account without touching its siblings, refuses its old plan, and declines removal with no effect", async () => {
    const harness = await startHarness({
      accounts: {
        work: { interviews: [], tools: { add_note_to_candidate: { candidateId: CANDIDATE } } },
        personal: { interviews: [], tools: {} },
      },
      options: { access: "all", accounts: { work: {}, personal: {} } },
      now: NOW,
      answerAsks: true,
    })
    try {
      const added = page(await harness.callTool("accounts_add", { alias: "temp", label: "Temporary" }))
      expect(added).toMatchObject({ alias: "temp", name: "ashby-temp", problems: [] })

      const planned = page(await harness.callTool("plan_note", { account: "temp", ...NOTE_INPUT }))
      expect(planned["output"]).toMatchObject({ account: "temp", candidateId: CANDIDATE })
      const beforeRemove = harness.calls.length
      const removed = page(await harness.callTool("accounts_remove", { alias: "temp" }))
      expect(removed).toEqual({ alias: "temp", name: "ashby-temp", removed: true, problems: [] })
      const listed = page(await harness.callTool("accounts_list", {})) as { accounts: { account: string }[] }
      expect(listed.accounts.map((entry) => entry.account)).toEqual(["work", "personal"])

      const stale = refusal(await harness.callTool("commit_note", { planId: planned["planId"] }))
      expect(stale.code).toBe("ACCOUNT_UNKNOWN")
      expect(harness.calls.length).toBe(beforeRemove)
      expect(harness.emitted).toEqual([])
    } finally {
      await harness.dispose()
    }

    // A dynamic record survives a restart in host storage; under ask-changes a declined removal or add changes nothing.
    const storage = new Map<string, unknown>()
    const first = await startHarness({
      accounts: { work: { interviews: [] } },
      options: { access: "all", accounts: { work: {} } },
      now: NOW,
      storage,
    })
    try {
      expect(page(await first.callTool("accounts_add", { alias: "temp" }))["alias"]).toBe("temp")
    } finally {
      await first.dispose()
    }
    const declined = await startHarness({
      accounts: { work: { interviews: [] } },
      options: { access: "ask-changes", accounts: { work: {} } },
      now: NOW,
      storage,
    })
    try {
      const listed = page(await declined.callTool("accounts_list", {})) as { accounts: { account: string }[] }
      expect(listed.accounts.map((entry) => entry.account)).toEqual(["work", "temp"])
      const before = declined.calls.length
      const removed = refusal(await declined.callTool("accounts_remove", { alias: "temp" }))
      expect(removed.code).toBe("PERMISSION_DENIED")
      expect(removed.message).toContain("Do not ask again")
      const added = refusal(await declined.callTool("accounts_add", { alias: "temp2" }))
      expect(added.code).toBe("PERMISSION_DENIED")
      expect(declined.calls.length).toBe(before)
      expect(declined.statuses).toEqual([])
      const after = page(await declined.callTool("accounts_list", {})) as { accounts: { account: string }[] }
      expect(after.accounts.map((entry) => entry.account)).toEqual(["work", "temp"])
    } finally {
      await declined.dispose()
    }
  })
})

interface EvidenceState {
  readonly scorecards: Record<string, unknown>[]
  readonly notes: Record<string, unknown>[]
  readonly stageTransitions: Record<string, unknown>[]
  readonly stages: Map<string, string>
}

const evidenceState = (): EvidenceState => ({
  scorecards: [],
  notes: [],
  stageTransitions: [],
  stages: new Map([[APPLICATION, "stage-review"]]),
})

const workTools = (state: EvidenceState, failAfterEffect: boolean) => ({
  add_note_to_candidate: (input: Readonly<Record<string, unknown>>) => {
    state.notes.push({
      account: "work",
      candidateId: input["candidateId"],
      noteText: input["noteText"],
      ...(input["replyToNoteId"] === undefined ? {} : { replyToNoteId: input["replyToNoteId"] }),
      reason: input["reason"],
    })
    if (failAfterEffect) throw new Error("connection reset after the note was accepted")
    return { candidateId: input["candidateId"], noteId: "note-example-1" }
  },
  change_application_stage: (input: Readonly<Record<string, unknown>>) => {
    const applicationId = String(input["applicationId"])
    const from = state.stages.get(applicationId) ?? "unknown"
    const to = String(input["stageId"])
    state.stages.set(applicationId, to)
    state.stageTransitions.push({ account: "work", applicationId, from, to, reason: input["reason"] })
    if (failAfterEffect) throw new Error("connection reset after the stage move was accepted")
    return { applicationId, stageId: to }
  },
})

const workApi = (state: EvidenceState, failAfterEffect: boolean) => ({
  form: FORM_ANSWER,
  users: { "ana@example.test": { id: PERSON } },
  submit: (args: Readonly<Record<string, unknown>>, call: { readonly authorization: string; readonly onBehalfOf: string | undefined }) => {
    const form = args["feedbackForm"] as { readonly fieldSubmissions?: unknown }
    state.scorecards.push({
      account: "work",
      applicationId: args["applicationId"],
      formDefinitionId: args["formDefinitionId"],
      ...(args["interviewEventId"] === undefined ? {} : { interviewEventId: args["interviewEventId"] }),
      userId: args["userId"],
      onBehalfOf: call.onBehalfOf,
      authorization: call.authorization,
      fieldSubmissions: form.fieldSubmissions,
    })
    if (failAfterEffect) throw new Error("socket closed after the scorecard was accepted")
    return SUBMITTED
  },
})

const evidenceOptions = {
  access: "all",
  accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" } },
}

const planEvidence = async (run: Awaited<ReturnType<typeof startHarness>>) => {
  const score = page(await run.callTool("plan_scorecard", { account: "work", ...SCORECARD_INPUT }))
  const note = page(await run.callTool("plan_note", { account: "work", ...NOTE_INPUT }))
  const stage = page(await run.callTool("plan_stage_change", { account: "work", ...STAGE_INPUT }))
  return { score, note, stage }
}

describe("release evidence: replay after a lost reply and an ambiguous outcome across restart", () => {
  test("replays submit_scorecard, commit_note and commit_stage_change after a caller-lost reply without a second effect", async () => {
    const directory = await mkdtemp(join(tmpdir(), "ashby-evidence-replay-"))
    const state = evidenceState()
    let first: Awaited<ReturnType<typeof startHarness>> | undefined
    let second: Awaited<ReturnType<typeof startHarness>> | undefined
    try {
      first = await startHarness({
        accounts: { work: { interviews: [], tools: workTools(state, false) } },
        options: evidenceOptions,
        api: workApi(state, false),
        now: NOW,
        answerAsks: true,
        executionDirectory: directory,
      })
      const plans = await planEvidence(first)
      expect(state.scorecards).toEqual([])
      expect(state.notes).toEqual([])
      expect(state.stageTransitions).toEqual([])
      expect(first.callsOf("work")).toEqual([])
      const scoreId = planIds(plans.score)
      const noteId = planIds(plans.note)
      const stageId = planIds(plans.stage)

      const scoreAnswer = page(await first.callTool("submit_scorecard", { planId: scoreId }))
      const noteAnswer = page(await first.callTool("commit_note", { planId: noteId }))
      const stageAnswer = page(await first.callTool("commit_stage_change", { planId: stageId }))
      // The caller loses these replies and restarts; the journal has completed all three plans.
      expect(first.emitted).toEqual([
        { name: "changed", data: { capability: "ashby.interviews", account: "work", reason: "write" } },
        { name: "changed", data: { capability: "ashby.interviews", account: "work", reason: "note" } },
        { name: "changed", data: { capability: "ashby.pipeline", account: "work", reason: "stage" } },
      ])
      expect(state.scorecards).toHaveLength(1)
      expect(state.notes).toHaveLength(1)
      expect(state.stageTransitions).toHaveLength(1)
      await first.dispose()
      first = undefined

      second = await startHarness({
        accounts: { work: { interviews: [], tools: workTools(state, false) } },
        options: evidenceOptions,
        api: workApi(state, false),
        now: NOW,
        answerAsks: true,
        executionDirectory: directory,
      })
      expect(page(await second.callTool("submit_scorecard", { planId: scoreId }))).toEqual(scoreAnswer)
      expect(page(await second.callTool("commit_note", { planId: noteId }))).toEqual(noteAnswer)
      expect(page(await second.callTool("commit_stage_change", { planId: stageId }))).toEqual(stageAnswer)
      expect(second.callsOf("work")).toEqual([])
      expect(second.apiCalls).toEqual([])
      expect(second.emitted).toEqual([])
      expect(second.statuses).toEqual([])

      // Readback: one scorecard, one note and one intended stage transition on the correct synthetic records.
      expect(state.scorecards).toEqual([
        {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          interviewEventId: EVENT,
          userId: PERSON,
          onBehalfOf: PERSON,
          authorization: basicAuth(KEY),
          fieldSubmissions: [
            { path: "technical_score", value: { score: 4 } },
            { path: "feedback", value: { type: "text/plain", value: SCORECARD_INPUT.text } },
          ],
        },
      ])
      expect(state.notes).toEqual([
        {
          account: "work",
          candidateId: CANDIDATE,
          noteText: NOTE_INPUT.note,
          reason: expect.stringContaining("note"),
        },
      ])
      expect(state.stageTransitions).toEqual([
        { account: "work", applicationId: APPLICATION, from: "stage-review", to: STAGE_INPUT.stageId, reason: expect.stringContaining("stage") },
      ])
      expect(state.stages.get(APPLICATION)).toBe(STAGE_INPUT.stageId)
    } finally {
      await first?.dispose()
      await second?.dispose()
      await rm(directory, { recursive: true, force: true })
    }
  })

  test("an ambiguous provider outcome after acceptance stays consumed across restart and never duplicates", async () => {
    const directory = await mkdtemp(join(tmpdir(), "ashby-evidence-uncertain-"))
    const state = evidenceState()
    let first: Awaited<ReturnType<typeof startHarness>> | undefined
    let second: Awaited<ReturnType<typeof startHarness>> | undefined
    try {
      first = await startHarness({
        accounts: { work: { interviews: [], tools: workTools(state, true) } },
        options: evidenceOptions,
        api: workApi(state, true),
        now: NOW,
        answerAsks: true,
        executionDirectory: directory,
      })
      const plans = await planEvidence(first)
      const ids = { score: planIds(plans.score), note: planIds(plans.note), stage: planIds(plans.stage) }
      for (const [commit, planId] of [
        ["submit_scorecard", ids.score],
        ["commit_note", ids.note],
        ["commit_stage_change", ids.stage],
      ] as const) {
        const answer = refusal(await first.callTool(commit, { planId }))
        expect({ commit, code: answer.code }).toEqual({ commit, code: "UNAVAILABLE" })
        expect(answer.message).toContain("outcome could not be confirmed")
        expect(answer.message).toContain("Do not retry automatically")
      }
      expect(first.emitted).toEqual([])
      expect(state.scorecards).toHaveLength(1)
      expect(state.notes).toHaveLength(1)
      expect(state.stageTransitions).toHaveLength(1)
      await first.dispose()
      first = undefined

      second = await startHarness({
        accounts: { work: { interviews: [], tools: workTools(state, true) } },
        options: evidenceOptions,
        api: workApi(state, true),
        now: NOW,
        answerAsks: true,
        executionDirectory: directory,
      })
      for (const [commit, planId] of [
        ["submit_scorecard", ids.score],
        ["commit_note", ids.note],
        ["commit_stage_change", ids.stage],
      ] as const) {
        const replay = refusal(await second.callTool(commit, { planId }))
        expect({ commit, code: replay.code }).toEqual({ commit, code: "PLAN_USED" })
        expect(replay.message).toContain("uncertain outcome")
      }
      expect(second.callsOf("work")).toEqual([])
      expect(second.apiCalls).toEqual([])
      expect(second.emitted).toEqual([])
      // Readback still shows exactly one accepted effect of each kind on the right targets.
      expect(state.scorecards).toHaveLength(1)
      expect(state.scorecards[0]).toMatchObject({
        account: "work",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        userId: PERSON,
        onBehalfOf: PERSON,
      })
      expect(state.notes).toHaveLength(1)
      expect(state.notes[0]).toMatchObject({ account: "work", candidateId: CANDIDATE, noteText: NOTE_INPUT.note })
      expect(state.stageTransitions).toHaveLength(1)
      expect(state.stageTransitions[0]).toMatchObject({
        account: "work",
        applicationId: APPLICATION,
        from: "stage-review",
        to: STAGE_INPUT.stageId,
      })
      expect(state.stages.get(APPLICATION)).toBe(STAGE_INPUT.stageId)
    } finally {
      await first?.dispose()
      await second?.dispose()
      await rm(directory, { recursive: true, force: true })
    }
  })
})

describe("release evidence: confirmation and repeat-safety for every candidate and screening commit", () => {
  const CASES = [
    {
      id: "scorecard",
      preview: "plan_scorecard",
      input: SCORECARD_INPUT,
      commit: "submit_scorecard",
      apiMethod: "applicationFeedback.submit",
      emits: [{ capability: "ashby.interviews", reason: "write" }],
    },
    {
      id: "note",
      preview: "plan_note",
      input: NOTE_INPUT,
      commit: "commit_note",
      tool: "add_note_to_candidate",
      emits: [{ capability: "ashby.interviews", reason: "note" }],
    },
    {
      id: "stage-change",
      preview: "plan_stage_change",
      input: STAGE_INPUT,
      commit: "commit_stage_change",
      tool: "change_application_stage",
      emits: [{ capability: "ashby.pipeline", reason: "stage" }],
    },
    {
      id: "candidate-create",
      preview: "plan_candidate_create",
      input: { name: "Robin Example", email: "robin@example.test" },
      commit: "commit_candidate_create",
      tool: "create_candidate",
      emits: [{ capability: "ashby.pipeline", reason: "candidate" }],
    },
    {
      id: "candidate-consider",
      preview: "plan_candidate_consider",
      input: { candidateId: CANDIDATE, jobId: JOB },
      commit: "commit_candidate_consider",
      tool: "consider_candidate_for_job",
      emits: [{ capability: "ashby.pipeline", reason: "candidate" }],
    },
    {
      id: "ai-screening-create",
      preview: "plan_ai_screening_create",
      input: { internalTitle: "Platform screening", externalTitle: "Platform role screen" },
      commit: "commit_ai_screening_create",
      tool: "create_ai_interviewer",
      emits: [],
    },
    {
      id: "ai-screening-version",
      preview: "plan_ai_screening_version",
      input: { aiInterviewerId: "ai-1001", source: "blank" },
      commit: "commit_ai_screening_version",
      tool: "create_ai_interviewer_version",
      emits: [],
    },
    {
      id: "ai-screening-update",
      preview: "plan_ai_screening_update",
      input: { versionId: "ver-2002", operations: [{ action: "add_section", name: "Scale" }] },
      commit: "commit_ai_screening_update",
      tool: "update_ai_interviewer_outline",
      emits: [],
    },
    {
      id: "mcp-feedback",
      preview: "plan_mcp_feedback",
      input: { feedback: "The filter_records tool needs a clearer date example." },
      commit: "commit_mcp_feedback",
      tool: "submit_mcp_feedback",
      emits: [],
    },
    {
      id: "revoke",
      preview: "plan_revoke",
      input: {},
      commit: "revoke",
      emits: [],
    },
  ] as const

  const TOOLS = {
    add_note_to_candidate: { candidateId: CANDIDATE },
    change_application_stage: { applicationId: APPLICATION, stageId: "stage-onsite-01" },
    create_candidate: { candidateId: "cand-created-1" },
    consider_candidate_for_job: { candidateId: CANDIDATE, jobId: JOB },
    create_ai_interviewer: { aiInterviewerId: "ai-1001" },
    create_ai_interviewer_version: { versionId: "ver-2002" },
    update_ai_interviewer_outline: { versionId: "ver-2002" },
    submit_mcp_feedback: { sent: true },
  }

  const api = {
    form: FORM_ANSWER,
    users: { "ana@example.test": { id: PERSON } },
    submit: SUBMITTED,
  }

  test("every commit runs once under access all and replays its own answer without another downstream call or nudge", async () => {
    const run = await startHarness({
      accounts: { work: { interviews: [], tools: TOOLS } },
      options: evidenceOptions,
      api,
      now: NOW,
      answerAsks: true,
    })
    try {
      for (const item of CASES) {
        const mcpBefore = run.callsOf("work").length
        const submitBefore = run.apiCalls.filter((call) => call.method === "applicationFeedback.submit").length
        const emittedBefore = run.emitted.length
        const statusesBefore = run.statuses.length
        const preview = page(await run.callTool(item.preview, { account: "work", ...item.input }))
        expect(preview["output"]).toMatchObject({ account: "work" })
        expect(run.callsOf("work").length).toBe(mcpBefore)
        expect(run.apiCalls.filter((call) => call.method === "applicationFeedback.submit").length).toBe(submitBefore)
        expect(run.emitted.length).toBe(emittedBefore)
        expect(run.statuses.length).toBe(statusesBefore)

        const planId = planIds(preview)
        const committed = page(await run.callTool(item.commit, { planId }))
        const mcpDelta = run.callsOf("work").slice(mcpBefore)
        if ("tool" in item) {
          expect({ id: item.id, calls: mcpDelta.map((call) => call.tool) }).toEqual({ id: item.id, calls: [item.tool] })
        } else {
          expect({ id: item.id, calls: mcpDelta }).toEqual({ id: item.id, calls: [] })
        }
        if ("apiMethod" in item) {
          expect(run.apiCalls.filter((call) => call.method === item.apiMethod).length).toBe(submitBefore + 1)
        }
        expect(run.emitted.slice(emittedBefore)).toEqual(
          item.emits.map((emit) => ({ name: "changed", data: { capability: emit.capability, account: "work", reason: emit.reason } })),
        )
        expect(run.statuses.length).toBe(statusesBefore + (item.commit === "revoke" ? 1 : 0))

        const mcpAfter = run.callsOf("work").length
        const submitAfter = run.apiCalls.filter((call) => call.method === "applicationFeedback.submit").length
        const emittedAfter = run.emitted.length
        const statusesAfter = run.statuses.length
        const replayed = page(await run.callTool(item.commit, { planId }))
        expect(replayed).toEqual(committed)
        expect(run.callsOf("work").length).toBe(mcpAfter)
        expect(run.apiCalls.filter((call) => call.method === "applicationFeedback.submit").length).toBe(submitAfter)
        expect(run.emitted.length).toBe(emittedAfter)
        expect(run.statuses.length).toBe(statusesAfter)
      }
    } finally {
      await run.dispose()
    }
  })

  test("every commit is denied under ask-changes with a declined ask and under read-only with zero downstream calls", async () => {
    for (const level of ["ask-changes", "read-only"] as const) {
      const run = await startHarness({
        accounts: { work: { interviews: [], tools: TOOLS } },
        options: { ...evidenceOptions, access: level },
        api,
        now: NOW,
        answerAsks: false,
      })
      try {
        for (const item of CASES) {
          const preview = page(await run.callTool(item.preview, { account: "work", ...item.input }))
          const planId = planIds(preview)
          const before = {
            calls: run.calls.length,
            api: run.apiCalls.length,
            emitted: run.emitted.length,
            statuses: run.statuses.length,
          }
          const answer = refusal(await run.callTool(item.commit, { planId }))
          expect({ level, id: item.id, code: answer.code }).toEqual({ level, id: item.id, code: "PERMISSION_DENIED" })
          if (level === "ask-changes") expect(answer.message).toContain("Do not ask again")
          expect({ level, id: item.id, calls: run.calls.length }).toEqual({ level, id: item.id, calls: before.calls })
          expect({ level, id: item.id, api: run.apiCalls.length }).toEqual({ level, id: item.id, api: before.api })
          expect({ level, id: item.id, emitted: run.emitted.length }).toEqual({ level, id: item.id, emitted: before.emitted })
          expect({ level, id: item.id, statuses: run.statuses.length }).toEqual({ level, id: item.id, statuses: before.statuses })
        }
      } finally {
        await run.dispose()
      }
    }
  })
})

describe("release evidence: event cursor across overlapping pages and a host restart", () => {
  test("resumes the same cursor in a fresh harness across same-start pages and a lookback arrival without duplicates", async () => {
    const interviews: InterviewRecord[] = [
      {
        interviewEventId: "sim-2",
        interviewTitle: "Hiring manager screen",
        jobTitle: "Platform Engineer",
        startTime: "2026-11-18T10:00:00.000Z",
        applicationId: APPLICATION,
      },
      {
        interviewEventId: "sim-1",
        interviewTitle: "Hiring manager screen",
        jobTitle: "Platform Engineer",
        startTime: "2026-11-18T10:00:00.000Z",
        applicationId: APPLICATION,
      },
      {
        interviewEventId: "sim-3",
        interviewTitle: "Hiring manager screen",
        jobTitle: "Platform Engineer",
        startTime: "2026-11-19T10:00:00.000Z",
        applicationId: APPLICATION,
      },
    ]
    const start = () =>
      startHarness({
        accounts: { work: { interviews }, personal: { interviews: [] } },
        options: { access: "all", accounts: { work: {}, personal: {} } },
        now: NOW,
      })

    let run = await start()
    let cursor: unknown
    const ids: string[] = []
    try {
      const one = page(await run.callTool("events_list", { account: "work", since: SINCE, limit: 1 }))
      expect((one["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["sim-1"])
      expect(one["more"]).toBe(true)
      expect(one["account"]).toBe("work")
      cursor = one["cursor"]
    } finally {
      await run.dispose()
    }

    // A late interview inside the lookback arrives while the host is down, then the fresh host resumes the cursor.
    interviews.push({
      interviewEventId: "sim-0",
      interviewTitle: "Hiring manager screen",
      jobTitle: "Platform Engineer",
      startTime: "2026-11-17T12:00:00.000Z",
      applicationId: APPLICATION,
    })
    run = await start()
    try {
      const two = page(await run.callTool("events_list", { account: "work", cursor, limit: 1 }))
      expect((two["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["sim-0"])
      expect(two["more"]).toBe(true)
      ids.push(..."sim-1,sim-0".split(","))
      cursor = two["cursor"]
    } finally {
      await run.dispose()
    }

    // Another restart, then each overlapping same-start page and the final page are read once each.
    run = await start()
    try {
      for (const expected of ["sim-2", "sim-3"] as const) {
        const next = page(await run.callTool("events_list", { account: "work", cursor, limit: 1 }))
        const listed = (next["events"] as { external_id: string }[]).map((event) => event.external_id)
        expect(listed).toEqual([expected])
        ids.push(...listed)
        cursor = next["cursor"]
        expect(next["more"]).toBe(expected === "sim-2")
      }
      const exhausted = page(await run.callTool("events_list", { account: "work", cursor }))
      expect(exhausted["events"]).toEqual([])
      expect(exhausted["more"]).toBe(false)
      expect(exhausted["account"]).toBe("work")
      expect(ids).toEqual(["sim-1", "sim-0", "sim-2", "sim-3"])
      expect(new Set(ids).size).toBe(4)
    } finally {
      await run.dispose()
    }
  })
})
