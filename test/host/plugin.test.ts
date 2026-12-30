/**
 * The built bundle on the real OpenCode 2.6.7 host: `createHost` from the contract's kit loads `dist/index.js` through
 * OpenCode's own resolver, runs the embedded SDK host and records what the real `ctx` registered. This is a small
 * companion to the kit's T1 (the hard gate), not a replacement: it asserts the doors, the namespace, the two aliases'
 * access rules and a validating status answer.
 */
import { fileURLToPath } from "node:url"
import { evaluate } from "@we-the-rebel-alliance/plugin-contract/access"
import { ACCOUNT_STATES, STATUS_SCHEMA } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { createHost } from "@we-the-rebel-alliance/plugin-contract/kit"
import { describe, expect, test } from "vitest"
import { manifest } from "../../src/manifest.ts"

const directory = fileURLToPath(new URL("../..", import.meta.url))
const ACCOUNTS = { work: {}, personal: {} }

/** The keys `STATUS_SCHEMA` requires, and the account-entry keys it defines. */
const STATUS_KEYS = ["accounts", "host", "name", "nextStep", "state", "unguardedAgents", "version"]
const ACCOUNT_KEYS = ["alias", "owner", "reason", "shortfalls", "state"]

const check = (status: Record<string, unknown>) => {
  expect(Object.keys(status).sort()).toEqual(STATUS_KEYS)
  expect(status["name"]).toBe("ashby")
  expect(status["version"]).toBe("0.0.12")
  expect(status["host"]).toEqual({
    version: "2.6.7",
    range: "2.6.7",
    tested: [],
    note: "OpenCode 2.6.7 is the supported target for ashby, and has not been recorded as tested yet.",
  })
  expect(["ready", "needs_sign_in", "error"]).toContain(status["state"])
  expect(Array.isArray(status["unguardedAgents"])).toBe(true)
  expect(status["nextStep"] === null || typeof status["nextStep"] === "string").toBe(true)
  const accounts = status["accounts"] as Record<string, unknown>[]
  expect(accounts.map((entry) => entry["alias"])).toEqual(["work", "personal"])
  for (const entry of accounts) {
    for (const key of Object.keys(entry)) expect(ACCOUNT_KEYS).toContain(key)
    expect(ACCOUNT_STATES).toContain(entry["state"])
  }
  expect((STATUS_SCHEMA.required as string[]).sort()).toEqual(STATUS_KEYS)
}

