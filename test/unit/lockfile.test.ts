/**
 * GHSA-ghv9-86vm-4v8m covers cross-spawn below 7.1.0: a Windows process that spawns a batch file can carry a command.
 * A dependency may still ask for an older range, such as `^7.0.5`, so `package.json` overrides it to 7.1.2, and this
 * guard reads the lockfile a fresh `npm ci` installs from: no resolution, top-level or nested, may fall below the
 * advisory's floor.
 */
import { readFileSync } from "node:fs"
import { describe, expect, test } from "vitest"

const text = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")

/** The advisory's lowest release that carries the fix, GHSA-ghv9-86vm-4v8m. */
const FLOOR = "7.1.0"

interface Lockfile {
  readonly packages: Readonly<Record<string, { readonly version?: string }>>
}

const lock = JSON.parse(text("package-lock.json")) as Lockfile

/** Every version the lockfile resolves for a package, top-level or nested under another one. */
function resolved(name: string): string[] {
  const suffix = `node_modules/${name}`
  return Object.entries(lock.packages)
    .filter(([path]) => path === suffix || path.endsWith(`/${suffix}`))
    .map(([, entry]) => entry.version ?? "")
}

/** A version's three numeric parts, or undefined for one that is not a plain release, such as a prerelease. */
function release(version: string): [number, number, number] | undefined {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : undefined
}

/** Whether a version is at least a floor: a prerelease of the floor itself sorts below it. */
function atLeast(version: string, floor: string): boolean {
  const parts = release(version)
  const target = release(floor)
  if (!parts || !target) return false
  const [major, minor, patch] = parts
  const [floorMajor, floorMinor, floorPatch] = target
  if (major !== floorMajor) return major > floorMajor
  if (minor !== floorMinor) return minor > floorMinor
  return patch >= floorPatch
}

describe("the lockfile's cross-spawn", () => {
  test("resolves no entry below the advisory's floor", () => {
    expect(resolved("cross-spawn").filter((version) => !atLeast(version, FLOOR))).toEqual([])
  })

  test("a lower resolution is reported", () => {
    expect(atLeast("7.0.6", FLOOR)).toBe(false)
    expect(atLeast("7.1.0-rc.1", FLOOR)).toBe(false)
    expect(atLeast("7.1.0", FLOOR)).toBe(true)
    expect(atLeast("8.0.0", FLOOR)).toBe(true)
  })
})

/** The contract's entry in the lockfile: its resolved source, its version, and the tag `package.json` names. */
interface ContractEntry {
  readonly version?: string
  readonly resolved?: string
}

const contract = (lock.packages["node_modules/@we-the-rebel-alliance/plugin-contract"] ?? {}) as ContractEntry

describe("the lockfile's contract resolution", () => {
  const manifest = JSON.parse(text("package.json")) as {
    readonly devDependencies: Readonly<Record<string, string>>
  }
  const spec = manifest.devDependencies["@we-the-rebel-alliance/plugin-contract"] ?? ""

  test("resolves the contract over git+https, at the tag or commit package.json names and one 40-hex commit", () => {
    // A runner has no SSH key, so the lockfile must not resolve through `git+ssh://`; it must name the pin's commit.
    expect(contract.resolved).toMatch(/^git\+https:\/\/github\.com\/we-the-rebel-alliance\/plugin-contract\.git#[0-9a-f]{40}$/)
    const ref = /#(v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?|[0-9a-f]{40})$/.exec(spec)?.[1]
    expect(ref).toMatch(/^(?:v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?|[0-9a-f]{40})$/)
    expect(spec).toBe(`git+https://github.com/we-the-rebel-alliance/plugin-contract.git#${ref}`)
    if (ref!.startsWith("v")) {
      expect(contract.version).toBe(ref!.slice(1))
    } else {
      expect(contract.resolved).toBe(`git+https://github.com/we-the-rebel-alliance/plugin-contract.git#${ref}`)
      expect(contract.version).toBe("0.0.0-beta.5")
    }
  })

  test("an ssh resolution or a version that disagrees with its tag is reported", () => {
    const resolvedOver = (entry: ContractEntry) => /^git\+https:\/\/[^#]+#[0-9a-f]{40}$/.test(entry.resolved ?? "")
    expect(resolvedOver({ resolved: "git+ssh://git@github.com/we-the-rebel-alliance/plugin-contract.git#ae5b758c92cc6652d8738ce130b766026cfbbabd" })).toBe(
      false,
    )
    expect(resolvedOver({ resolved: "git+https://github.com/we-the-rebel-alliance/plugin-contract.git#ae5b758c92cc6652d8738ce130b766026cfbbabd" })).toBe(true)
    expect(resolvedOver({ resolved: "git+https://github.com/we-the-rebel-alliance/plugin-contract.git#v0.4.1" })).toBe(false)
  })
})
