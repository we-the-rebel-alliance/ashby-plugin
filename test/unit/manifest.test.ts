/**
 * The manifest is the plugin's declaration, so this test is the declaration's own proof: the contract validates it,
 * the 25 rows match the recorded inventory and Ashby's 22 tools, every class is the recorded one, and none of the
 * removed keys (`agent`, `pinned`, `plans`, `commits`, `effect`) or package keys is back.
 */
import { readFileSync } from "node:fs"
import { checkManifest, manifestHash, TESTED_OPENCODE } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { describe, expect, test } from "vitest"
import { manifest, packageName, version } from "../../src/manifest.ts"

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as Record<string, any>
const recorded = JSON.parse(readFileSync(new URL("./ashby-tools.json", import.meta.url), "utf8")) as { tools: { name: string }[] }

/** The inventory's classes, by tool name. */
const CLASSES: Record<string, "read" | "write" | "send"> = {
  add_note_to_candidate: "write",
  change_application_stage: "send",
  consider_candidate_for_job: "send",
  create_ai_interviewer: "write",
  create_ai_interviewer_version: "write",
  create_candidate: "write",
  describe_object_fields: "read",
  filter_records: "read",
  get_ai_interviewer_details: "read",
  get_ai_screening_interview_analytics: "read",
  get_ai_screening_interview_results: "read",
  get_candidate: "read",
  get_interview_details: "read",
  get_interview_plan: "read",
  get_job_pipeline: "read",
  get_pending_tasks: "read",
  get_record_details: "read",
  get_submitted_feedback: "read",
  list_interviews: "read",
  search_records_by_name: "read",
  submit_mcp_feedback: "send",
  update_ai_interviewer_outline: "write",
}

const own = Object.entries(manifest.methods).filter(([method]) => !method.startsWith("mcp:"))
const passThrough = Object.entries(manifest.methods).filter(([method]) => method.startsWith("mcp:"))