describe("the built plugin on OpenCode 2.6.7", () => {
  test("loads with the ashby id and namespace, nineteen tools, one RPC id and the two aliases' rules", async () => {
    const run = await createHost({ directory, version: "2.6.7", pluginId: "ashby", options: { access: "all", accounts: ACCOUNTS } })
    try {
      expect(run.failure).toBeUndefined()
      expect(run.refusal).toBeUndefined()
      expect(run.definition?.id).toBe("ashby")
      expect(run.namespace).toEqual({ name: "ashby", description: manifest.plugin.summary })
      expect(run.namespace?.description.length).toBeLessThanOrEqual(400)
      expect(run.namespace?.description).not.toMatch(/[\r\n]/)
      for (const tool of run.tools) {
        expect({ tool: tool.permission, valid: tool.description.length > 0 && tool.description.length <= 300 && !/[\r\n]/.test(tool.description) }).toEqual({
          tool: tool.permission,
          valid: true,
        })
      }
      expect(run.tools.map((tool) => tool.permission).sort()).toEqual([
        "ashby.accounts_add",
        "ashby.accounts_list",
        "ashby.accounts_remove",
        "ashby.candidates_read",
        "ashby.commit_ai_screening_create",
        "ashby.commit_ai_screening_update",
        "ashby.commit_ai_screening_version",
        "ashby.commit_candidate_consider",
        "ashby.commit_candidate_create",
        "ashby.commit_mcp_feedback",
        "ashby.commit_note",
        "ashby.commit_stage_change",
        "ashby.events_list",
        "ashby.feedback_form",
        "ashby.feedback_forms_list",
        "ashby.jobs_read",
        "ashby.pipeline_read",
        "ashby.plan_ai_screening_create",
        "ashby.plan_ai_screening_update",
        "ashby.plan_ai_screening_version",
        "ashby.plan_candidate_consider",
        "ashby.plan_candidate_create",
        "ashby.plan_mcp_feedback",
        "ashby.plan_note",
        "ashby.plan_revoke",
        "ashby.plan_scorecard",
        "ashby.plan_stage_change",
        "ashby.probe",
        "ashby.revoke",
        "ashby.status",
        "ashby.submit_scorecard",
        "ashby.tasks_list",
      ])
      expect(run.tools.every((tool) => tool.codemode === true)).toBe(true)
      expect(run.rpc?.id).toBe("ashby")
      expect([...(run.rpc?.methods ?? [])].sort()).toEqual([
        "accounts_add",
        "accounts_list",
        "accounts_remove",
        "candidates_read",
        "commit_ai_screening_create",
        "commit_ai_screening_update",
        "commit_ai_screening_version",
        "commit_candidate_consider",
        "commit_candidate_create",
        "commit_mcp_feedback",
        "commit_note",
        "commit_stage_change",
        "events_list",
        "feedback_form",
        "feedback_forms_list",
        "jobs_read",
        "pipeline_read",
        "plan_ai_screening_create",
        "plan_ai_screening_update",
        "plan_ai_screening_version",
        "plan_candidate_consider",
        "plan_candidate_create",
        "plan_mcp_feedback",
        "plan_note",
        "plan_revoke",
        "plan_scorecard",
        "plan_stage_change",
        "probe",
        "revoke",
        "status",
        "submit_scorecard",
        "tasks_list",
      ])
      expect(run.rpc?.events).toEqual(["changed"])
      expect(run.agents.length).toBeGreaterThan(0)
      const reads = [
        "ashby-work_list_interviews",
        "ashby-personal_list_interviews",
        "ashby.accounts_list",
        "ashby.events_list",
        "ashby.probe",
        "ashby.status",
        "ashby.feedback_form",
        "ashby.plan_scorecard",
        "ashby.tasks_list",
        "ashby.pipeline_read",
        "ashby.candidates_read",
        "ashby.jobs_read",
        "ashby.feedback_forms_list",
        "ashby.plan_note",
        "ashby.plan_stage_change",
        "ashby.plan_candidate_create",
        "ashby.plan_candidate_consider",
        "ashby.plan_ai_screening_create",
        "ashby.plan_ai_screening_version",
        "ashby.plan_ai_screening_update",
        "ashby.plan_mcp_feedback",
        "ashby.plan_revoke",
      ]
      const ownMutations = [
        "ashby.accounts_add",
        "ashby.accounts_remove",
        "ashby.submit_scorecard",
        "ashby.commit_note",
        "ashby.commit_stage_change",
        "ashby.commit_candidate_create",
        "ashby.commit_candidate_consider",
        "ashby.commit_ai_screening_create",
        "ashby.commit_ai_screening_version",
        "ashby.commit_ai_screening_update",
        "ashby.commit_mcp_feedback",
        "ashby.revoke",
      ]
      const mcpMutations = [
        "add_note_to_candidate",
        "change_application_stage",
        "consider_candidate_for_job",
        "create_ai_interviewer",
        "create_ai_interviewer_version",
        "create_candidate",
        "submit_mcp_feedback",
        "update_ai_interviewer_outline",
      ].flatMap((tool) => [`ashby-work_${tool}`, `ashby-personal_${tool}`])
      for (const agent of run.agents) {
        if (evaluate(agent.permissions, "*", "*") === "deny") continue
        for (const action of reads) {
          expect({ agent: agent.id, action, effect: evaluate(agent.permissions, action, "*") }).toEqual({ agent: agent.id, action, effect: "allow" })
        }
        for (const action of [...ownMutations, ...mcpMutations]) {
          expect({ agent: agent.id, action, effect: evaluate(agent.permissions, action, "*") }).toEqual({ agent: agent.id, action, effect: "allow" })
        }
      }
    } finally {
      await run.close()
    }
  }, 60_000)

  test("answers a validating status over RPC, and refuses a write tool under read-only", async () => {
    const all = await createHost({ directory, version: "2.6.7", pluginId: "ashby", options: { access: "all", accounts: ACCOUNTS } })
    try {
      const status = await all.call("status", {})
      expect(status.ok).toBe(true)
      if (status.ok) check(status.output as Record<string, unknown>)
      const probe = await all.call("probe", { account: "work" })
      expect(probe.ok).toBe(false)
      if (!probe.ok) expect(["NEEDS_SIGN_IN", "UNAVAILABLE"]).toContain(probe.code)
    } finally {
      await all.close()
    }
    const readOnly = await createHost({ directory, version: "2.6.7", pluginId: "ashby", options: { access: "read-only", accounts: ACCOUNTS } })
    try {
      expect(readOnly.failure).toBeUndefined()
      for (const agent of readOnly.agents) {
        if (evaluate(agent.permissions, "*", "*") === "deny") continue
        for (const action of [
          "ashby-work_add_note_to_candidate",
          "ashby-personal_change_application_stage",
          "ashby-work_submit_mcp_feedback",
          "ashby.accounts_add",
          "ashby.accounts_remove",
          "ashby.submit_scorecard",
          "ashby.commit_note",
          "ashby.commit_stage_change",
          "ashby.commit_candidate_create",
          "ashby.commit_candidate_consider",
          "ashby.commit_ai_screening_create",
          "ashby.commit_ai_screening_version",
          "ashby.commit_ai_screening_update",
          "ashby.commit_mcp_feedback",
          "ashby.revoke",
        ]) {
          expect({ agent: agent.id, action, effect: evaluate(agent.permissions, action, "*") }).toEqual({ agent: agent.id, action, effect: "deny" })
        }
        expect({ agent: agent.id, effect: evaluate(agent.permissions, "ashby-personal_list_interviews", "*") }).toEqual({ agent: agent.id, effect: "allow" })
        expect({ agent: agent.id, effect: evaluate(agent.permissions, "ashby.feedback_form", "*") }).toEqual({ agent: agent.id, effect: "allow" })
      }
    } finally {
      await readOnly.close()
    }
  }, 90_000)
})
