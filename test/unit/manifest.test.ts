/**
 * The manifest is the plugin's declaration, so this test is the declaration's own proof: the contract validates it,
 * the 25 rows match the recorded inventory and Ashby's 22 tools, every class is the recorded one, and none of the
 * removed keys (`agent`, `pinned`, `plans`, `commits`, `effect`) or package keys is back.
 */
import { readFileSync } from "node:fs"
import { checkManifest, manifestHash, TESTED_OPENCODE } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { inlineOutputSchema } from "@we-the-rebel-alliance/plugin-contract/outputs"
import { describe, expect, test } from "vitest"
import { COMMIT_OUTPUTS } from "../../src/handlers/actions.ts"
import { SCORECARD_OUTPUT } from "../../src/handlers/scorecard.ts"
import { manifest, packageName, version } from "../../src/manifest.ts"

/** Every commit's answer schema, by commit method, as the handler holds it. */
const COMMIT_ANSWERS: Readonly<Record<string, unknown>> = { ...COMMIT_OUTPUTS, submit_scorecard: SCORECARD_OUTPUT }

/** A schema without the person-facing annotations a declaration adds, so the two can be compared as shapes. */
function annotatedFree(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(annotatedFree)
  if (typeof value !== "object" || value === null) return value
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== "title" && key !== "description")
      .map(([key, entry]) => [key, annotatedFree(entry)]),
  )
}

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