describe("the capabilities manifest", () => {
  test("is a valid contract v0 manifest with exactly the nine top-level keys", () => {
    expect(checkManifest(manifest)).toEqual({ ok: true, value: manifest })
    expect(Object.keys(pkg["capabilities"]).sort()).toEqual(["accounts", "actions", "egress", "events", "methods", "options", "plugin", "sources", "version"])
    expect(pkg["capabilities"].version).toBe(1)
    // The exact top-level key set proves no removed or runtime key is back, without naming one app.
    expect(Object.keys(pkg).sort()).toEqual([
      "bugs",
      "capabilities",
      "description",
      "devDependencies",
      "engines",
      "exports",
      "files",
      "homepage",
      "keywords",
      "license",
      "name",
      "overrides",
      "private",
      "repository",
      "scripts",
      "type",
      "version",
    ])
    expect(manifestHash(manifest)).toMatch(/^sha256:[0-9a-f]{64}$/)
    expect(packageName).toBe("@we-the-rebel-alliance/ashby-plugin")
    expect(version).toBe("0.0.8")
  })

  test("declares the package shape the standard names: one server entry, no runtime dependencies, pinned dev tooling", () => {
    expect(pkg["name"]).toBe("@we-the-rebel-alliance/ashby-plugin")
    expect(pkg["version"]).toBe("0.0.8")
    expect(pkg["engines"]).toEqual({ node: ">=24" })
    expect(pkg["type"]).toBe("module")
    expect(pkg["license"]).toBe("MIT")
    // No org package is published to npm: the GitHub Release is the publication.
    expect(pkg["private"]).toBe(true)
    expect(pkg["repository"]).toBe("github:we-the-rebel-alliance/ashby-plugin")
    expect(pkg["exports"]).toEqual({
      "./server": "./dist/index.js",
      "./package.json": "./package.json",
      "./presentation.v1.json": "./presentation.v1.json",
      "./icon.svg": "./assets/icon.svg",
      "./icon-128.png": "./assets/icon-128.png",
      "./icon-256.png": "./assets/icon-256.png",
    })
    expect(pkg["files"]).toEqual(["dist", "skills", "assets", "presentation.v1.json", "README.md", "LICENSE", "NOTICE"])
    expect(Object.keys(pkg["scripts"]).sort()).toEqual(["bundle", "check", "conformance", "lint", "test", "test:pack", "typecheck"])
    // npm prepares a git dependency that has any of these lifecycle scripts by running `npm install` inside it, which
    // fails inside an OpenCode host; the committed dist/ means none is needed.
    for (const script of ["build", "prepack", "prepare", "preinstall", "install", "postinstall"]) expect(pkg["scripts"]).not.toHaveProperty(script)
    expect(pkg["devDependencies"]).toEqual({
      "@biomejs/biome": "2.6.9",
      "@opencode/client": "2.6.4",
      "@opencode/plugin": "2.6.4",
      "@opencode/sdk": "2.6.4",
      "@types/node": "24.19.2",
      "@we-the-rebel-alliance/plugin-contract": "git+https://github.com/we-the-rebel-alliance/plugin-contract.git#v0.10.0",
      esbuild: "0.28.2",
      typescript: "5.9.3",
      vitest: "5.1.1",
      yaml: "2.9.1",
    })
  })

  test("names the provider once, with the contract's host range and the tested release", () => {
    expect(manifest.plugin).toMatchObject({
      name: "ashby",
      title: "Ashby",
      vendor: { id: "ashby", name: "Ashby", domain: "ashbyhq.com" },
      host: { opencode: ">=2.5.1 <2.7.0", tested: [TESTED_OPENCODE] },
    })
    expect(manifest.plugin.summary.length).toBeLessThanOrEqual(400)
    expect(manifest.plugin.summary.length).toBeLessThanOrEqual(300)
    expect(manifest.plugin.summary).not.toMatch(/[\r\n]/)
    expect(manifest.plugin.icons.map((icon) => icon.src)).toEqual(["assets/icon.svg", "assets/icon-128.png", "assets/icon-256.png"])
    for (const icon of manifest.plugin.icons) {
      expect(() => readFileSync(new URL(`../../${icon.src}`, import.meta.url))).not.toThrow()
      expect(icon.type).toMatch(/^image\//)
    }
  })

  test("holds accounts with mcp, a profile that carries the workspace key and the person, and no scope of its own", () => {
    expect(manifest.accounts).toEqual({
      via: "mcp",
      profile: { $ref: "#/options/properties/accounts/additionalProperties" },
      owner: "ashby",
    })
    const options = manifest.options as { properties: Record<string, any>; additionalProperties: boolean }
    expect(options.properties["accounts"]).toMatchObject({
      type: "object",
      additionalProperties: {
        type: "object",
        // No value is required: an alias that never submits a scorecard needs no key, and every existing profile
        // (an empty object) validates unchanged.
        additionalProperties: false,
        properties: {
          apiKey: { type: "string", minLength: 1, maxLength: 512 },
          apiKeyEnv: { type: "string", pattern: "^[A-Z_][A-Z0-9_]*$" },
          userEmail: { type: "string", format: "email", maxLength: 320 },
        },
      },
    })
    expect(options.properties["accounts"].additionalProperties.required).toBeUndefined()
    expect(options.properties["access"]).toMatchObject({ type: "string", enum: ["all", "ask-changes", "read-only"], default: "all" })
    expect(options.properties["allowUntestedHost"]).toMatchObject({ type: "boolean", default: false })
    expect(options.additionalProperties).toBe(false)
  })

  test("declares its two hosts, and no authorisation server, because its sign-in is the vendor's own OAuth", () => {
    expect(manifest.egress).toEqual({ hosts: ["api.ashbyhq.com", "mcp.ashbyhq.com"], authorization: [] })
  })

  test("declares 29 methods: 7 own and 22 pass-through, with 20 reads, 6 writes and 3 sends", () => {
    expect(Object.keys(manifest.methods)).toHaveLength(29)
    expect(own).toHaveLength(7)
    expect(passThrough).toHaveLength(22)
    const classes: Record<string, number> = {}
    for (const item of Object.values(manifest.methods)) classes[item.class] = (classes[item.class] ?? 0) + 1
    expect(classes).toEqual({ read: 20, write: 6, send: 3 })
  })

  test("gives every own method its recorded class, account rule and operations", () => {
    expect(manifest.methods["status"]).toEqual({ class: "read", accounts: "none" })
    expect(manifest.methods["accounts_list"]).toEqual({ class: "read", accounts: "none" })
    expect(manifest.methods["events_list"]).toEqual({ class: "read", accounts: "optional", operations: ["list_interviews"] })
    expect(manifest.methods["probe"]).toEqual({ class: "read", accounts: "optional" })
    expect(manifest.methods["feedback_form"]).toEqual({ class: "read", accounts: "optional", operations: ["feedbackFormDefinition.info"] })
    expect(manifest.methods["plan_scorecard"]).toEqual({
      class: "read",
      accounts: "optional",
      plans: true,
      operations: ["feedbackFormDefinition.info", "user.search"],
    })
    // The commit takes only its planId, so it names no account; the plan it commits records the alias.
    expect(manifest.methods["submit_scorecard"]).toEqual({
      class: "write",
      accounts: "none",
      commits: "plan_scorecard",
      operations: ["applicationFeedback.submit"],
    })
    for (const [method] of own) expect(pkg["capabilities"].methods[method]).not.toHaveProperty("agent")
  })

  test("declares each of Ashby's 22 tools once, with its recorded class, accounts none and its own operation", () => {
    expect(passThrough.map(([method]) => method.slice("mcp:".length)).sort()).toEqual(recorded.tools.map((tool) => tool.name).sort())
    expect(new Set(recorded.tools.map((tool) => tool.name)).size).toBe(22)
    for (const [method, item] of passThrough) {
      const tool = method.slice("mcp:".length)
      expect({ method, class: item.class }).toEqual({ method, class: CLASSES[tool] })
      expect(item).toEqual({ class: CLASSES[tool], accounts: "none", operations: [tool] })
    }
    expect(Object.keys(manifest.methods)).not.toContain("mcp:*")
  })

  test("carries no agent, pinned or effect key, and exactly one plans/commits pair, for the scorecard", () => {
    for (const [method, item] of Object.entries(manifest.methods)) {
      for (const key of Object.keys(item))
        expect({ method, key, allowed: ["class", "accounts", "operations", "plans", "commits"].includes(key) }).toEqual({ method, key, allowed: true })
      expect(item).not.toHaveProperty("agent")
      expect(item).not.toHaveProperty("pinned")
      expect(item).not.toHaveProperty("effect")
    }
    const pairs = Object.entries(manifest.methods).flatMap(([method, item]) => (item.commits === undefined ? [] : [[method, item.commits]]))
    expect(pairs).toEqual([["submit_scorecard", "plan_scorecard"]])
    expect(manifest.actions).toEqual([])
  })

  test("declares one source exactly as the shared interface describes it, with no scope and no thumbnail", () => {
    expect(manifest.sources).toEqual([
      {
        id: "ashby.interviews",
        kind: "events",
        reads: "meeting",
        method: "events_list",
        input: { source: "ashby" },
        service: { id: "ashby.interviews", label: "Interviews" },
        operations: ["list_interviews"],
        cadence: { suggestMinutes: 2 },
        private: true,
        cost: { class: "free" },
        maxBytes: 65536,
      },
    ])
    expect(manifest.sources[0]).not.toHaveProperty("scope")
    expect(manifest.sources[0]).not.toHaveProperty("thumbnails")
  })

  test("declares one bus event: the scorecard commit changes the interviews source", () => {
    expect(manifest.events).toEqual({ changed: {} })
  })
})
