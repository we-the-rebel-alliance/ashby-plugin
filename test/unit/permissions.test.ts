/**
 * The generated access rules, method by method and alias by alias, so no stale allow survives for a non-local write.
 *
 * Every read is allowed at every level. Every own commit and every pass-through MCP mutation asks under both `all` and
 * `ask-changes`, because each declares an explicit `effect: "ask"`; `read-only` denies them all. Pass-through rules are
 * per alias, so `work` and `personal` are fenced separately.
 */
import { type AccessLevel, effectFor, evaluate, rulesFor, toolAction } from "@we-the-rebel-alliance/plugin-contract/access"
import { describe, expect, test } from "vitest"
import { manifest } from "../../src/manifest.ts"

const ALIASES = ["work", "personal"] as const
const LEVELS: readonly AccessLevel[] = ["all", "ask-changes", "read-only"]

const aliasesOf = () => {
  const servers = ALIASES.map((alias) => ({ alias, server: `ashby-${alias}` }))
  return servers
}

describe("the generated access rules", () => {
  test("every method has one rule per account and the expected effect at every access level", () => {
    for (const level of LEVELS) {
      const rules = rulesFor(manifest, level, [...ALIASES])
      for (const [method, item] of Object.entries(manifest.methods)) {
        const expected = effectFor(item, level)
        const wanted = item.class === "read" ? "allow" : level === "read-only" ? "deny" : "ask"
        expect({ level, method, expected }).toEqual({ level, method, expected: wanted })
        if (method.startsWith("mcp:")) {
          const tool = method.slice("mcp:".length)
          for (const { alias, server } of aliasesOf()) {
            const action = toolAction(server, tool)
            expect({ level, alias, method, effect: evaluate(rules, action, "*") }).toEqual({ level, alias, method, effect: wanted })
          }
        } else {
          expect({ level, method, effect: evaluate(rules, `ashby.${method}`, "*") }).toEqual({ level, method, effect: wanted })
        }
      }
    }
  })

  test("every non-read own method and pass-through mutation asks under all, never a stale allow", () => {
    const rules = rulesFor(manifest, "all", [...ALIASES])
    const ownMutations = Object.entries(manifest.methods).filter(([method, item]) => !method.startsWith("mcp:") && item.class !== "read")
    const mcpMutations = Object.entries(manifest.methods).filter(([method, item]) => method.startsWith("mcp:") && item.class !== "read")
    expect(ownMutations.map(([method]) => method)).toEqual([
      "accounts_add",
      "accounts_remove",
      "submit_scorecard",
      "commit_note",
      "commit_stage_change",
      "commit_candidate_create",
      "commit_candidate_consider",
      "revoke",
    ])
    expect(mcpMutations.map(([method]) => method)).toEqual([
      "mcp:add_note_to_candidate",
      "mcp:change_application_stage",
      "mcp:consider_candidate_for_job",
      "mcp:create_ai_interviewer",
      "mcp:create_ai_interviewer_version",
      "mcp:create_candidate",
      "mcp:submit_mcp_feedback",
      "mcp:update_ai_interviewer_outline",
    ])
    for (const [method] of ownMutations) {
      expect({ method, effect: evaluate(rules, `ashby.${method}`, "*") }).toEqual({ method, effect: "ask" })
    }
    for (const [method] of mcpMutations) {
      const tool = method.slice("mcp:".length)
      for (const { alias, server } of aliasesOf()) {
        const action = toolAction(server, tool)
        expect({ alias, method, effect: evaluate(rules, action, "*") }).toEqual({ alias, method, effect: "ask" })
      }
    }
    for (const [method, item] of Object.entries(manifest.methods)) {
      if (item.class !== "read") continue
      const actions = method.startsWith("mcp:") ? aliasesOf().map(({ server }) => toolAction(server, method.slice("mcp:".length))) : [`ashby.${method}`]
      for (const action of actions) expect({ method, action, effect: evaluate(rules, action, "*") }).toEqual({ method, action, effect: "allow" })
    }
  })
})
