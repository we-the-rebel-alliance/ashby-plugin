/**
 * Install docs name one release: `#v<the installed version>`. A concrete tag that is not the release being prepared is
 * a drift finding, and an untagged install (`#master`) is refused. The generated sections are the kit's; this guard is
 * the install spec's. The README's sections and the docs site are the repository style's.
 */
import { existsSync, readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"
import { parse } from "yaml"
import { version } from "../../src/manifest.ts"

const DOCS = [
  "README.md",
  "docs/index.md",
  "docs/getting-started/installation.md",
  "docs/getting-started/quickstart.md",
  "docs/configuration.md",
  "docs/accounts.md",
  "CONTRIBUTING.md",
  "AGENTS.md",
]

const SECTIONS = ["What it does", "Contract", "Highlights", "30-second start", "Documentation", "Development", "Release", "Licence"]
const CONTRACT = ["For", "Not for", "Publishes", "Consumes", "Run by"]
const CONTRACT_PAGE = "docs/reference/contract.md"
const SITE = ["mkdocs.yml", "docs/index.md", "docs/requirements.txt", "docs/stylesheets/extra.css", "docs/javascripts/mermaid-init.js"]
const REUSABLE = "we-the-rebel-alliance/.github/.github/workflows"
// The commit of we-the-rebel-alliance/.github this repository reviewed; every reusable call pins it.
const PINNED = "494b0603415be54b4028b4c33e4f64b1a3d98266"

const text = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")

interface Step {
  readonly run?: unknown
}

interface Job {
  readonly uses?: string
  readonly with?: Readonly<Record<string, unknown>>
  readonly permissions?: Readonly<Record<string, string>>
  readonly needs?: ReadonlyArray<string>
  readonly steps?: ReadonlyArray<Step>
}

interface Workflow {
  readonly jobs?: Readonly<Record<string, Job>>
}

const workflow = (path: string): Workflow => parse(text(path), { logLevel: "error" }) as Workflow

const jobs = (path: string): Readonly<Record<string, Job>> => workflow(path).jobs ?? {}

/** The `run` scripts of a workflow's steps, in order across its jobs. */
function stepScripts(path: string): string[] {
  return Object.values(jobs(path)).flatMap((entry) => (entry.steps ?? []).map((step) => (typeof step.run === "string" ? step.run : "")))
}

describe("install docs", () => {
  test("name only the release being prepared, and at least one install spec", () => {
    const tags = new Set<string>()
    for (const file of DOCS) {
      for (const match of text(file).matchAll(/#v(\d+\.\d+\.\d+)/g)) tags.add(match[1]!)
      expect({ file, untagged: /ashby-plugin#(?:master|main)\b/.test(text(file)) }).toEqual({ file, untagged: false })
    }
    expect([...tags]).toEqual([version])
  })

  test("README carries the install command at the released tag", () => {
    const readme = text("README.md")
    expect(readme).toContain(`opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v${version}`)
    expect(readme).not.toContain("#v<version>")
  })

  test("the installation page carries the config example at the released tag", () => {
    const installation = text("docs/getting-started/installation.md")
    expect(installation).toContain(`"package": "github:we-the-rebel-alliance/ashby-plugin#v${version}"`)
    expect(installation).not.toContain("#v<version>")
  })
})

describe("repository style", () => {
  test("README carries the standard sections, in order", () => {
    const heads = [...text("README.md").matchAll(/^## (.+)$/gm)].map((match) => match[1]!.trim())
    expect(heads.filter((head) => SECTIONS.includes(head))).toEqual(SECTIONS)
  })

  test("the README states its contract, and the docs site says it in full", () => {
    const contract =
      text("README.md")
        .split(/^## Contract$/m)[1]
        ?.split(/^## /m)[0] ?? ""
    for (const label of CONTRACT) {
      const line = contract.split("\n").find((candidate) => candidate.startsWith(`- **${label}:**`))
      expect({ label, line }).toEqual({ label, line: expect.stringMatching(/\*\*[^*]+:\*\* \S/) })
    }
    expect({ page: CONTRACT_PAGE, exists: existsSync(new URL(`../../${CONTRACT_PAGE}`, import.meta.url)) }).toEqual({
      page: CONTRACT_PAGE,
      exists: true,
    })
    const page = text(CONTRACT_PAGE)
    for (const label of CONTRACT) expect(page).toContain(`**${label}:**`)
    expect(text("mkdocs.yml")).toContain("- Contract: reference/contract.md")
  })

  test("the docs site is MkDocs Material, with pinned requirements", () => {
    for (const file of SITE) {
      expect({ file, exists: existsSync(new URL(`../../${file}`, import.meta.url)) }).toEqual({ file, exists: true })
    }
    expect(text("mkdocs.yml")).toContain("name: material")
    const requirements = text("docs/requirements.txt")
      .split("\n")
      .filter((line) => line.trim() !== "" && !line.startsWith("#"))
    expect(requirements.length).toBeGreaterThan(0)
    expect(requirements.every((line) => line.includes("=="))).toBe(true)
  })

  test("CI calls the org's reusable plugin workflow, pinned, and ci needs every job", () => {
    const ci = text(".github/workflows/ci.yml")
    // The calling job is not `ci`: a called workflow reports its checks as `<caller> / <callee>`, and the branch rule
    // requires a check named exactly `ci`.
    expect(jobs(".github/workflows/ci.yml")["plugin"]?.uses).toBe(`${REUSABLE}/reusable-plugin-ci.yml@${PINNED}`)
    expect(jobs(".github/workflows/ci.yml")["plugin"]?.with).toEqual({ runner: "boxd-public", install: true })
    // `pack` is the one step of the old `check` script the reusable workflow does not run.
    expect(stepScripts(".github/workflows/ci.yml")).toContain("npm run test:pack")
    expect(jobs(".github/workflows/ci.yml")["ci"]?.needs).toEqual(["plugin", "pack"])
    expect(ci).toMatch(/^ {2}ci:\n {4}name: ci\n {4}if: always\(\)$/m)
    expect(ci).toMatch(/^on:\n {2}pull_request:\n {2}push:\n {4}branches:\n {6}- master\n {2}merge_group:$/m)
    expect(ci).toMatch(/^ {2}group: ci-\$\{\{ github\.workflow \}\}-\$\{\{ github\.ref \}\}$/m)
    expect(ci).toMatch(/^ {2}cancel-in-progress: \$\{\{ github\.ref != 'refs\/heads\/master' \}\}$/m)
  })

  test("the docs workflow calls the org's reusable Pages publish, pinned, and grants what it needs", () => {
    expect(jobs(".github/workflows/docs.yml")["pages"]?.uses).toBe(`${REUSABLE}/reusable-docs-publish.yml@${PINNED}`)
    expect(jobs(".github/workflows/docs.yml")["pages"]?.with).toEqual({ runner: "boxd-public" })
    // `contents: read` too: a job-level block zeroes every scope it does not name, and the reusable workflow checks out.
    expect(jobs(".github/workflows/docs.yml")["pages"]?.permissions).toEqual({ contents: "read", pages: "write", "id-token": "write" })
    expect(text(".github/workflows/docs.yml")).toMatch(/^on:\n {2}push:\n {4}branches:\n {6}- master\n {2}workflow_dispatch:$/m)
  })

  test("the release workflow calls the org's reusable plugin release, pinned, with contents: write", () => {
    expect(jobs(".github/workflows/release.yml")["release"]?.uses).toBe(`${REUSABLE}/reusable-plugin-release.yml@${PINNED}`)
    expect(jobs(".github/workflows/release.yml")["release"]?.with).toEqual({ runner: "boxd-public" })
    expect(jobs(".github/workflows/release.yml")["release"]?.permissions).toEqual({ contents: "write" })
  })
})
