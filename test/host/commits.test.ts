/**
 * The built packed entry on the real embedded OpenCode 2.6.7 host over an independent stateful Ashby fixture.
 *
 * Every remote commit is proved through the host RPC door: under `options.access: "ask-changes"`, a declined ask
 * answers PERMISSION_DENIED with no provider call or state change, and an approved ask runs once on its exact target
 * record. The same entry then replays all nine remote commit plans after a fresh host restart with no second effect,
 * and an ambiguous provider acceptance stays consumed across a restart with candidate and screening targets intact.
 */
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, test } from "vitest"
import {
  APPLICATION,
  type BackendRequestRecord,
  CANDIDATE,
  createBackend,
  disposePackedEntry,
  EVENT,
  type FixtureBackend,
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
  home = await mkdtemp(join(tmpdir(), "ashby-packed-home-"))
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

const stateOf = (backend: FixtureBackend): string =>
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

interface RemoteCase {
  readonly id: string
  readonly preview: string
  readonly input: Readonly<Record<string, unknown>>
  readonly commit: string
  readonly operation: string
  readonly target: (backend: FixtureBackend) => string
  readonly verify: (backend: FixtureBackend) => void
}

const single = (record: Record<string, Record<string, unknown>>): Record<string, unknown> => {
  const entries = Object.entries(record)
  expect(entries).toHaveLength(1)
  return entries[0]![1]
}

const RECONCILIATION_NEXT = "Do not retry automatically. Reconcile the outcome from the provider, then use an authorised status lookup before deciding."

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

const dispatchedRefusal = (commit: string, detail: string): string => {
  const dispatched = `${commit} was dispatched, but its outcome could not be confirmed`
  const what = `${dispatched}: ${detail}`.slice(0, 160).replace(/[.\s]+$/, "")
  return `UNAVAILABLE: ${what}. Next step: ${RECONCILIATION_NEXT}`
}

const SCORECARD_FIELDS = [
  { path: "technical_score", value: { score: 4 } },
  { path: "feedback", value: { type: "text/plain", value: "Strong systems design, clear trade-offs." } },
]

interface RemoteExpectation {
  readonly resources: readonly string[]
  readonly request: BackendRequestRecord
  readonly uncertainDetail: string
}

const mcpRequest = (operation: string, args: Readonly<Record<string, unknown>>): BackendRequestRecord => ({
  account: "work",
  operation,
  args,
})

const mcpUncertain = (operation: string): string => `Ashby's ${operation} failed: synthetic connection lost after ${operation} was accepted`

const REMOTE_EXPECTATIONS: Readonly<Record<string, RemoteExpectation>> = {
  submit_scorecard: {
    resources: ["work:user.search", "work:applicationFeedback.submit"],
    request: apiRequest(
      "applicationFeedback.submit",
      {
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        feedbackForm: { fieldSubmissions: SCORECARD_FIELDS },
        userId: PERSON,
        interviewEventId: EVENT,
      },
      PERSON,
    ),
    uncertainDetail: "Ashby's applicationFeedback.submit did not answer: synthetic connection lost after applicationFeedback.submit was accepted",
  },
  commit_note: {
    resources: ["work:add_note_to_candidate"],
    request: mcpRequest("add_note_to_candidate", {
      candidateId: CANDIDATE,
      noteText: "Strong systems background; keep for the platform role.",
      reason: "Add a note to a candidate profile for the signed-in user.",
    }),
    uncertainDetail: mcpUncertain("add_note_to_candidate"),
  },
  commit_stage_change: {
    resources: ["work:change_application_stage"],
    request: mcpRequest("change_application_stage", {
      applicationId: APPLICATION,
      stageId: "stage-onsite-01",
      reason: "Move an application to another stage because the signed-in user asked for it.",
    }),
    uncertainDetail: mcpUncertain("change_application_stage"),
  },
  commit_candidate_create: {
    resources: ["work:create_candidate"],
    request: mcpRequest("create_candidate", {
      name: "Robin Example",
      email: "robin@example.test",
      reason: "Create a candidate record from the details the signed-in user gave.",
    }),
    uncertainDetail: mcpUncertain("create_candidate"),
  },
  commit_candidate_consider: {
    resources: ["work:consider_candidate_for_job"],
    request: mcpRequest("consider_candidate_for_job", {
      candidateId: CANDIDATE,
      jobId: JOB,
      reason: "Add a candidate to a job's first stage because the signed-in user asked for it.",
    }),
    uncertainDetail: mcpUncertain("consider_candidate_for_job"),
  },
  commit_ai_screening_create: {
    resources: ["work:create_ai_interviewer"],
    request: mcpRequest("create_ai_interviewer", {
      internalTitle: "Platform screening",
      externalTitle: "Platform role screen",
      reason: "Create an AI screening interviewer because the signed-in user asked for it.",
    }),
    uncertainDetail: mcpUncertain("create_ai_interviewer"),
  },
  commit_ai_screening_version: {
    resources: ["work:create_ai_interviewer_version"],
    request: mcpRequest("create_ai_interviewer_version", {
      aiInterviewerId: "ai-1001",
      source: "blank",
      reason: "Create a draft AI screening interviewer version because the signed-in user asked for it.",
    }),
    uncertainDetail: mcpUncertain("create_ai_interviewer_version"),
  },
  commit_ai_screening_update: {
    resources: ["work:update_ai_interviewer_outline"],
    request: mcpRequest("update_ai_interviewer_outline", {
      versionId: "ver-2002",
      operations: [{ action: "add_section", name: "Scale" }],
      reason: "Edit a draft AI screening outline because the signed-in user asked for it.",
    }),
    uncertainDetail: mcpUncertain("update_ai_interviewer_outline"),
  },
  commit_mcp_feedback: {
    resources: ["work:submit_mcp_feedback"],
    request: mcpRequest("submit_mcp_feedback", {
      feedback: "The filter_records tool needs a clearer date example.",
      reason: "Report a limitation or problem to Ashby's MCP team because the signed-in user asked for it.",
    }),
    uncertainDetail: mcpUncertain("submit_mcp_feedback"),
  },
}

const expectationOf = (item: RemoteCase): RemoteExpectation => {
  const expectation = REMOTE_EXPECTATIONS[item.id]
  if (expectation === undefined) throw new Error(`no expectation for remote case ${item.id}`)
  return expectation
}

const traceAfter = (backend: FixtureBackend, start: number): string[] => backend.trace.slice(start)

const expectFreshAsk = (
  host: Awaited<ReturnType<typeof startPackedHost>>,
  start: number,
  action: string,
  resources: readonly string[],
  decision: "approve" | "deny",
): string => {
  const fresh = host.asked.slice(start)
  expect(fresh).toHaveLength(1)
  expect(fresh[0]).toMatchObject({ action, resources, decision })
  expect(typeof fresh[0]!.requestID).toBe("string")
  expect(fresh[0]!.requestID).not.toBe("")
  return fresh[0]!.requestID
}

const permissionTrace = (requestID: string, action: string, resources: readonly string[], decision: "approve" | "deny"): string[] => [
  `permission:request:${requestID}:${action}:${resources.join(",")}`,
  `permission:prereply:${requestID}:${decision}`,
  `permission:decision:${requestID}:${decision}`,
]

const REMOTE: readonly RemoteCase[] = [
  {
    id: "submit_scorecard",
    preview: "plan_scorecard",
    input: {
      applicationId: APPLICATION,
      formDefinitionId: FORM,
      interviewEventId: EVENT,
      score: 4,
      text: "Strong systems design, clear trade-offs.",
    },
    commit: "submit_scorecard",
    operation: "applicationFeedback.submit",
    target: () => `application:${APPLICATION}`,
    verify: (backend) => {
      const recorded = single(backend.scorecards)
      expect(recorded).toMatchObject({
        account: "work",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        interviewEventId: EVENT,
        userId: PERSON,
        onBehalfOf: PERSON,
      })
      expect(recorded["fieldSubmissions"]).toEqual([
        { path: "technical_score", value: { score: 4 } },
        { path: "feedback", value: { type: "text/plain", value: "Strong systems design, clear trade-offs." } },
      ])
    },
  },
  {
    id: "commit_note",
    preview: "plan_note",
    input: { candidateId: CANDIDATE, note: "Strong systems background; keep for the platform role." },
    commit: "commit_note",
    operation: "add_note_to_candidate",
    target: () => `candidate:${CANDIDATE}`,
    verify: (backend) => {
      const recorded = single(backend.notes)
      expect(recorded).toMatchObject({
        account: "work",
        candidateId: CANDIDATE,
        noteText: "Strong systems background; keep for the platform role.",
      })
    },
  },
  {
    id: "commit_stage_change",
    preview: "plan_stage_change",
    input: { applicationId: APPLICATION, stageId: "stage-onsite-01" },
    commit: "commit_stage_change",
    operation: "change_application_stage",
    target: () => `application:${APPLICATION}`,
    verify: (backend) => {
      expect(Object.keys(backend.stages)).toEqual([APPLICATION])
      expect(backend.stages[APPLICATION]).toMatchObject({
        account: "work",
        previousStageId: "stage-review",
        stageId: "stage-onsite-01",
      })
    },
  },
  {
    id: "commit_candidate_create",
    preview: "plan_candidate_create",
    input: { name: "Robin Example", email: "robin@example.test" },
    commit: "commit_candidate_create",
    operation: "create_candidate",
    target: (backend) => `candidate:${Object.keys(backend.candidates)[0]}`,
    verify: (backend) => {
      const recorded = single(backend.candidates)
      expect(recorded).toMatchObject({ account: "work", name: "Robin Example", email: "robin@example.test" })
    },
  },
  {
    id: "commit_candidate_consider",
    preview: "plan_candidate_consider",
    input: { candidateId: CANDIDATE, jobId: JOB },
    commit: "commit_candidate_consider",
    operation: "consider_candidate_for_job",
    target: () => `application:${CANDIDATE}:${JOB}`,
    verify: (backend) => {
      const recorded = single(backend.applications)
      expect(recorded).toMatchObject({ account: "work", candidateId: CANDIDATE, jobId: JOB, stageId: "stage-first" })
    },
  },
  {
    id: "commit_ai_screening_create",
    preview: "plan_ai_screening_create",
    input: { internalTitle: "Platform screening", externalTitle: "Platform role screen" },
    commit: "commit_ai_screening_create",
    operation: "create_ai_interviewer",
    target: (backend) => `aiInterviewer:${Object.keys(backend.aiInterviewers).find((id) => id !== "ai-1001")}`,
    verify: (backend) => {
      expect(Object.keys(backend.aiInterviewers)).toHaveLength(2)
      expect(backend.aiInterviewers["ai-1001"]).toMatchObject({ internalTitle: "Existing platform screen" })
      const created = Object.entries(backend.aiInterviewers).find(([id]) => id !== "ai-1001")?.[1]
      expect(created).toMatchObject({
        account: "work",
        internalTitle: "Platform screening",
        externalTitle: "Platform role screen",
      })
    },
  },
  {
    id: "commit_ai_screening_version",
    preview: "plan_ai_screening_version",
    input: { aiInterviewerId: "ai-1001", source: "blank" },
    commit: "commit_ai_screening_version",
    operation: "create_ai_interviewer_version",
    target: (backend) => `aiVersion:${Object.keys(backend.aiVersions).find((id) => id !== "ver-2002")}`,
    verify: (backend) => {
      expect(Object.keys(backend.aiVersions)).toHaveLength(2)
      expect(backend.aiVersions["ver-2002"]).toMatchObject({ aiInterviewerId: "ai-1001", label: "Existing draft" })
      const created = Object.entries(backend.aiVersions).find(([id]) => id !== "ver-2002")?.[1]
      expect(created).toMatchObject({ account: "work", aiInterviewerId: "ai-1001", source: "blank" })
      const newId = Object.keys(backend.aiVersions).find((id) => id !== "ver-2002")
      expect(newId === undefined ? undefined : backend.aiOutlines[newId]).toEqual([])
    },
  },
  {
    id: "commit_ai_screening_update",
    preview: "plan_ai_screening_update",
    input: { versionId: "ver-2002", operations: [{ action: "add_section", name: "Scale" }] },
    commit: "commit_ai_screening_update",
    operation: "update_ai_interviewer_outline",
    target: () => "aiVersion:ver-2002",
    verify: (backend) => {
      const outline = backend.aiOutlines["ver-2002"]
      expect(outline).toHaveLength(2)
      expect(outline?.[0]).toMatchObject({ id: "section-existing", name: "Existing" })
      expect(outline?.[0]?.topics).toEqual([{ id: "topic-existing", name: "Existing question", question: "Tell me about a system you ran." }])
      expect(outline?.[1]).toMatchObject({ id: "section-1", name: "Scale", topics: [] })
    },
  },
  {
    id: "commit_mcp_feedback",
    preview: "plan_mcp_feedback",
    input: { feedback: "The filter_records tool needs a clearer date example." },
    commit: "commit_mcp_feedback",
    operation: "submit_mcp_feedback",
    target: (backend) => `feedback:${Object.keys(backend.mcpFeedback)[0]}`,
    verify: (backend) => {
      const recorded = single(backend.mcpFeedback)
      expect(recorded).toMatchObject({
        account: "work",
        feedback: "The filter_records tool needs a clearer date example.",
      })
    },
  },
]

const planIdOf = (answer: { readonly ok: boolean; readonly output?: unknown }): string => {
  expect(answer.ok).toBe(true)
  const value = answer.output as { readonly planId?: unknown } | undefined
  expect(typeof value?.planId).toBe("string")
  return String(value?.planId)
}

describe.each(["0.0.12", "0.0.13"] as const)("nine remote commits on the packed %s embedded OpenCode 2.6.7 host", (release: PackedRelease) => {
  test("requests an ask for every commit, refuses decline with no provider work, applies approval once, and rejects missing AI targets", async () => {
    const project = await mkdtemp(join(tmpdir(), "ashby-packed-rpc-project-"))
    const data = await useDataHome()
    const backend = createBackend()
    const restoreFetch = installFakeFetch(backend, KEY)
    const pluginOptions = { access: "ask-changes", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" } } }
    const host = await startPackedHost(project, backend, pluginOptions, release)
    try {
      for (const item of REMOTE) {
        const expectation = expectationOf(item)
        const beforePlan = { effects: backend.effects.length, state: stateOf(backend) }
        const plan = await host.call(item.preview, { account: "work", ...item.input }, "deny")
        const planId = planIdOf(plan)
        expect(backend.effects.length).toBe(beforePlan.effects)
        expect(stateOf(backend)).toBe(beforePlan.state)

        const refusalStart = {
          asked: host.asked.length,
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
          state: stateOf(backend),
        }
        const refused = await host.call(item.commit, { planId }, "deny")
        expect({ id: item.id, ok: refused.ok, code: refused.code, output: refused.output }).toEqual({
          id: item.id,
          ok: false,
          code: "PERMISSION_DENIED",
          output: undefined,
        })
        const denyID = expectFreshAsk(host, refusalStart.asked, `ashby.${item.commit}`, expectation.resources, "deny")
        expect(traceAfter(backend, refusalStart.trace)).toEqual(permissionTrace(denyID, `ashby.${item.commit}`, expectation.resources, "deny"))
        expect(backend.effects.length).toBe(refusalStart.effects)
        expect(backend.requests.length).toBe(refusalStart.requests)
        expect(backend.calls.length).toBe(refusalStart.calls)
        expect(stateOf(backend)).toBe(refusalStart.state)

        const approvedPlan = await host.call(item.preview, { account: "work", ...item.input }, "deny")
        const approvedPlanId = planIdOf(approvedPlan)
        const approvalStart = {
          asked: host.asked.length,
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
        }
        const approved = await host.call(item.commit, { planId: approvedPlanId }, "approve")
        expect({ id: item.id, ok: approved.ok, message: approved.message }).toEqual({ id: item.id, ok: true, message: undefined })
        const approveID = expectFreshAsk(host, approvalStart.asked, `ashby.${item.commit}`, expectation.resources, "approve")
        expect(approveID).not.toBe(denyID)
        const approvalEffects = backend.effects.slice(approvalStart.effects)
        expect(approvalEffects).toEqual([{ operation: item.operation, account: "work", target: item.target(backend) }])
        expect(backend.requests.slice(approvalStart.requests)).toEqual([expectation.request])
        expect(backend.calls.slice(approvalStart.calls)).toEqual([expectation.request])
        expect(traceAfter(backend, approvalStart.trace)).toEqual([
          ...permissionTrace(approveID, `ashby.${item.commit}`, expectation.resources, "approve"),
          `provider:${item.operation}:work`,
          `effect:${item.operation}:work:${approvalEffects[0]!.target}`,
        ])
        item.verify(backend)
      }
      expect(backend.effects).toHaveLength(REMOTE.length)

      const missingInterviewerPlan = await host.call("plan_ai_screening_version", { account: "work", aiInterviewerId: "ai-missing", source: "blank" }, "deny")
      const missingInterviewerStart = {
        asked: host.asked.length,
        trace: backend.trace.length,
        effects: backend.effects.length,
        requests: backend.requests.length,
        calls: backend.calls.length,
        state: stateOf(backend),
      }
      const missingInterviewer = await host.call("commit_ai_screening_version", { planId: planIdOf(missingInterviewerPlan) }, "approve")
      const missingInterviewerID = expectFreshAsk(
        host,
        missingInterviewerStart.asked,
        "ashby.commit_ai_screening_version",
        ["work:create_ai_interviewer_version"],
        "approve",
      )
      const missingInterviewerRequest = mcpRequest("create_ai_interviewer_version", {
        aiInterviewerId: "ai-missing",
        source: "blank",
        reason: "Create a draft AI screening interviewer version because the signed-in user asked for it.",
      })
      expect(missingInterviewer).toEqual({
        ok: false,
        code: "UNAVAILABLE",
        message: dispatchedRefusal("commit_ai_screening_version", "Ashby's create_ai_interviewer_version failed: missing AI interviewer target ai-missing"),
      })
      expect(backend.requests.slice(missingInterviewerStart.requests)).toEqual([missingInterviewerRequest])
      expect(backend.calls.slice(missingInterviewerStart.calls)).toEqual([missingInterviewerRequest])
      expect(traceAfter(backend, missingInterviewerStart.trace)).toEqual([
        ...permissionTrace(missingInterviewerID, "ashby.commit_ai_screening_version", ["work:create_ai_interviewer_version"], "approve"),
        "provider:create_ai_interviewer_version:work",
      ])
      expect(backend.effects.length).toBe(missingInterviewerStart.effects)
      expect(stateOf(backend)).toBe(missingInterviewerStart.state)

      const missingVersionPlan = await host.call(
        "plan_ai_screening_update",
        { account: "work", versionId: "ver-missing", operations: [{ action: "add_section", name: "Scale" }] },
        "deny",
      )
      const missingVersionStart = {
        asked: host.asked.length,
        trace: backend.trace.length,
        effects: backend.effects.length,
        requests: backend.requests.length,
        calls: backend.calls.length,
        state: stateOf(backend),
      }
      const missingVersion = await host.call("commit_ai_screening_update", { planId: planIdOf(missingVersionPlan) }, "approve")
      const missingVersionID = expectFreshAsk(
        host,
        missingVersionStart.asked,
        "ashby.commit_ai_screening_update",
        ["work:update_ai_interviewer_outline"],
        "approve",
      )
      const missingVersionRequest = mcpRequest("update_ai_interviewer_outline", {
        versionId: "ver-missing",
        operations: [{ action: "add_section", name: "Scale" }],
        reason: "Edit a draft AI screening outline because the signed-in user asked for it.",
      })
      expect(missingVersion).toEqual({
        ok: false,
        code: "UNAVAILABLE",
        message: dispatchedRefusal("commit_ai_screening_update", "Ashby's update_ai_interviewer_outline failed: missing AI version target ver-missing"),
      })
      expect(backend.requests.slice(missingVersionStart.requests)).toEqual([missingVersionRequest])
      expect(backend.calls.slice(missingVersionStart.calls)).toEqual([missingVersionRequest])
      expect(traceAfter(backend, missingVersionStart.trace)).toEqual([
        ...permissionTrace(missingVersionID, "ashby.commit_ai_screening_update", ["work:update_ai_interviewer_outline"], "approve"),
        "provider:update_ai_interviewer_outline:work",
      ])
      expect(backend.effects.length).toBe(missingVersionStart.effects)
      expect(stateOf(backend)).toBe(missingVersionStart.state)
    } finally {
      await host.close()
      restoreFetch()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 120_000)

  test("replays every approved remote plan across a fresh host restart with no second effect and resumes the event cursor", async () => {
    const project = await mkdtemp(join(tmpdir(), "ashby-packed-restart-project-"))
    const data = await useDataHome()
    const backend = createBackend()
    const restoreFetch = installFakeFetch(backend, KEY)
    const pluginOptions = { access: "all", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" } } }
    const planIds = new Map<string, string>()
    const answers = new Map<string, unknown>()
    let firstHost: Awaited<ReturnType<typeof startPackedHost>> | undefined
    let secondHost: Awaited<ReturnType<typeof startPackedHost>> | undefined
    try {
      firstHost = await startPackedHost(project, backend, pluginOptions, release)
      for (const item of REMOTE) {
        const plan = await firstHost.call(item.preview, { account: "work", ...item.input }, "approve")
        planIds.set(item.id, planIdOf(plan))
      }
      expect(backend.effects).toEqual([])
      for (const item of REMOTE) {
        const expectation = expectationOf(item)
        const commitStart = {
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
        }
        const answer = await firstHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect({ id: item.id, ok: answer.ok, message: answer.message }).toEqual({ id: item.id, ok: true, message: undefined })
        answers.set(item.id, answer.output)
        const commitEffects = backend.effects.slice(commitStart.effects)
        expect(commitEffects).toEqual([{ operation: item.operation, account: "work", target: item.target(backend) }])
        expect(backend.requests.slice(commitStart.requests)).toEqual([expectation.request])
        expect(backend.calls.slice(commitStart.calls)).toEqual([expectation.request])
        expect(traceAfter(backend, commitStart.trace)).toEqual([`provider:${item.operation}:work`, `effect:${item.operation}:work:${commitEffects[0]!.target}`])
        item.verify(backend)
      }
      expect(backend.effects).toHaveLength(REMOTE.length)
      const events = await firstHost.call("events_list", { account: "work", since: new Date(Date.now() - 86_400_000).toISOString(), limit: 1 }, "approve")
      expect(events.ok).toBe(true)
      const page = events.output as { readonly events: { readonly external_id: string }[]; readonly cursor: string; readonly more: boolean }
      expect(page.events.map((event) => event.external_id)).toEqual(["iv-packed-2"])
      expect(page.more).toBe(true)
      const cursor = page.cursor
      await firstHost.close()
      firstHost = undefined

      secondHost = await startPackedHost(project, backend, pluginOptions, release)
      const resumed = await secondHost.call("events_list", { account: "work", cursor, limit: 1 }, "approve")
      expect(resumed.ok).toBe(true)
      const resumedPage = resumed.output as { readonly events: { readonly external_id: string }[]; readonly more: boolean }
      expect(resumedPage.events.map((event) => event.external_id)).toEqual(["iv-packed-1"])
      expect(resumedPage.more).toBe(false)

      const beforeReplay = {
        asked: secondHost.asked.length,
        trace: backend.trace.length,
        effects: backend.effects.length,
        requests: backend.requests.length,
        calls: backend.calls.length,
        state: stateOf(backend),
      }
      for (const item of REMOTE) {
        const replay = await secondHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect({ id: item.id, ok: replay.ok, message: replay.message }).toEqual({ id: item.id, ok: true, message: undefined })
        expect(replay.output).toEqual(answers.get(item.id))
        item.verify(backend)
      }
      expect(secondHost.asked.length).toBe(beforeReplay.asked)
      expect(backend.effects.length).toBe(beforeReplay.effects)
      expect(backend.requests.length).toBe(beforeReplay.requests)
      expect(backend.calls.length).toBe(beforeReplay.calls)
      expect(backend.trace.length).toBe(beforeReplay.trace)
      expect(traceAfter(backend, beforeReplay.trace)).toEqual([])
      expect(stateOf(backend)).toBe(beforeReplay.state)
    } finally {
      await firstHost?.close()
      await secondHost?.close()
      restoreFetch()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 120_000)

  test("keeps an ambiguous acceptance consumed across a packed-entry restart for every remote commit", async () => {
    const project = await mkdtemp(join(tmpdir(), "ashby-packed-uncertain-project-"))
    const data = await useDataHome()
    const backend = createBackend()
    for (const item of REMOTE) backend.failAfterEffect.add(item.operation)
    const restoreFetch = installFakeFetch(backend, KEY)
    const pluginOptions = { access: "all", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" } } }
    const planIds = new Map<string, string>()
    let firstHost: Awaited<ReturnType<typeof startPackedHost>> | undefined
    let secondHost: Awaited<ReturnType<typeof startPackedHost>> | undefined
    try {
      firstHost = await startPackedHost(project, backend, pluginOptions, release)
      for (const item of REMOTE) {
        const plan = await firstHost.call(item.preview, { account: "work", ...item.input }, "approve")
        planIds.set(item.id, planIdOf(plan))
      }
      expect(backend.effects).toEqual([])
      for (const item of REMOTE) {
        const expectation = expectationOf(item)
        const before = {
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          calls: backend.calls.length,
        }
        const ambiguous = await firstHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect(ambiguous).toEqual({
          ok: false,
          code: "UNAVAILABLE",
          message: dispatchedRefusal(item.commit, expectation.uncertainDetail),
        })
        const ambiguousEffects = backend.effects.slice(before.effects)
        expect(ambiguousEffects).toEqual([{ operation: item.operation, account: "work", target: item.target(backend) }])
        expect(backend.requests.slice(before.requests)).toEqual([expectation.request])
        expect(backend.calls.slice(before.calls)).toEqual([expectation.request])
        expect(traceAfter(backend, before.trace)).toEqual([`provider:${item.operation}:work`, `effect:${item.operation}:work:${ambiguousEffects[0]!.target}`])
        item.verify(backend)
      }
      expect(backend.effects).toHaveLength(REMOTE.length)
      await firstHost.close()
      firstHost = undefined

      backend.failAfterEffect.clear()
      secondHost = await startPackedHost(project, backend, pluginOptions, release)
      const beforeReplay = {
        asked: secondHost.asked.length,
        trace: backend.trace.length,
        effects: backend.effects.length,
        requests: backend.requests.length,
        calls: backend.calls.length,
        state: stateOf(backend),
      }
      for (const item of REMOTE) {
        const replay = await secondHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect(replay).toEqual({
          ok: false,
          code: "PLAN_USED",
          message: `PLAN_USED: the plan '${planIds.get(item.id)!}' has an uncertain outcome; do not retry or replace it automatically. Next step: ${RECONCILIATION_NEXT}`,
        })
        item.verify(backend)
      }
      expect(secondHost.asked.length).toBe(beforeReplay.asked)
      expect(backend.effects.length).toBe(beforeReplay.effects)
      expect(backend.requests.length).toBe(beforeReplay.requests)
      expect(backend.calls.length).toBe(beforeReplay.calls)
      expect(backend.trace.length).toBe(beforeReplay.trace)
      expect(traceAfter(backend, beforeReplay.trace)).toEqual([])
      expect(stateOf(backend)).toBe(beforeReplay.state)
    } finally {
      await firstHost?.close()
      await secondHost?.close()
      restoreFetch()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 120_000)
})