/** Every property a schema declares, recursively, must carry a title. */
function untitledProperties(schema: unknown, path: string): string[] {
  if (typeof schema !== "object" || schema === null) return []
  const record = schema as Record<string, unknown>
  const problems: string[] = []
  const properties = record["properties"]
  if (typeof properties === "object" && properties !== null && !Array.isArray(properties)) {
    for (const [key, value] of Object.entries(properties as Record<string, unknown>)) {
      if (typeof value !== "object" || value === null || typeof (value as Record<string, unknown>)["title"] !== "string") problems.push(`${path}.${key}`)
      problems.push(...untitledProperties(value, `${path}.${key}`))
    }
  }
  const items = record["items"]
  if (typeof items === "object" && items !== null) problems.push(...untitledProperties(items, `${path}[]`))
  const anyOf = record["anyOf"]
  if (Array.isArray(anyOf)) for (const [index, item] of anyOf.entries()) problems.push(...untitledProperties(item, `${path}.anyOf[${index}]`))
  return problems
}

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
    expect(version).toBe("0.0.10")
  })

  test("declares the package shape the standard names: one server entry, no runtime dependencies, pinned dev tooling", () => {
    expect(pkg["name"]).toBe("@we-the-rebel-alliance/ashby-plugin")
    expect(pkg["version"]).toBe("0.0.10")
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
    expect(Object.keys(pkg["scripts"]).sort()).toEqual(["bundle", "check", "conformance", "fixtures", "lint", "test", "test:pack", "typecheck"])
    // npm prepares a git dependency that has any of these lifecycle scripts by running `npm install` inside it, which
    // fails inside an OpenCode host; the committed dist/ means none is needed.
    for (const script of ["build", "prepack", "prepare", "preinstall", "install", "postinstall"]) expect(pkg["scripts"]).not.toHaveProperty(script)
    expect(pkg["devDependencies"]).toEqual({
      "@biomejs/biome": "2.6.9",
      "@opencode/client": "2.6.4",
      "@opencode/plugin": "2.6.4",
      "@opencode/sdk": "2.6.4",
      "@types/node": "24.19.2",
      "@we-the-rebel-alliance/plugin-contract": "git+https://github.com/we-the-rebel-alliance/plugin-contract.git#v0.0.0-beta",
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

  test("declares 41 methods: 19 own and 22 pass-through, with 27 reads, 9 writes and 5 sends", () => {
    expect(Object.keys(manifest.methods)).toHaveLength(41)
    expect(own).toHaveLength(19)
    expect(passThrough).toHaveLength(22)
    const classes: Record<string, number> = {}
    for (const item of Object.values(manifest.methods)) classes[item.class] = (classes[item.class] ?? 0) + 1
    expect(classes).toEqual({ read: 27, write: 9, send: 5 })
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
    // The two snapshots read one Ashby tool each.
    expect(manifest.methods["tasks_list"]).toEqual({ class: "read", accounts: "optional", operations: ["get_pending_tasks"] })
    expect(manifest.methods["pipeline_read"]).toEqual({ class: "read", accounts: "optional", operations: ["get_job_pipeline", "filter_records"] })
    // Each typed write is a plan and its commit; the commit names no account, because its plan records one.
    expect(manifest.methods["plan_note"]).toEqual({ class: "read", accounts: "optional", plans: true, operations: ["add_note_to_candidate"] })
    expect(manifest.methods["commit_note"]).toEqual({ class: "write", accounts: "none", commits: "plan_note", operations: ["add_note_to_candidate"] })
    expect(manifest.methods["plan_stage_change"]).toEqual({
      class: "read",
      accounts: "optional",
      plans: true,
      operations: ["change_application_stage"],
    })
    expect(manifest.methods["commit_stage_change"]).toEqual({
      class: "send",
      accounts: "none",
      commits: "plan_stage_change",
      operations: ["change_application_stage"],
    })
    expect(manifest.methods["plan_candidate_create"]).toEqual({ class: "read", accounts: "optional", plans: true, operations: ["create_candidate"] })
    expect(manifest.methods["commit_candidate_create"]).toEqual({
      class: "write",
      accounts: "none",
      commits: "plan_candidate_create",
      operations: ["create_candidate"],
    })
    expect(manifest.methods["plan_candidate_consider"]).toEqual({
      class: "read",
      accounts: "optional",
      plans: true,
      operations: ["consider_candidate_for_job"],
    })
    expect(manifest.methods["commit_candidate_consider"]).toEqual({
      class: "send",
      accounts: "none",
      commits: "plan_candidate_consider",
      operations: ["consider_candidate_for_job"],
    })
    // Revoking is a local write, so it narrows the access setting to an ask of its own, and its commit takes only the
    // planId its plan answered.
    expect(manifest.methods["plan_revoke"]).toEqual({ class: "read", accounts: "optional", plans: true })
    expect(manifest.methods["revoke"]).toEqual({ class: "write", accounts: "none", commits: "plan_revoke", effect: "ask" })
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

  test("carries no agent or pinned key, one plans/commits pair per own write, and only revoke narrows access", () => {
    for (const [method, item] of Object.entries(manifest.methods)) {
      for (const key of Object.keys(item))
        expect({ method, key, allowed: ["class", "accounts", "operations", "plans", "commits", "effect"].includes(key) }).toEqual({
          method,
          key,
          allowed: true,
        })
      expect(item).not.toHaveProperty("agent")
      expect(item).not.toHaveProperty("pinned")
    }
    const pairs = Object.entries(manifest.methods).flatMap(([method, item]) => (item.commits === undefined ? [] : [[method, item.commits]]))
    expect(pairs).toEqual([
      ["submit_scorecard", "plan_scorecard"],
      ["commit_note", "plan_note"],
      ["commit_stage_change", "plan_stage_change"],
      ["commit_candidate_create", "plan_candidate_create"],
      ["commit_candidate_consider", "plan_candidate_consider"],
      ["revoke", "plan_revoke"],
    ])
    const narrowed = Object.entries(manifest.methods).filter(([, item]) => item.effect !== undefined)
    expect(narrowed.map(([method, item]) => [method, item.effect])).toEqual([["revoke", "ask"]])
  })

  test("declares a scorecard action for the plan and commit it already had, and one action per typed write", () => {
    expect(manifest.actions.map((action) => action.id)).toEqual([
      "ashby.scorecard",
      "ashby.note",
      "ashby.stage-change",
      "ashby.candidate-create",
      "ashby.candidate-consider",
      "ashby.revoke",
    ])
    const byId = Object.fromEntries(manifest.actions.map((action) => [action.id, action]))
    // The scorecard is a notify: Ashby records the scorecard for the hiring team to read.
    expect(byId["ashby.scorecard"]).toMatchObject({ effect: "notify", preview: "plan_scorecard", commit: "submit_scorecard" })
    expect(byId["ashby.note"]).toMatchObject({ effect: "local", preview: "plan_note", commit: "commit_note" })
    expect(byId["ashby.stage-change"]).toMatchObject({ effect: "notify", preview: "plan_stage_change", commit: "commit_stage_change" })
    expect(byId["ashby.candidate-create"]).toMatchObject({ effect: "local", preview: "plan_candidate_create", commit: "commit_candidate_create" })
    expect(byId["ashby.candidate-consider"]).toMatchObject({ effect: "notify", preview: "plan_candidate_consider", commit: "commit_candidate_consider" })
    expect(byId["ashby.revoke"]).toMatchObject({ effect: "local", preview: "plan_revoke", commit: "revoke" })
    for (const action of manifest.actions) {
      expect({ action: action.id, preview: manifest.methods[action.preview]?.class }).toEqual({ action: action.id, preview: "read" })
      expect(manifest.methods[action.preview]?.plans).toBe(true)
      expect(manifest.methods[action.commit]?.commits).toBe(action.preview)
      expect(action.preview).not.toBe(action.commit)
      expect(untitledProperties(action.input, action.id)).toEqual([])
      expect(untitledProperties(action.output, action.id)).toEqual([])
    }
    // A note and a candidate act on the interviews and pipeline sources they appear in; the rest name theirs.
    expect(byId["ashby.note"]?.appliesTo).toEqual({ sources: ["ashby.interviews"] })
    expect(byId["ashby.scorecard"]?.appliesTo).toEqual({ sources: ["ashby.interviews"] })
    expect(byId["ashby.revoke"]?.appliesTo).toBeUndefined()
    for (const id of ["ashby.stage-change", "ashby.candidate-create", "ashby.candidate-consider"])
      expect(byId[id]?.appliesTo).toEqual({ sources: ["ashby.pipeline"] })
    // Every action's output is the one its commit's handler answers, so a preview and its commit describe the same
    // thing and a trust field agrees with `trust: "untrusted"` on both. A declaration adds titles; the shape is the
    // handler's own.
    for (const action of manifest.actions) {
      expect({ action: action.id, output: annotatedFree(action.output) }).toEqual({ action: action.id, output: annotatedFree(COMMIT_ANSWERS[action.commit]) })
      expect(JSON.stringify(action.output)).toContain('"trust"')
    }
    const fixture = JSON.parse(readFileSync(new URL("../../fixtures/conformance.json", import.meta.url), "utf8")) as {
      actions: { id: string; preview: { answer: { output: unknown } }; commit: { answer: unknown } }[]
    }
    for (const recorded of fixture.actions) {
      const action = byId[recorded.id]
      expect(action, recorded.id).toBeDefined()
      const compiled = inlineOutputSchema(action!.output)
      expect(compiled.problem, recorded.id).toBeUndefined()
      expect(compiled.check?.(recorded.preview.answer.output)?.ok, `${recorded.id} preview output`).toBe(true)
      expect(compiled.check?.(recorded.commit.answer)?.ok, `${recorded.id} commit output`).toBe(true)
    }
  })

  test("declares its three sources: one events feed and two snapshots", () => {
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
      {
        id: "ashby.tasks",
        kind: "snapshot",
        category: "work",
        output: "list",
        method: "tasks_list",
        input: { source: "tasks" },
        service: { id: "ashby.tasks", label: "Tasks" },
        operations: ["get_pending_tasks"],
        private: true,
        cost: { class: "free" },
        maxBytes: 65536,
      },
      {
        id: "ashby.pipeline",
        kind: "snapshot",
        category: "work",
        output: "table",
        method: "pipeline_read",
        input: { source: "pipeline" },
        service: { id: "ashby.pipeline", label: "Pipeline" },
        operations: ["get_job_pipeline", "filter_records"],
        params: {
          jobIds: {
            type: "array",
            minItems: 1,
            maxItems: 10,
            items: { type: "string", minLength: 1, maxLength: 128 },
            describe: "The Ashby job ids to count, at most ten. Leave it out and the source finds up to ten active jobs itself.",
          },
        },
        private: true,
        cost: { class: "free" },
        maxBytes: 65536,
      },
    ])
    expect(manifest.sources[0]).not.toHaveProperty("scope")
    expect(manifest.sources[0]).not.toHaveProperty("thumbnails")
    // Each snapshot's method declares the operations its source does, so a collector's grant covers the read.
    for (const source of manifest.sources) {
      if (source.kind !== "snapshot") continue
      const method = manifest.methods[source.method]
      for (const operation of source.operations ?? []) expect(method?.operations).toContain(operation)
    }
    // A commit takes only its planId, so every commit names no account; the account is its plan's own.
    for (const [method, item] of Object.entries(manifest.methods)) {
      if (item.commits === undefined) continue
      expect({ method, accounts: item.accounts }).toEqual({ method, accounts: "none" })
    }
    // The pipeline's own read declares the discovery it makes, so a grant to the source covers filter_records too.
    expect(manifest.methods["pipeline_read"]?.operations).toEqual(["get_job_pipeline", "filter_records"])
  })

  test("declares one bus event: the scorecard commit changes the interviews source", () => {
    expect(manifest.events).toEqual({ changed: {} })
  })
})
