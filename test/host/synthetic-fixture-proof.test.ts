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
import { afterAll, beforeAll, describe, expect, test } from "vitest"
import {
  APPLICATION,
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

const planIdOf = (answer: { readonly ok: boolean; readonly output?: unknown }): string => {
  expect(answer.ok).toBe(true)
  const value = answer.output as { readonly planId?: unknown } | undefined
  expect(typeof value?.planId).toBe("string")
  return String(value?.planId)
}

interface ActionCase {
  readonly id: string
  readonly preview: string
  readonly input: Readonly<Record<string, unknown>>
  readonly commit: string
  readonly resources: readonly string[]
  readonly operation: string | null
  readonly verify: (backend: ReturnType<typeof createBackend>) => void
}

const single = (record: Record<string, Record<string, unknown>>): Record<string, unknown> => {
  const entries = Object.entries(record)
  expect(entries).toHaveLength(1)
  return entries[0]![1]
}

const ACTIONS: readonly ActionCase[] = [
  {
    id: "scorecard",
    preview: "plan_scorecard",
    input: {
      applicationId: APPLICATION,
      formDefinitionId: FORM,
      interviewEventId: "3ae2b801-19f6-41ef-ad28-214bd731948f",
      score: 4,
      text: "Strong systems design, clear trade-offs.",
    },
    commit: "submit_scorecard",
    resources: ["work:user.search", "work:applicationFeedback.submit"],
    operation: "applicationFeedback.submit",
    verify: (backend) => {
      const recorded = single(backend.scorecards)
      expect(recorded).toMatchObject({
        account: "work",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        userId: PERSON,
        onBehalfOf: PERSON,
      })
    },
  },
  {
    id: "note",
    preview: "plan_note",
    input: { candidateId: CANDIDATE, note: "Strong systems background; keep for the platform role." },
    commit: "commit_note",
    resources: ["work:add_note_to_candidate"],
    operation: "add_note_to_candidate",
    verify: (backend) => {
      expect(single(backend.notes)).toMatchObject({
        account: "work",
        candidateId: CANDIDATE,
        noteText: "Strong systems background; keep for the platform role.",
      })
    },
  },
  {
    id: "stage-change",
    preview: "plan_stage_change",
    input: { applicationId: APPLICATION, stageId: "stage-onsite-01" },
    commit: "commit_stage_change",
    resources: ["work:change_application_stage"],
    operation: "change_application_stage",
    verify: (backend) => {
      expect(backend.stages[APPLICATION]).toMatchObject({ account: "work", previousStageId: "stage-review", stageId: "stage-onsite-01" })
    },
  },
  {
    id: "candidate-create",
    preview: "plan_candidate_create",
    input: { name: "Robin Example", email: "robin@example.test" },
    commit: "commit_candidate_create",
    resources: ["work:create_candidate"],
    operation: "create_candidate",
    verify: (backend) => {
      expect(single(backend.candidates)).toMatchObject({ account: "work", name: "Robin Example", email: "robin@example.test" })
    },
  },
  {
    id: "candidate-consider",
    preview: "plan_candidate_consider",
    input: { candidateId: CANDIDATE, jobId: JOB },
    commit: "commit_candidate_consider",
    resources: ["work:consider_candidate_for_job"],
    operation: "consider_candidate_for_job",
    verify: (backend) => {
      expect(single(backend.applications)).toMatchObject({ account: "work", candidateId: CANDIDATE, jobId: JOB, stageId: "stage-first" })
    },
  },
  {
    id: "ai-screening-create",
    preview: "plan_ai_screening_create",
    input: { internalTitle: "Platform screening", externalTitle: "Platform role screen" },
    commit: "commit_ai_screening_create",
    resources: ["work:create_ai_interviewer"],
    operation: "create_ai_interviewer",
    verify: (backend) => {
      expect(Object.keys(backend.aiInterviewers)).toHaveLength(2)
      const created = Object.entries(backend.aiInterviewers).find(([id]) => id !== "ai-1001")?.[1]
      expect(created).toMatchObject({ account: "work", internalTitle: "Platform screening" })
    },
  },
  {
    id: "ai-screening-version",
    preview: "plan_ai_screening_version",
    input: { aiInterviewerId: "ai-1001", source: "blank" },
    commit: "commit_ai_screening_version",
    resources: ["work:create_ai_interviewer_version"],
    operation: "create_ai_interviewer_version",
    verify: (backend) => {
      expect(Object.keys(backend.aiVersions)).toHaveLength(2)
      const newId = Object.keys(backend.aiVersions).find((id) => id !== "ver-2002")
      expect(newId === undefined ? undefined : backend.aiOutlines[newId]).toEqual([])
    },
  },
  {
    id: "ai-screening-update",
    preview: "plan_ai_screening_update",
    input: { versionId: "ver-2002", operations: [{ action: "add_section", name: "Scale" }] },
    commit: "commit_ai_screening_update",
    resources: ["work:update_ai_interviewer_outline"],
    operation: "update_ai_interviewer_outline",
    verify: (backend) => {
      expect(backend.aiOutlines["ver-2002"]).toHaveLength(2)
      expect(backend.aiOutlines["ver-2002"]?.[1]).toMatchObject({ id: "section-1", name: "Scale" })
    },
  },
  {
    id: "mcp-feedback",
    preview: "plan_mcp_feedback",
    input: { feedback: "The filter_records tool needs a clearer date example." },
    commit: "commit_mcp_feedback",
    resources: ["work:submit_mcp_feedback"],
    operation: "submit_mcp_feedback",
    verify: (backend) => {
      expect(single(backend.mcpFeedback)).toMatchObject({ account: "work", feedback: "The filter_records tool needs a clearer date example." })
    },
  },
  {
    id: "revoke",
    preview: "plan_revoke",
    input: {},
    commit: "revoke",
    resources: ["work:*"],
    operation: null,
    verify: () => {},
  },
]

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
  const decisionLine = `permission:decision:${requestID}:${decision}`
  const decisionIndex = trace.indexOf(decisionLine)
  expect(decisionIndex).toBeGreaterThanOrEqual(0)
  expect(trace.slice(0, decisionIndex).filter((line) => line !== requestLine)).toEqual([])
  expect(trace[0]).toBe(requestLine)
  const dispatched = trace.slice(decisionIndex + 1).some((line) => line.startsWith("provider:") || line.startsWith("effect:") || line.startsWith("status:"))
  if (expectDispatch) expect(dispatched).toBe(true)
  else expect(dispatched).toBe(false)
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
      for (const item of ACTIONS) {
        const plan = await host.call(item.preview, { account: "work", ...item.input }, "deny")
        const planId = planIdOf(plan)
        const stateBefore = stateOf(backend)

        const denyStart = { asked: host.asked.length, trace: backend.trace.length, effects: backend.effects.length, requests: backend.requests.length }
        const refused = await host.call(item.commit, { planId }, "deny")
        expect({ id: item.id, ok: refused.ok, code: refused.code }).toEqual({ id: item.id, ok: false, code: "PERMISSION_DENIED" })
        const denyID = expectFreshAsk(host.asked, denyStart.asked, `ashby.${item.commit}`, item.resources, "deny", requestIDs)
        expectNoDispatchBeforeDecision(traceAfter(backend, denyStart.trace), denyID, `ashby.${item.commit}`, item.resources, "deny")
        expect(backend.effects.length).toBe(denyStart.effects)
        expect(backend.requests.length).toBe(denyStart.requests)
        expect(stateOf(backend)).toBe(stateBefore)

        const approveStart = {
          asked: host.asked.length,
          trace: backend.trace.length,
          effects: backend.effects.length,
          requests: backend.requests.length,
          statuses: host.statusChanges.length,
        }
        const approved = await host.call(item.commit, { planId }, "approve")
        expect({ id: item.id, ok: approved.ok, message: approved.message }).toEqual({ id: item.id, ok: true, message: undefined })
        const approveID = expectFreshAsk(host.asked, approveStart.asked, `ashby.${item.commit}`, item.resources, "approve", requestIDs)
        expect(approveID).not.toBe(denyID)
        const approveTrace = traceAfter(backend, approveStart.trace)
        expectNoDispatchBeforeDecision(approveTrace, approveID, `ashby.${item.commit}`, item.resources, "approve", true)
        if (item.operation === null) {
          expect(backend.effects.length).toBe(approveStart.effects)
          expect(backend.requests.length).toBe(approveStart.requests)
          expect(host.statusChanges.slice(approveStart.statuses)).toEqual([
            {
              integrationID: "ashby-work",
              status: expect.objectContaining({ status: "needs_auth" }),
            },
          ])
        } else {
          expect(backend.effects.slice(approveStart.effects)).toEqual([{ operation: item.operation, account: "work", target: expect.any(String) }])
          expect(backend.effects.length).toBe(approveStart.effects + 1)
        }
        item.verify(backend)
        const afterApproval = {
          effects: backend.effects.length,
          requests: backend.requests.length,
          state: stateOf(backend),
          statuses: host.statusChanges.length,
        }

        const replayRefuseStart = { asked: host.asked.length, trace: backend.trace.length }
        const replayRefused = await host.call(item.commit, { planId }, "deny")
        expect({ id: item.id, ok: replayRefused.ok, code: replayRefused.code }).toEqual({ id: item.id, ok: false, code: "PERMISSION_DENIED" })
        const replayRefuseID = expectFreshAsk(host.asked, replayRefuseStart.asked, `ashby.${item.commit}`, item.resources, "deny", requestIDs)
        expectNoDispatchBeforeDecision(traceAfter(backend, replayRefuseStart.trace), replayRefuseID, `ashby.${item.commit}`, item.resources, "deny")

        const replayStart = { asked: host.asked.length, trace: backend.trace.length }
        const replayed = await host.call(item.commit, { planId }, "approve")
        expect({ id: item.id, ok: replayed.ok, message: replayed.message }).toEqual({ id: item.id, ok: true, message: undefined })
        if (replayed.ok) expect(replayed.output).toEqual(approved.output)
        const replayID = expectFreshAsk(host.asked, replayStart.asked, `ashby.${item.commit}`, item.resources, "approve", requestIDs)
        expect(replayID).not.toBe(approveID)
        const replayTrace = traceAfter(backend, replayStart.trace)
        const replayDecisionIndex = replayTrace.indexOf(`permission:decision:${replayID}:approve`)
        expect(replayDecisionIndex).toBeGreaterThanOrEqual(0)
        expect(
          replayTrace
            .slice(0, replayDecisionIndex)
            .filter((line) => line !== `permission:request:${replayID}:ashby.${item.commit}:${item.resources.join(",")}`),
        ).toEqual([])
        expect(
          replayTrace.slice(replayDecisionIndex + 1).some((line) => line.startsWith("provider:") || line.startsWith("effect:") || line.startsWith("status:")),
        ).toBe(false)
        expect(backend.effects.length).toBe(afterApproval.effects)
        expect(backend.requests.length).toBe(afterApproval.requests)
        expect(stateOf(backend)).toBe(afterApproval.state)
        expect(host.statusChanges.length).toBe(afterApproval.statuses)
      }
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
})

