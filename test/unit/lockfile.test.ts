/**
 * GHSA-ghv9-86vm-4v8m covers cross-spawn below 7.1.0: a Windows process that spawns a batch file can carry a command.
 * Every release of `@opencode/util` 2.4.x pins 7.0.6, so `package.json` overrides it to 7.1.2, and this guard reads the
 * lockfile a fresh `npm ci` installs from: no resolution, top-level or nested, may fall below the advisory's floor.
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
function resolved(name: string, packages: Lockfile["packages"] = lock.packages): string[] {
  const suffix = `node_modules/${name}`
  return Object.entries(packages)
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
