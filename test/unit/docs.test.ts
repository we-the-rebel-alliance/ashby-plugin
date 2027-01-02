/**
 * Install docs name one release: `#v<the installed version>`. A concrete tag that is not the release being prepared is
 * a drift finding, and an untagged install (`#master`) is refused. The generated sections are the kit's; this guard is
 * the install spec's. The README's sections and the docs site are the repository style's.
 */
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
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
  "docs/guides/submitting-a-scorecard.md",
  "CONTRIBUTING.md",
  "AGENTS.md",
]

const SECTIONS = ["What it does", "Contract", "Highlights", "30-second start", "Documentation", "Capabilities", "Errors", "Development", "Release", "Licence"]
const CONTRACT = ["For", "Not for", "Publishes", "Consumes", "Run by"]
const CONTRACT_PAGE = "docs/reference/contract.md"
const SITE = ["mkdocs.yml", "docs/index.md", "docs/requirements.txt", "docs/stylesheets/extra.css"]
const REUSABLE = "we-the-rebel-alliance/.github/.github/workflows"
// The plugin CI follows `.github`'s protected `master`; the repository check v2 and the release workflow pin the
// commit this repository reviewed, because a release tag cuts a release.
const REUSABLE_REF = "master"
const REPOSITORY_CHECK_PIN = "1d5cdcc4ce63e6419b3a53ed2f0ce13aa1f173d1"
const RELEASE_PIN = "676c58ee37ae4d3661ffca68150f37bfe84adabc"
const root = fileURLToPath(new URL("../../", import.meta.url))
const FONT_FACES = {
  openmono: ["OpenMono-Regular.woff2", "OpenMono-Italic.woff2", "OpenMono-SemiBold.woff2", "OpenMono-Bold.woff2"],
  inter: ["InterVariable.woff2", "InterVariable-Italic.woff2"],
} as const
const FONT_HOST = /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net|font[s]ource/
const FONT_PACKAGE = /@font[s]ource|typeface-|font[s]ource-/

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
  readonly "runs-on"?: string | ReadonlyArray<string>
  readonly if?: string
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
  test("name v0.0.13 and carry no placeholder or untagged install", () => {
    expect(version).toBe("0.0.13")
    for (const file of DOCS) {
      const body = text(file)
      expect({ file, untagged: /ashby-plugin#(?:master|main)\b/.test(body) }).toEqual({ file, untagged: false })
      expect({ file, placeholder: /ashby-plugin#<release-tag>/.test(body) }).toEqual({ file, placeholder: false })
    }
  })

  test("README carries the install command at v0.0.13", () => {
    const readme = text("README.md")
    expect(readme).toContain("opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.13")
  })

  test("the installation page carries the config example at v0.0.13", () => {
    const installation = text("docs/getting-started/installation.md")
    expect(installation).toContain('"package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.13"')
  })
})

describe("repository style", () => {
  test("README carries the standard sections, in order", () => {
    const heads = [...text("README.md").matchAll(/^## (.+)$/gm)].map((match) => match[1]!.trim())
    expect(heads).toEqual(SECTIONS)
  })

  test("README links the scorecard guide, and the site builds it", () => {
    const readme = text("README.md")
    expect(readme).not.toContain("## Submitting a scorecard")
    expect(readme).toContain("[Submitting a scorecard](docs/guides/submitting-a-scorecard.md)")
    expect(text("mkdocs.yml")).toContain("Submitting a scorecard: guides/submitting-a-scorecard.md")
    expect(text("docs/guides/submitting-a-scorecard.md")).toContain("ashby.scorecard")
  })

  test("docs and skills cover every source and action without stale forced-ask wording", () => {
    const pages = [
      "README.md",
      ...readdirSync(`${root}docs`, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".md"))
        .map((file) => `docs/${file}`),
      ...readdirSync(`${root}skills`, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(".md"))
        .map((file) => `skills/${file}`),
    ]
    const all = pages.map((file) => text(file)).join("\n")
    const skills = pages
      .filter((file) => file.startsWith("skills/"))
      .map((file) => text(file))
      .join("\n")
    for (const source of ["ashby.interviews", "ashby.tasks", "ashby.pipeline", "ashby.candidates", "ashby.jobs", "ashby.feedback-forms"]) {
      expect(all, source).toContain(source)
      expect(skills, source).toContain(source)
    }
    for (const action of [
      "ashby.scorecard",
      "ashby.note",
      "ashby.stage-change",
      "ashby.candidate-create",
      "ashby.candidate-consider",
      "ashby.revoke",
      "ashby.ai-screening-create",
      "ashby.ai-screening-version",
      "ashby.ai-screening-update",
      "ashby.mcp-feedback",
    ]) {
      expect(all, action).toContain(action)
      expect(skills, action).toContain(action)
    }
    for (const page of pages) {
      const body = text(page)
      expect({ page, stale: /\b(?:asks|prompts) before every\b|effect:\s*"ask"/.test(body) }).toEqual({ page, stale: false })
    }
    expect(all).toContain('options.access: "all"')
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

  test("the site carries both faces, pins every face, and asks no font host", () => {
    const stylesheet = text("docs/stylesheets/extra.css")
    expect(text("docs/fonts/openmono/ATTRIBUTION.md")).toContain("anomalyco/openmono")
    for (const [directory, faces] of Object.entries(FONT_FACES)) {
      const attribution = text(`docs/fonts/${directory}/ATTRIBUTION.md`)
      expect(existsSync(new URL(`../../docs/fonts/${directory}/OFL.txt`, import.meta.url))).toBe(true)
      for (const face of faces) {
        const digest = createHash("sha256")
          .update(readFileSync(new URL(`../../docs/fonts/${directory}/${face}`, import.meta.url)))
          .digest("hex")
        const row = attribution.split("\n").find((line) => line.startsWith(`| \`${face}\` |`))
        expect({ face, pinned: row?.includes(`\`${digest}\``) }).toEqual({ face, pinned: true })
        expect(stylesheet).toContain(`url("../fonts/${directory}/${face}")`)
      }
    }
    expect(text("docs/fonts/inter/ATTRIBUTION.md")).toContain("Inter 4.1")
    expect(text("docs/fonts/openmono/ATTRIBUTION.md")).toContain("OpenMono")
    expect(text("mkdocs.yml")).toMatch(/^ {2}font: false$/m)
    expect(text("mkdocs.yml")).not.toContain("code: JetBrains Mono")
    expect(stylesheet.match(/@font-face/g)).toHaveLength(6)
    expect(stylesheet).toContain('--md-code-font: "OpenMono"')
    expect(stylesheet).toContain('--md-text-font: "Inter"')
    expect(stylesheet).toContain('font-feature-settings: "kern", "calt"')

    const docs = readdirSync(`${root}docs`, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(md|css|ya?ml|html|js)$/.test(file))
      .map((file) => text(`docs/${file}`))
    for (const body of [...docs, text("mkdocs.yml"), text("package.json")]) {
      expect(body).not.toMatch(FONT_HOST)
      expect(body).not.toMatch(FONT_PACKAGE)
    }
  })

  test("CI calls the org's reusable plugin workflow, pinned, and ci needs every job", () => {
    const ci = text(".github/workflows/ci.yml")
    // The calling job is not `ci`: a called workflow reports its checks as `<caller> / <callee>`, and the branch rule
    // requires a check named exactly `ci`.
    expect(jobs(".github/workflows/ci.yml")["plugin"]?.uses).toBe(`${REUSABLE}/reusable-plugin-ci.yml@${REUSABLE_REF}`)
    expect(jobs(".github/workflows/ci.yml")["plugin"]?.with).toEqual({ runner: "boxd-public", install: true, "opencode-version": "2.6.7" })
    // `pack` is the one step of the old `check` script the reusable workflow does not run. `docs`, `actionlint`,
    // `brand` and `repo-check` are the repository's own checks and the organisation's standards, and the `ci`
    // aggregate needs every one.
    expect(stepScripts(".github/workflows/ci.yml")).toContain("npm run test:pack")
    expect(jobs(".github/workflows/ci.yml")["repo-check"]?.uses).toBe(
      `${REUSABLE}/reusable-repository-check-v2.yml@${REPOSITORY_CHECK_PIN}`,
    )
    expect(jobs(".github/workflows/ci.yml")["repo-check"]?.with).toEqual({
      runner: "boxd-public",
      kind: "plugin",
      scripts_ref: REPOSITORY_CHECK_PIN,
      check_site_assets: true,
      check_llms: true,
    })
    expect(jobs(".github/workflows/ci.yml")["ci"]?.needs).toEqual(["plugin", "pack", "docs", "actionlint", "brand", "repo-check"])
    expect(ci).toMatch(/^ {2}ci:\n {4}name: ci\n {4}if: always\(\)$/m)
    expect(ci).toMatch(/^on:\n {2}pull_request:\n {2}push:\n {4}branches:\n {6}- master\n {2}merge_group:$/m)
    expect(ci).toMatch(/^ {2}group: ci-\$\{\{ github\.workflow \}\}-\$\{\{ github\.ref \}\}$/m)
    expect(ci).toMatch(/^ {2}cancel-in-progress: \$\{\{ github\.ref != 'refs\/heads\/master' \}\}$/m)
  })

  test("the CI docs job and the Pages build prove the faces, and the publish is held to master", () => {
    expect(jobs(".github/workflows/ci.yml")["docs"]?.["runs-on"]).toBe("boxd-public")
    const ciScripts = stepScripts(".github/workflows/ci.yml").join("\n")
    expect(ciScripts).toContain("mkdocs build --strict --site-dir")
    expect(ciScripts).toContain("$SITE/fonts/openmono/")
    expect(ciScripts).toContain("$SITE/fonts/inter/")
    expect(ciScripts).toContain('--md-code-font: "OpenMono"')
    expect(ciScripts).toContain('--md-text-font: "Inter"')
    expect(ciScripts).toContain("use\\.typekit\\.net|fonts\\.bunny\\.net|font[s]ource")

    const docs = jobs(".github/workflows/docs.yml")
    expect(docs["build"]?.["runs-on"]).toBe("boxd-public")
    expect(docs["build"]?.permissions).toEqual({ contents: "read", pages: "write" })
    expect(stepScripts(".github/workflows/docs.yml")).toContain(
      "python3 -m venv .venv && .venv/bin/pip install -r docs/requirements.txt && .venv/bin/mkdocs build --strict",
    )
    expect(docs["deploy"]?.["runs-on"]).toBe("boxd-public")
    expect(docs["deploy"]?.if).toBe("github.event_name == 'push' && github.ref == 'refs/heads/master'")
    expect(docs["deploy"]?.permissions).toEqual({ pages: "write", "id-token": "write" })
    const workflow = text(".github/workflows/docs.yml")
    expect(workflow).toMatch(/uses: actions\/deploy-pages@[0-9a-f]{40}/)
    expect(workflow).toContain('--md-code-font: "OpenMono"')
    expect(workflow).toContain('--md-text-font: "Inter"')
    expect(workflow).toContain("use\\.typekit\\.net|fonts\\.bunny\\.net|font[s]ource")
    expect(workflow).toMatch(/^on:\n {2}push:\n {4}branches:\n {6}- master\n {2}workflow_dispatch:$/m)
  })

  test("actionlint knows the org's runner labels, and the brand job proves and runs the guard", () => {
    const actionlint = text(".github/actionlint.yaml")
    for (const label of ["boxd", "boxd-public", "boxd-windows", "boxd-deploy"]) expect(actionlint).toContain(label)
    expect(text(".github/workflows/ci.yml")).toContain("actionlint -color")
    const brand = jobs(".github/workflows/ci.yml")["brand"]
    expect(brand?.["runs-on"]).toBe("boxd-public")
    const runs = (brand?.steps ?? []).flatMap((step) => (typeof step.run === "string" ? [step.run] : []))
    expect(runs).toEqual(["bash scripts/brand-guard.sh --self-test", "bash scripts/brand-guard.sh"])
    expect(() => execFileSync("bash", ["scripts/brand-guard.sh", "--self-test"], { cwd: root, stdio: "pipe" })).not.toThrow()
    expect(() => execFileSync("bash", ["scripts/brand-guard.sh"], { cwd: root, stdio: "pipe" })).not.toThrow()
  })

  test("the release workflow calls the org's reusable plugin release, pinned, with contents: write", () => {
    expect(jobs(".github/workflows/release.yml")["release"]?.uses).toBe(`${REUSABLE}/reusable-plugin-release.yml@${RELEASE_PIN}`)
    expect(jobs(".github/workflows/release.yml")["release"]?.with).toEqual({ runner: "boxd-public" })
    expect(jobs(".github/workflows/release.yml")["release"]?.permissions).toEqual({ contents: "write" })
  })

  test("the changelog's first section is the version the package resets to", () => {
    const changelog = text("CHANGELOG.md")
    expect(changelog).toMatch(new RegExp(`^## \\[${version.replaceAll(".", "\\.")}\\] - \\d{4}-\\d{2}-\\d{2}$`, "m"))
    expect(changelog).not.toMatch(/^## 0\.0\.[12]\b/m)
  })

  test("every page that names the contract pin names the tag or commit it is installed at", () => {
    // One truth: `package.json` carries the tag (or commit SHA while pre-tag), `package-lock.json` the commit npm
    // resolved from it, and the pages repeat them. A page left at an older pin is a second truth, so this guard reads
    // them together.
    const pin = /plugin-contract\.git#(v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?|[0-9a-f]{40})/.exec(text("package.json"))?.[1]
    const lockMatch =
      /"node_modules\/@we-the-rebel-alliance\/plugin-contract":\s*\{[^}]*?"version":\s*"([^"]+)"[^}]*?"resolved":\s*"git\+https:\/\/[^"]*#([0-9a-f]{40})"/.exec(
        text("package-lock.json"),
      )
    const contractVersion = lockMatch?.[1]
    const resolved = lockMatch?.[2]
    expect(pin).toMatch(/^(?:v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?|[0-9a-f]{40})$/)
    expect(resolved).toMatch(/^[0-9a-f]{40}$/)
    expect(contractVersion).toBeTruthy()
    const tag = pin!.startsWith("v") ? pin! : `v${contractVersion!}`
    for (const file of ["README.md", "docs/reference/contract.md", "CONTRIBUTING.md"]) {
      expect({ file, tag: text(file).includes(tag) }).toEqual({ file, tag: true })
      expect({ file, commit: text(file).includes(resolved!) }).toEqual({ file, commit: true })
    }
    expect(text("docs/getting-started/installation.md")).toContain(tag)
    if (pin!.startsWith("v")) {
      expect(text("CHANGELOG.md")).toContain(pin!)
      expect(text("CHANGELOG.md")).toContain(resolved!)
    } else {
      expect(pin).toBe(resolved)
    }
    expect(text("NOTICE")).toContain(`## @we-the-rebel-alliance/plugin-contract ${contractVersion!} (MIT)`)
    expect(text("test/unit/manifest.test.ts")).toContain(pin!)
  })
})
