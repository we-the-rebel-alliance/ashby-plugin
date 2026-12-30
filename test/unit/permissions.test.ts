/**
 * The generated access rules, method by method and alias by alias, under the contract's allow-by-default policy.
 *
 * Reads are allowed at every level. Under `all`, every method the manifest does not deny is allowed, including every
 * own commit and every pass-through MCP mutation. `ask-changes` asks before every mutating method, and `read-only`
 * denies them all. Pass-through rules are per alias, so `work` and `personal` are fenced separately.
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
        const wanted = item.class === "read" ? "allow" : level === "all" ? "allow" : level === "ask-changes" ? "ask" : "deny"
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

  test("every non-read own method and pass-through mutation is allowed under all, asks under ask-changes and is denied under read-only", () => {
    const allRules = rulesFor(manifest, "all", [...ALIASES])
    const askRules = rulesFor(manifest, "ask-changes", [...ALIASES])
    const readOnlyRules = rulesFor(manifest, "read-only", [...ALIASES])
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
      "commit_ai_screening_create",
      "commit_ai_screening_version",
      "commit_ai_screening_update",
      "commit_mcp_feedback",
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
    for (const [method, item] of Object.entries(manifest.methods)) {
      expect({ method, effect: item.effect }).toEqual({ method, effect: undefined })
      if (item.class === "read" || method.startsWith("mcp:")) continue
      expect({ method, all: evaluate(allRules, `ashby.${method}`, "*") }).toEqual({ method, all: "allow" })
      expect({ method, ask: evaluate(askRules, `ashby.${method}`, "*") }).toEqual({ method, ask: "ask" })
      expect({ method, readOnly: evaluate(readOnlyRules, `ashby.${method}`, "*") }).toEqual({ method, readOnly: "deny" })
    }
    for (const [method] of ownMutations) {
      expect({ method, effect: evaluate(allRules, `ashby.${method}`, "*") }).toEqual({ method, effect: "allow" })
      expect({ method, effect: evaluate(askRules, `ashby.${method}`, "*") }).toEqual({ method, effect: "ask" })
      expect({ method, effect: evaluate(readOnlyRules, `ashby.${method}`, "*") }).toEqual({ method, effect: "deny" })
    }
    for (const [method] of mcpMutations) {
      const tool = method.slice("mcp:".length)
      for (const { alias, server } of aliasesOf()) {
        const action = toolAction(server, tool)
        expect({ alias, method, all: evaluate(allRules, action, "*") }).toEqual({ alias, method, all: "allow" })
        expect({ alias, method, ask: evaluate(askRules, action, "*") }).toEqual({ alias, method, ask: "ask" })
        expect({ alias, method, readOnly: evaluate(readOnlyRules, action, "*") }).toEqual({ alias, method, readOnly: "deny" })
      }
    }
    for (const [method, item] of Object.entries(manifest.methods)) {
      if (item.class !== "read") continue
      const actions = method.startsWith("mcp:") ? aliasesOf().map(({ server }) => toolAction(server, method.slice("mcp:".length))) : [`ashby.${method}`]
      for (const action of actions) {
        for (const rules of [allRules, askRules, readOnlyRules]) {
          expect({ method, action, effect: evaluate(rules, action, "*") }).toEqual({ method, action, effect: "allow" })
        }
      }
    }
  })
})
