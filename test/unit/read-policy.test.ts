/**
 * The installed manifest and the frozen v2 read policy agree on `ashby.pipeline`.
 *
 * The source publishes one exact `job_ids` set (one to ten, static, independently narrowable) because a restricted
 * read must name exact jobs. It keeps whole-source consent for the legitimate omission that discovers active jobs, and
 * binds its optional `jobIds` param to the host-verified `ashby.pipeline.jobIds` capability: omission needs no
 * capability, while naming jobs does. No local grant, wildcard or string coercion widens a grant.
 */
import { readFileSync } from "node:fs"
import { checkManifest } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { compileReadPolicySource, resolveReadPolicyParams, resolveSelection } from "@we-the-rebel-alliance/plugin-contract/read-policy"
import { describe, expect, test } from "vitest"
import { manifest } from "../../src/manifest.ts"

const PIPELINE_ID = "ashby.pipeline"
const CAPABILITY = "ashby.pipeline.jobIds"
const CONTEXT = { now: new Date("2026-12-22T10:00:00.000Z"), timeZone: "UTC", me: "mailto:ana@example.org" }

const pipeline = manifest.sources.find((source) => source.id === PIPELINE_ID)
if (pipeline === undefined) throw new Error("the manifest declares ashby.pipeline")
const compiled = compileReadPolicySource(pipeline)
if (!compiled.ok) throw new Error(compiled.failure.message)
const source = compiled.value
const scope = source.scope
const whole = { kind: "whole" } as const
const granted = { kind: "restricted", values: { job_ids: ["job-platform", "job-data", "job-platform"] } } as const
const canonicalGranted = { kind: "restricted", values: { job_ids: ["job-data", "job-platform"] } } as const

const codeOf = (result: { readonly ok: boolean; readonly failure?: { readonly code?: string } }): string | undefined =>
  result.ok ? undefined : result.failure?.code

const rawPackage = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as {
  readonly capabilities: {
    readonly sources: readonly {
      readonly id: string
      readonly params?: Record<string, Record<string, unknown>>
      readonly scope?: Record<string, unknown>
    }[]
  }
}

describe("the ashby.pipeline read policy declaration", () => {
  test("validates and compiles the installed source with exact scope and authority binding", () => {
    expect(checkManifest(manifest)).toEqual({ ok: true, value: manifest })
    expect(source.id).toBe(PIPELINE_ID)
    expect(source.private).toBe(true)
    expect(source.category).toBe("work")
    expect(source.input).toEqual({ source: "pipeline" })
    expect(source.scope).toEqual({
      describe: "Ashby jobs whose pipeline counts may be read.",
      keys: [
        {
          key: "job_ids",
          kind: "set",
          independent: true,
          dynamic: false,
          cardinality: { min: 1, max: 10 },
          describe: "Exact Ashby job ids whose pipeline counts may be read, one to ten; a read may narrow to fewer granted jobs.",
        },
      ],
    })
    expect(source.scope?.suggest).toBeUndefined()
    expect(source.params?.jobIds).toEqual({
      schema: {
        type: "array",
        minItems: 1,
        maxItems: 10,
        items: { type: "string", minLength: 1, maxLength: 128, pattern: "^[A-Za-z0-9_.:@-]{1,128}$" },
      },
      describe:
        "The exact Ashby job ids to count, one to ten. Leave it out to discover active jobs under a whole grant or inherit a granted job set; more than ten is refused.",
      binding: { kind: "authority", capability: CAPABILITY },
    })
    expect(source.params?.jobIds).not.toHaveProperty("default")
    // The fixed input has no param collision: jobIds cannot replace source, account or scope.
    expect(source.input).toEqual({ source: "pipeline" })
  })

  test("refuses a manifest or compiled source whose jobIds binding is missing", () => {
    const capabilities = JSON.parse(JSON.stringify(rawPackage.capabilities)) as {
      sources: { id: string; params?: Record<string, Record<string, unknown>> }[]
    }
    const raw = capabilities.sources.find((entry) => entry.id === PIPELINE_ID)
    expect(raw?.params?.jobIds).toBeDefined()
    delete raw!.params!.jobIds!.binding
    const checked = checkManifest(capabilities)
    expect(checked.ok).toBe(false)
    if (!checked.ok) expect(checked.problems.join("; ")).toContain("params.jobIds.binding")
    const broken = compileReadPolicySource(raw as unknown as Parameters<typeof compileReadPolicySource>[0])
    expect(broken.ok).toBe(false)
    if (!broken.ok) expect(broken.failure.code).toBe("SCHEMA_VIOLATION")
  })
})

