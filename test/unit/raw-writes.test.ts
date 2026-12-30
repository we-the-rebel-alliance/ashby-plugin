/**
 * The shared raw-write allowance: raw Ashby MCP writes that duplicate declared actions are routed to those actions,
 * while the matched inner call of an in-flight action commit is allowed under a fresh `call_<uuid>` dispatch id.
 */
import { toolAction } from "@we-the-rebel-alliance/plugin-contract/access"
import { createMcpActionAllowance } from "@we-the-rebel-alliance/plugin-contract/register"
import { describe, expect, test } from "vitest"
import { manifest } from "../../src/manifest.ts"
import { GUARDED_RAW_WRITES, RAW_WRITE_ROUTES } from "../../src/mcp-routes.ts"
import { createProvider } from "../../src/provider/index.ts"

const actionFor = (alias: string, tool: string): string => toolAction(`ashby-${alias}`, tool)

const allowanceFor = (aliases: readonly string[]) => createMcpActionAllowance({ plugin: manifest.plugin.name, aliases, manifest, routes: RAW_WRITE_ROUTES })

describe("the shared raw-write allowance", () => {
  test("guards every raw Ashby write the declared actions duplicate", () => {
    expect([...GUARDED_RAW_WRITES].sort()).toEqual([
      "add_note_to_candidate",
      "change_application_stage",
      "consider_candidate_for_job",
      "create_ai_interviewer",
      "create_ai_interviewer_version",
      "create_candidate",
      "submit_mcp_feedback",
      "update_ai_interviewer_outline",
    ])
  })

  test("routes a raw write on every account alias and leaves reads and other tools alone", () => {
    const allowance = allowanceFor(["work", "personal"])
    for (const alias of ["work", "personal"]) {
      for (const tool of GUARDED_RAW_WRITES) {
        const action = actionFor(alias, tool)
        expect(allowance.actions).toContain(action)
        expect(allowance.routeFor(action)).toBeDefined()
        expect(allowance.allows("call_direct", action)).toBe(false)
      }
    }
    for (const tool of ["get_candidate", "list_interviews", "get_pending_tasks", "change_application_stage"]) {
      if (GUARDED_RAW_WRITES.includes(tool)) continue
      expect(allowance.routeFor(actionFor("work", tool))).toBeUndefined()
    }
    for (const tool of ["create_ai_interviewer", "create_ai_interviewer_version", "submit_mcp_feedback", "update_ai_interviewer_outline"]) {
      expect(allowance.routeFor(actionFor("work", tool))).toBeDefined()
    }
    expect(allowance.routeFor("ashby.commit_note")).toBeUndefined()
    expect(allowance.routeFor("ashby.plan_note")).toBeUndefined()
  })

  test("allows only the matched inner call while its action commit is in flight", () => {
    const allowance = allowanceFor(["work", "personal"])
    const expected = actionFor("work", "add_note_to_candidate")
    const wrongTool = actionFor("work", "create_candidate")
    const wrongAlias = actionFor("personal", "add_note_to_candidate")
    const release = allowance.dispatch("call_inner", expected)
    expect(allowance.allows("call_inner", expected)).toBe(true)
    expect(allowance.allows("call_inner", wrongTool)).toBe(false)
    expect(allowance.allows("call_inner", wrongAlias)).toBe(false)
    release()
    expect(allowance.allows("call_inner", expected)).toBe(false)
  })

  test("runs a declared action's inner vendor call under a fresh call_<uuid> id and releases the allowance", async () => {
    const allowance = allowanceFor(["work"])
    const action = actionFor("work", "add_note_to_candidate")
    let seen = ""
    const context = {
      mcp: { list: async () => ({ data: [{ name: "ashby-work", status: { status: "connected" } }] }) },
      tool: {
        list: async () => [
          {
            id: action,
            execute: async (_input: unknown, callContext: { readonly id?: string | undefined }) => {
              seen = callContext.id ?? ""
              expect(allowance.allows("call_outer", action)).toBe(false)
              expect(allowance.allows(seen, action)).toBe(true)
              return { output: { candidateId: "cand-1" } }
            },
          },
        ],
      },
    } as unknown as Parameters<typeof createProvider>[0]
    const provider = createProvider(context, allowance)
    const call = {
      account: "work",
      signal: new AbortController().signal,
      sessionID: "ses_test",
      agent: "build",
      messageID: "msg_test",
      id: "call_outer",
      progress: async () => undefined,
    }
    await expect(provider.tool(call, "add_note_to_candidate", {})).resolves.toEqual({ candidateId: "cand-1" })
    expect(seen).toMatch(/^call_[0-9a-f-]{36}$/)
    expect(seen).not.toBe("call_outer")
    expect(allowance.allows(seen, action)).toBe(false)
  })
})
