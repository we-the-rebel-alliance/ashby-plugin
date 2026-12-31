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
        const beforePlan = { effects: backend.effects.length, state: stateOf(backend) }
        const plan = await host.call(item.preview, { account: "work", ...item.input }, "deny")
        const planId = planIdOf(plan)
        expect(backend.effects.length).toBe(beforePlan.effects)
        expect(stateOf(backend)).toBe(beforePlan.state)
        const beforeRefusal = {
          effects: backend.effects.length,
          calls: backend.calls.length,
          state: stateOf(backend),
        }
        const refused = await host.call(item.commit, { planId }, "deny")
        expect({ id: item.id, ok: refused.ok, code: refused.code }).toEqual({ id: item.id, ok: false, code: "PERMISSION_DENIED" })
        expect(host.asked.some((ask) => ask.action === `ashby.${item.commit}` && ask.decision === "deny")).toBe(true)
        expect(backend.effects.length).toBe(beforeRefusal.effects)
        expect(backend.calls.length).toBe(beforeRefusal.calls)
        expect(stateOf(backend)).toBe(beforeRefusal.state)

        const approvedPlan = await host.call(item.preview, { account: "work", ...item.input }, "deny")
        const approvedPlanId = planIdOf(approvedPlan)
        const beforeApproval = {
          effects: backend.effects.length,
          calls: backend.calls.length,
        }
        const approved = await host.call(item.commit, { planId: approvedPlanId }, "approve")
        expect({ id: item.id, ok: approved.ok, message: approved.message }).toEqual({ id: item.id, ok: true, message: undefined })
        expect(host.asked.some((ask) => ask.action === `ashby.${item.commit}` && ask.decision === "approve")).toBe(true)
        expect(backend.effects.slice(beforeApproval.effects)).toEqual([{ operation: item.operation, account: "work", target: item.target(backend) }])
        expect(backend.calls.slice(beforeApproval.calls).map((call) => call.operation)).toEqual([item.operation])
        item.verify(backend)
      }
      expect(backend.effects).toHaveLength(REMOTE.length)

      const beforeMissing = { effects: backend.effects.length, state: stateOf(backend) }
      const missingInterviewerPlan = await host.call("plan_ai_screening_version", { account: "work", aiInterviewerId: "ai-missing", source: "blank" }, "deny")
      const missingInterviewer = await host.call("commit_ai_screening_version", { planId: planIdOf(missingInterviewerPlan) }, "approve")
      expect({ ok: missingInterviewer.ok, code: missingInterviewer.code }).toEqual({ ok: false, code: "UNAVAILABLE" })
      expect(backend.effects.length).toBe(beforeMissing.effects)
      expect(stateOf(backend)).toBe(beforeMissing.state)

      const missingVersionPlan = await host.call(
        "plan_ai_screening_update",
        { account: "work", versionId: "ver-missing", operations: [{ action: "add_section", name: "Scale" }] },
        "deny",
      )
      const missingVersion = await host.call("commit_ai_screening_update", { planId: planIdOf(missingVersionPlan) }, "approve")
      expect({ ok: missingVersion.ok, code: missingVersion.code }).toEqual({ ok: false, code: "UNAVAILABLE" })
      expect(backend.effects.length).toBe(beforeMissing.effects)
      expect(stateOf(backend)).toBe(beforeMissing.state)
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
        const answer = await firstHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect({ id: item.id, ok: answer.ok, message: answer.message }).toEqual({ id: item.id, ok: true, message: undefined })
        answers.set(item.id, answer.output)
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
        effects: backend.effects.length,
        calls: backend.calls.length,
        state: stateOf(backend),
      }
      for (const item of REMOTE) {
        const replay = await secondHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect({ id: item.id, ok: replay.ok, message: replay.message }).toEqual({ id: item.id, ok: true, message: undefined })
        expect(replay.output).toEqual(answers.get(item.id))
        item.verify(backend)
      }
      expect(backend.effects).toHaveLength(beforeReplay.effects)
      expect(backend.calls.length).toBe(beforeReplay.calls)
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
        const before = { effects: backend.effects.length, calls: backend.calls.length }
        const ambiguous = await firstHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect({ id: item.id, ok: ambiguous.ok, code: ambiguous.code }).toEqual({ id: item.id, ok: false, code: "UNAVAILABLE" })
        expect(ambiguous.message).toContain("outcome could not be confirmed")
        expect(backend.effects.slice(before.effects)).toEqual([{ operation: item.operation, account: "work", target: item.target(backend) }])
        expect(backend.calls.slice(before.calls).map((call) => call.operation)).toEqual([item.operation])
        item.verify(backend)
      }
      expect(backend.effects).toHaveLength(REMOTE.length)
      await firstHost.close()
      firstHost = undefined

      backend.failAfterEffect.clear()
      secondHost = await startPackedHost(project, backend, pluginOptions, release)
      const beforeReplay = {
        effects: backend.effects.length,
        calls: backend.calls.length,
        state: stateOf(backend),
      }
      for (const item of REMOTE) {
        const replay = await secondHost.call(item.commit, { planId: planIds.get(item.id)! }, "approve")
        expect({ id: item.id, ok: replay.ok, code: replay.code }).toEqual({ id: item.id, ok: false, code: "PLAN_USED" })
        item.verify(backend)
      }
      expect(backend.effects).toHaveLength(beforeReplay.effects)
      expect(backend.calls.length).toBe(beforeReplay.calls)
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