describe("ashby.pipeline selection", () => {
  test("whole-source consent inherits on omission and is explicit about an empty object", () => {
    expect(resolveSelection(scope, whole, undefined)).toEqual({ ok: true, value: whole })
    expect(resolveSelection(scope, whole, whole)).toEqual({ ok: true, value: whole })
    expect(codeOf(resolveSelection(scope, whole, {}))).toBe("SCHEMA_VIOLATION")
    expect(codeOf(resolveSelection(scope, whole, { kind: "restricted", values: { job_ids: ["job-platform"] } }))).toBe("PERMISSION_DENIED")
    expect(codeOf(resolveSelection(scope, undefined, undefined))).toBe("SCHEMA_VIOLATION")
  })

  test("a restricted grant normalizes exact job ids and allows only a narrower granted subset", () => {
    expect(resolveSelection(scope, granted, undefined)).toEqual({ ok: true, value: canonicalGranted })
    expect(resolveSelection(scope, granted, granted)).toEqual({ ok: true, value: canonicalGranted })
    expect(resolveSelection(scope, granted, { kind: "restricted", values: { job_ids: ["job-platform"] } })).toEqual({
      ok: true,
      value: { kind: "restricted", values: { job_ids: ["job-platform"] } },
    })
    expect(codeOf(resolveSelection(scope, granted, { kind: "restricted", values: { job_ids: ["job-data", "job-other"] } }))).toBe("PERMISSION_DENIED")
    expect(codeOf(resolveSelection(scope, granted, whole))).toBe("PERMISSION_DENIED")
  })

  test("refuses empty, scalar, unknown, missing and oversized selections", () => {
    expect(codeOf(resolveSelection(scope, { kind: "restricted", values: {} }, undefined))).toBe("SCHEMA_VIOLATION")
    expect(codeOf(resolveSelection(scope, granted, { kind: "restricted", values: {} }))).toBe("SCHEMA_VIOLATION")
    expect(codeOf(resolveSelection(scope, { kind: "restricted", values: { job_ids: [] } }, undefined))).toBe("SCHEMA_VIOLATION")
    expect(codeOf(resolveSelection(scope, { kind: "restricted", values: { job_ids: "job-platform" } }, undefined))).toBe("SCHEMA_VIOLATION")
    expect(codeOf(resolveSelection(scope, { kind: "restricted", values: { job_ids: ["job-platform"], extra: ["x"] } }, undefined))).toBe("SCHEMA_VIOLATION")
    expect(
      codeOf(resolveSelection(scope, { kind: "restricted", values: { job_ids: Array.from({ length: 11 }, (_, index) => `job-${index}`) } }, undefined)),
    ).toBe("SCHEMA_VIOLATION")
    expect(codeOf(resolveSelection(scope, { kind: "restricted", values: { job_ids: ["job-platform"], other: ["x"] } }, undefined))).toBe("SCHEMA_VIOLATION")
    expect(codeOf(resolveSelection(scope, granted, { kind: "restricted", values: { job_ids: ["job-platform"], other: ["x"] } }))).toBe("SCHEMA_VIOLATION")
  })
})

describe("ashby.pipeline params", () => {
  test("whole-source omission is allowed, while naming jobIds needs the host-verified capability", () => {
    expect(resolveReadPolicyParams(source, whole, undefined, CONTEXT, [])).toEqual({ ok: true, value: {} })
    expect(resolveReadPolicyParams(source, whole, {}, CONTEXT, [])).toEqual({ ok: true, value: {} })
    const missing = resolveReadPolicyParams(source, whole, { jobIds: ["job-platform"] }, CONTEXT, [])
    expect(codeOf(missing)).toBe("PERMISSION_DENIED")
    expect(missing.ok ? "" : missing.failure.message).toContain(CAPABILITY)
    const authorised = { jobIds: ["job-platform"] }
    expect(resolveReadPolicyParams(source, whole, { jobIds: ["job-platform"] }, CONTEXT, [CAPABILITY], authorised)).toEqual({
      ok: true,
      value: { jobIds: ["job-platform"] },
    })
    expect(codeOf(resolveReadPolicyParams(source, whole, { jobIds: ["job-platform"] }, CONTEXT, [CAPABILITY]))).toBe("PERMISSION_DENIED")
    expect(codeOf(resolveReadPolicyParams(source, whole, { jobIds: ["job-platform"] }, CONTEXT, [CAPABILITY], { jobIds: ["job-other"] }))).toBe(
      "PERMISSION_DENIED",
    )
  })

  test("a restricted selection inherits on omission and checks the capability on a named subset", () => {
    expect(resolveReadPolicyParams(source, canonicalGranted, undefined, CONTEXT, [])).toEqual({ ok: true, value: {} })
    expect(resolveReadPolicyParams(source, canonicalGranted, { jobIds: ["job-platform"] }, CONTEXT, [])).toEqual({
      ok: false,
      failure: expect.objectContaining({ code: "PERMISSION_DENIED" }),
    })
    expect(resolveReadPolicyParams(source, canonicalGranted, { jobIds: ["job-platform"] }, CONTEXT, [CAPABILITY], { jobIds: ["job-platform"] })).toEqual({
      ok: true,
      value: { jobIds: ["job-platform"] },
    })
  })

  test("refuses malformed, empty, oversized, unknown and overlong jobIds values", () => {
    for (const params of [
      { jobIds: [] },
      {
        jobIds: [
          "job-platform",
          "job-platform",
          "job-platform",
          "job-platform",
          "job-platform",
          "job-platform",
          "job-platform",
          "job-platform",
          "job-platform",
          "job-platform",
          "job-extra",
        ],
      },
      { jobIds: "job-platform" },
      { jobIds: ["  "] },
      { jobIds: ["job/1"] },
      { jobIds: ["x".repeat(129)] },
      { jobIds: ["job-platform"], unknown: true },
    ]) {
      expect(codeOf(resolveReadPolicyParams(source, whole, params, CONTEXT, [CAPABILITY])), JSON.stringify(params)).toBe("SCHEMA_VIOLATION")
    }
  })
})
