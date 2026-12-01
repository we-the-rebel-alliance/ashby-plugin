/**
 * Install docs name one release: `#v<the installed version>`. A concrete tag that is not the release being prepared is
 * a drift finding, and an untagged install (`#master`) is refused. The generated sections are the kit's; this guard is
 * the install spec's. The README's sections and the docs site are the repository style's.
 */
import { execFileSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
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

const text = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")

/** One job's block, from its `  <name>:` line to the next job's, so the guard must be that job's own `if:`. */
const job = (workflow: string, name: string) => {
  const lines = workflow.split("\n")
  const start = lines.indexOf(`  ${name}:`)
  if (start === -1) return ""
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => /^ {2}[\w-]+:/.test(line))
  return [lines[start]!, ...(end === -1 ? rest : rest.slice(0, end))].join("\n")
}

interface Step {
  readonly run?: unknown
}

interface Workflow {
  readonly jobs?: Readonly<Record<string, { readonly steps?: ReadonlyArray<Step> }>>
}

const workflow = (path: string): Workflow => parse(text(path), { logLevel: "error" }) as Workflow

/** The `run` scripts of a workflow's steps, in order across its jobs. */
function stepScripts(path: string): string[] {
  return Object.values(workflow(path).jobs ?? {}).flatMap((entry) => (entry.steps ?? []).map((step) => (typeof step.run === "string" ? step.run : "")))
}

/** The first step script and trimmed line that match the pattern, with the script's place in the workflow. */
function findLine(path: string, pattern: RegExp): { readonly at: number; readonly line: string } | undefined {
  const scripts = stepScripts(path)
  for (const [at, script] of scripts.entries()) {
    for (const line of script.split("\n")) {
      if (pattern.test(line.trim())) return { at, line: line.trim() }
    }
  }
  return undefined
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

  test("CI builds the docs on boxd-public, and ci needs the docs job", () => {
    const ci = text(".github/workflows/ci.yml")
    expect(ci).toMatch(/\n {2}docs:\n[\s\S]*runs-on: boxd-public\n[\s\S]*mkdocs build --strict/)
    expect(ci).toMatch(/\n {2}ci:\n[\s\S]*needs: docs/)
  })

  test("the Pages deploy runs only on a push to master, and the build still runs on every trigger", () => {
    const workflow = text(".github/workflows/docs.yml")
    const deploy = job(workflow, "deploy")
    expect(deploy).toContain("actions/deploy-pages@")
    expect(deploy).toMatch(/^ {4}if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/master'$/m)
    const build = job(workflow, "build")
    expect(build).toContain("mkdocs build --strict")
    expect(build).not.toMatch(/^ {4}if:/m)
  })
})

describe("release workflow", () => {
  test("the Release's SHA256SUMS names bare files, so sha256sum -c passes on a download", () => {
    const write = findLine(".github/workflows/release.yml", /sha256sum\b.*> .*SHA256SUMS\)?$/)
    expect(write, "release.yml writes no SHA256SUMS").toBeDefined()
    expect(write?.line, "release.yml writes SHA256SUMS with a folder in each name").toBe("(cd release && sha256sum ./*.tgz ./conformance.json > SHA256SUMS)")
    const check = findLine(".github/workflows/release.yml", /sha256sum -c SHA256SUMS\)?$/)
    expect(check, "release.yml does not check SHA256SUMS").toBeDefined()
    expect(check?.line, "release.yml checks SHA256SUMS somewhere else").toBe("(cd release && sha256sum -c SHA256SUMS)")
    expect(check!.at, "release.yml checks SHA256SUMS before it writes them").toBeGreaterThan(write!.at)

    const directory = mkdtempSync(join(tmpdir(), "release-sums-"))
    const download = mkdtempSync(join(tmpdir(), "release-download-"))
    try {
      mkdirSync(join(directory, "release"))
      writeFileSync(join(directory, "release", "example-0.0.0.tgz"), "the tarball")
      writeFileSync(join(directory, "release", "conformance.json"), "{}\n")
      execFileSync("bash", ["-c", `set -euo pipefail\n${write!.line}\n${check!.line}`], {
        cwd: directory,
        stdio: "pipe",
      })
      const sums = readFileSync(join(directory, "release", "SHA256SUMS"), "utf8")
        .trim()
        .split("\n")
      expect(sums.length, "SHA256SUMS does not name both release files").toBe(2)
      for (const line of sums) {
        const name = line.split(/\s+/).slice(1).join(" ")
        expect(name, `SHA256SUMS names ${name}, not a file beside it`).toMatch(/^\.\/[^/]+$/)
      }
      for (const file of ["example-0.0.0.tgz", "conformance.json", "SHA256SUMS"]) {
        copyFileSync(join(directory, "release", file), join(download, file))
      }
      execFileSync("sha256sum", ["-c", "SHA256SUMS"], { cwd: download, stdio: "pipe" })
    } finally {
      rmSync(directory, { recursive: true, force: true })
      rmSync(download, { recursive: true, force: true })
    }
  })
})