describe.each(["0.0.12", "0.0.13"] as const)("dynamic account storage and registrations on the packed %s entry", (release: PackedRelease) => {
  test("persists additions, refusals and removals, keeps sibling identities and rejects a removed account's plan", async () => {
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
    let host: Awaited<ReturnType<typeof startPackedHost>> | undefined
    try {
      host = await startPackedHost(project, backend, pluginOptions, release)
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      const initial = await host.call("accounts_list", {})
      expect(initial.ok).toBe(true)
      if (initial.ok) expect(initial.output).toEqual({ accounts: [expectedWork, expectedPersonal], trust: "untrusted" })

      const requestsBefore = backend.requests.length
      const effectsBefore = backend.effects.length
      const denyAddStart = { asked: host.asked.length, trace: backend.trace.length }
      const deniedAdd = await host.call("accounts_add", { alias: "temp", label: "Temporary" }, "deny")
      expect({ ok: deniedAdd.ok, code: deniedAdd.code }).toEqual({ ok: false, code: "PERMISSION_DENIED" })
      const resources = ["default:*"]
      const denyAddID = expectFreshAsk(host.asked, denyAddStart.asked, "ashby.accounts_add", resources, "deny", new Set())
      expect(traceAfter(backend, denyAddStart.trace)).toEqual([
        `permission:request:${denyAddID}:ashby.accounts_add:default:*`,
        `permission:decision:${denyAddID}:deny`,
      ])
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      const afterDeniedAdd = await host.call("accounts_list", {})
      if (afterDeniedAdd.ok) expect(afterDeniedAdd.output).toEqual({ accounts: [expectedWork, expectedPersonal], trust: "untrusted" })
      expect(backend.requests.length).toBe(requestsBefore)
      expect(backend.effects.length).toBe(effectsBefore)

      const added = await host.call("accounts_add", { alias: "temp", label: "Temporary" }, "approve")
      expect(added.ok).toBe(true)
      if (added.ok) {
        expect(added.output).toMatchObject({ alias: "temp", name: "ashby-temp", label: "Temporary", problems: [] })
        expect(typeof (added.output as { addedAt?: unknown }).addedAt).toBe("string")
      }
      expectFreshAsk(host.asked, denyAddStart.asked + 1, "ashby.accounts_add", resources, "approve", new Set([denyAddID]))
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-temp", "ashby-work"])
      const afterAdd = await host.call("accounts_list", {})
      if (afterAdd.ok) expect(afterAdd.output).toEqual({ accounts: [expectedWork, expectedPersonal, expectedTemp], trust: "untrusted" })
      expect(backend.requests.length).toBe(requestsBefore)
      expect(backend.effects.length).toBe(effectsBefore)
      await host.close()
      host = undefined

      // A fresh host with only the static options sees the persisted dynamic alias and registration.
      host = await startPackedHost(project, backend, pluginOptions, release)
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-temp", "ashby-work"])
      const reopened = await host.call("accounts_list", {})
      expect(reopened.ok).toBe(true)
      if (reopened.ok) expect(reopened.output).toEqual({ accounts: [expectedWork, expectedPersonal, expectedTemp], trust: "untrusted" })
      const plan = await host.call("plan_note", { account: "temp", candidateId: CANDIDATE, note: "Temporary account note." }, "approve")
      const planId = planIdOf(plan)
      expect(backend.effects.length).toBe(effectsBefore)

      const denyRemoveStart = { asked: host.asked.length }
      const deniedRemove = await host.call("accounts_remove", { alias: "temp" }, "deny")
      expect({ ok: deniedRemove.ok, code: deniedRemove.code }).toEqual({ ok: false, code: "PERMISSION_DENIED" })
      expectFreshAsk(host.asked, denyRemoveStart.asked, "ashby.accounts_remove", resources, "deny", new Set())
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-temp", "ashby-work"])
      const afterDeniedRemove = await host.call("accounts_list", {})
      if (afterDeniedRemove.ok) expect(afterDeniedRemove.output).toEqual({ accounts: [expectedWork, expectedPersonal, expectedTemp], trust: "untrusted" })
      expect(backend.requests.length).toBe(requestsBefore)
      expect(backend.effects.length).toBe(effectsBefore)

      const removed = await host.call("accounts_remove", { alias: "temp" }, "approve")
      expect(removed.ok).toBe(true)
      if (removed.ok) expect(removed.output).toEqual({ alias: "temp", name: "ashby-temp", removed: true, problems: [] })
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      const afterRemove = await host.call("accounts_list", {})
      if (afterRemove.ok) expect(afterRemove.output).toEqual({ accounts: [expectedWork, expectedPersonal], trust: "untrusted" })
      expect(backend.effects.length).toBe(effectsBefore)

      const stale = await host.call("commit_note", { planId }, "approve")
      expect({ ok: stale.ok, code: stale.code }).toEqual({ ok: false, code: "ACCOUNT_UNKNOWN" })
      expect(backend.effects.length).toBe(effectsBefore)
      await host.close()
      host = undefined

      // Another fresh host proves the removal persisted and the siblings' identities remained intact.
      host = await startPackedHost(project, backend, pluginOptions, release)
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      const afterRestart = await host.call("accounts_list", {})
      expect(afterRestart.ok).toBe(true)
      if (afterRestart.ok) expect(afterRestart.output).toEqual({ accounts: [expectedWork, expectedPersonal], trust: "untrusted" })
      expect(backend.effects.length).toBe(effectsBefore)
    } finally {
      await host?.close()
      restoreFetch()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 180_000)
})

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
    const floorSince = Math.floor(Date.parse(since) / 1000) * 1000
    let host: Awaited<ReturnType<typeof startPackedHost>> | undefined
    try {
      host = await startPackedHost(project, backend, pluginOptions, release)
      expect(host.registeredServers()).toEqual(["ashby-personal", "ashby-work"])
      const requestStart = backend.requests.length
      const first = await host.call("events_list", { account: "work", since, limit: 1 }, "approve")
      expect(first.ok).toBe(true)
      if (!first.ok) throw new Error("events_list failed")
      const page1 = first.output as Record<string, unknown>
      const events1 = page1["events"] as { external_id: string }[]
      expect(events1.map((event) => event.external_id)).toEqual(["iv-packed-2"])
      expect(page1).toMatchObject({ source: "ashby", account: "work", owner, trust: "untrusted", more: true })
      expect(typeof page1["cursor"]).toBe("string")
      const firstRequests = backend.requests.slice(requestStart)
      expect(firstRequests.length).toBeGreaterThan(0)
      for (const request of firstRequests) {
        expect(request.operation).toBe("list_interviews")
        expect(Date.parse(String(request.args["onOrAfterDate"]))).toBeGreaterThanOrEqual(floorSince)
        expect(Date.parse(String(request.args["onOrBeforeDate"]))).toBeGreaterThanOrEqual(floorSince)
        expect(String(request.args["reason"])).toContain("interviews")
      }

      const noProviderBeforeWrong = backend.requests.length
      const wrongAlias = await host.call("events_list", { account: "personal", cursor: page1["cursor"], limit: 1 }, "approve")
      expect({ ok: wrongAlias.ok, code: wrongAlias.code }).toEqual({ ok: false, code: "CURSOR_INVALID" })
      expect(backend.requests.length).toBe(noProviderBeforeWrong)
      host.setCredential("work", { id: "cred-work-swapped", label: "Ashby (work swapped)" })
      const wrongOwner = await host.call("events_list", { account: "work", cursor: page1["cursor"], limit: 1 }, "approve")
      expect({ ok: wrongOwner.ok, code: wrongOwner.code }).toEqual({ ok: false, code: "ACCOUNT_MISMATCH" })
      expect(backend.requests.length).toBe(noProviderBeforeWrong)
      await host.close()
      host = undefined

      // The second page continues the same cursor after a fresh process restart and has no lost or repeated id.
      host = await startPackedHost(project, backend, pluginOptions, release)
      const resumedStart = backend.requests.length
      const second = await host.call("events_list", { account: "work", cursor: page1["cursor"], limit: 1 }, "approve")
      expect(second.ok).toBe(true)
      if (!second.ok) throw new Error("resumed events_list failed")
      const page2 = second.output as Record<string, unknown>
      const events2 = page2["events"] as { external_id: string }[]
      expect(events2.map((event) => event.external_id)).toEqual(["iv-packed-1"])
      expect(page2).toMatchObject({ source: "ashby", account: "work", owner, trust: "untrusted", more: false })
      expect(page2["cursor"]).not.toBe(page1["cursor"])
      const resumedRequests = backend.requests.slice(resumedStart)
      expect(resumedRequests.length).toBeGreaterThan(0)
      for (const request of resumedRequests) {
        expect(Date.parse(String(request.args["onOrAfterDate"]))).toBeGreaterThanOrEqual(floorSince)
        expect(Date.parse(String(request.args["onOrBeforeDate"]))).toBeGreaterThanOrEqual(floorSince)
      }
      const ids = [...events1, ...events2].map((event) => event.external_id)
      expect(ids).toEqual(["iv-packed-2", "iv-packed-1"])
      expect(new Set(ids).size).toBe(2)
      host.setCredential("work", { id: "cred-work-swapped", label: "Ashby (work swapped)" })
      const wrongOwnerAfter = await host.call("events_list", { account: "work", cursor: page2["cursor"] }, "approve")
      expect({ ok: wrongOwnerAfter.ok, code: wrongOwnerAfter.code }).toEqual({ ok: false, code: "ACCOUNT_MISMATCH" })
      await host.close()
      host = undefined

      // Continue from the final cursor after another restart: the exact terminal empty page.
      host = await startPackedHost(project, backend, pluginOptions, release)
      const terminalStart = backend.requests.length
      const terminal = await host.call("events_list", { account: "work", cursor: page2["cursor"] }, "approve")
      expect(terminal.ok).toBe(true)
      if (!terminal.ok) throw new Error("terminal events_list failed")
      const page3 = terminal.output as Record<string, unknown>
      expect(page3).toMatchObject({ source: "ashby", account: "work", owner, trust: "untrusted", more: false })
      expect(page3["events"]).toEqual([])
      expect(page3["removals"]).toBeUndefined()
      expect(typeof page3["cursor"]).toBe("string")
      expect(page3["cursor"]).not.toBe(page2["cursor"])
      for (const request of backend.requests.slice(terminalStart)) {
        expect(Date.parse(String(request.args["onOrAfterDate"]))).toBeGreaterThanOrEqual(floorSince)
      }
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
      const page4 = withNew.output as Record<string, unknown>
      expect((page4["events"] as { external_id: string }[]).map((event) => event.external_id)).toEqual(["iv-packed-new"])
      expect(page4).toMatchObject({ source: "ashby", account: "work", owner, trust: "untrusted", more: false })
      expect(page4["removals"]).toBeUndefined()
      for (const request of backend.requests.slice(newStart)) {
        expect(Date.parse(String(request.args["onOrAfterDate"]))).toBeGreaterThanOrEqual(floorSince)
      }
      const next = await host.call("events_list", { account: "work", cursor: page4["cursor"] }, "approve")
      expect(next.ok).toBe(true)
      if (next.ok) expect((next.output as Record<string, unknown>)["events"]).toEqual([])
    } finally {
      await host?.close()
      data.restore()
      await rm(data.path, { recursive: true, force: true })
      await rm(project, { recursive: true, force: true })
    }
  }, 180_000)
})
