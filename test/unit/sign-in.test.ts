/**
 * Host-owned sign-in screens: the production sidecar is neutral, requested scopes are shown at review, verified
 * granted scopes alone are shown after a connected observation, unknown scopes stay visible and escaped, and a
 * wrong account, workspace or revoked observation fails closed. Alternate brands live only in the fixture.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { indexPresentation } from "@we-the-rebel-alliance/plugin-contract/kit"
import { connectionCard, connectionPage, connectionView, parsePresentation } from "@we-the-rebel-alliance/plugin-contract/presentation"
import { describe, expect, test } from "vitest"
import { manifest } from "../../src/manifest.ts"

const root = fileURLToPath(new URL("../..", import.meta.url))
const fixture = JSON.parse(readFileSync(join(root, "fixtures", "sign-in.json"), "utf8")) as {
  readonly presentation: string
  readonly providerIcon: string
  readonly brands: Readonly<Record<string, { readonly name: string; readonly accent?: string } | null>>
  readonly cases: readonly {
    readonly name: string
    readonly brand: string
    readonly input: Readonly<Record<string, unknown>>
    readonly expect: {
      readonly stage: string
      readonly provider: string
      readonly title: string
      readonly body: string
      readonly access: readonly { readonly scope: string; readonly description: string }[]
      readonly accountLabel?: string
      readonly account?: string
    }
    readonly page: { readonly contains: readonly string[]; readonly excludes: readonly string[] }
  }[]
}

const indexed = indexPresentation(root)
const providerIcon = `data:image/png;base64,${readFileSync(join(root, fixture.providerIcon)).toString("base64")}`
const brandNames = Object.values(fixture.brands)
  .filter((brand): brand is { readonly name: string; readonly accent?: string } => brand !== null)
  .map((brand) => brand.name)

describe("the connection sidecar", () => {
  test("stays neutral, matches the manifest, and records the genuine administrator prerequisite", () => {
    const raw = readFileSync(join(root, fixture.presentation), "utf8")
    expect(indexed.presentation).toEqual(parsePresentation(JSON.parse(raw), manifest))
    expect(indexed.presentation.provider).toEqual({ id: "ashby", label: "Ashby" })
    expect(indexed.presentation.connection?.setup).toEqual({ kind: "provider_registration", audience: "admin" })
    // No deployment brand lives in the production sidecar.
    for (const brand of brandNames) expect(raw).not.toContain(brand)
    expect(indexed.artwork.length).toBeGreaterThanOrEqual(1)
  })

  test("has a screen fixture for every case the host flow needs", () => {
    const names = fixture.cases.map((entry) => entry.name)
    expect(names).toEqual(
      expect.arrayContaining([
        "neutral review shows the requested scopes, including an unfamiliar one verbatim",
        "alternate brand Hiring Desk on review",
        "alternate brand Talent Room while waiting shows no scopes",
        "callback received is still verification pending",
        "a callback without a fresh matching observation stays verifying",
        "connected shows only the verified granted scopes, not the requested superset",
        "wrong account alias fails closed and shows no access",
        "wrong workspace fails closed and shows no access",
        "revoked account observation is not shown as connected",
        "cancelled attempt returns to review",
        "expired attempt returns to review",
        "failed attempt fails closed",
        "unavailable flow asks for workspace help",
      ]),
    )
    expect(fixture.brands["neutral"]).toBeNull()
    expect(brandNames).toEqual(["Hiring Desk", "Talent Room"])
  })
})

describe.each(fixture.cases.map((entry) => [entry.name, entry] as const))("%s", (_name, entry) => {
  test("renders the expected view and passive escaped page", () => {
    const brand = fixture.brands[entry.brand]
    const input = {
      presentation: indexed.presentation,
      providerIcon,
      ...entry.input,
      ...(brand === null || brand === undefined ? {} : { brand }),
    }
    const view = connectionView(input as never)
    expect(view).toMatchObject(entry.expect)
    if (view.stage !== "review" && view.stage !== "connected") expect(view.access).toEqual([])
    if (entry.expect.account === undefined) expect(view).not.toHaveProperty("account")

    // A neutral page names no deployment brand; an alternate-brand page carries only its own brand.
    const text = JSON.stringify(view)
    if (brand === null || brand === undefined) {
      for (const other of brandNames) expect(text).not.toContain(other)
    } else {
      expect(text).not.toContain(brandNames.find((other) => other !== brand.name) ?? "")
    }

    const html = connectionPage(input as never)
    for (const expected of entry.page.contains) expect(html).toContain(expected)
    for (const excluded of entry.page.excludes) expect(html).not.toContain(excluded)
    // The passive page has no scripts, forms or remote fetches. An embeddable card adds an optional host button only
    // when the rendered view still matches the requested stage.
    expect(html).not.toMatch(/<script|<form|https?:\/\//i)
    const card = connectionCard(input as never, "Continue")
    if (view.stage === entry.input["stage"]) expect(card).toContain('type="button"')
    else expect(card).not.toContain('type="button"')
    if (brand !== null && brand !== undefined) {
      expect(html).toContain(brand.name)
      if (brand.accent !== undefined) expect(html).toContain(brand.accent)
    } else {
      // Neutral page: no deployment brand appears in the page either.
      for (const other of brandNames) expect(html).not.toContain(other)
    }
  })
})
