/**
 * The programmatic Ashby synthetic fixture: identity, immutable reference, strict boundaries and exact effects.
 *
 * These are direct fixture tests (not a generic `runConformance` pass): the reference is captured before the factory
 * runs, a separately loaded public factory is exercised, the trusted identity is checked, every mutating adapter is
 * compared with its declared before/after state transition and exact response, and refused calls prove full ordered
 * boundary traces, attempt counting separate from application, caller-value preservation and sibling isolation.
 */
import { appendFileSync, cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { isTrustedSyntheticFixture, type SyntheticProviderFixtureSpec, syntheticProviderFixture } from "@we-the-rebel-alliance/plugin-contract/kit"
import { describe, expect, test } from "vitest"
import {
  AI_INTERVIEWER,
  AI_VERSION,
  APPLICATION,
  CANDIDATE,
  createFixture,
  createFixtureWithControls,
  EVENT,
  FIXTURE_REFERENCE,
  FORM,
  fixtureAdapters,
  fixtureTrace,
  JOB,
  NEW_SCORECARD,
  OTHER_APPLICATION,
  OTHER_CANDIDATE,
  OTHER_JOB,
  OTHER_PERSON,
  PERSON,
  PERSONAL_API_KEY,
  PERSONAL_APPLICATION,
  PERSONAL_CREDENTIAL,
  PERSONAL_EMAIL,
  PLUGIN,
  SCORECARD_TEXT,
  WORK_API_KEY,
  WORK_CREDENTIAL,
} from "./synthetic-fixture.ts"

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

const basicAuth = (key: string): string => `Basic ${Buffer.from(`${key}:`, "utf8").toString("base64")}`

const contextFor = (
  state: Record<string, unknown>,
  alias: string | undefined,
  effects: { readonly operation: string; readonly account?: string; readonly target: string; readonly detail?: unknown }[] = [],
) => ({
  state: clone(state),
  ...(alias === undefined ? {} : { account: alias }),
  credentials: { work: WORK_CREDENTIAL, personal: PERSONAL_CREDENTIAL },
  recordEffect(effect: { readonly operation: string; readonly account?: string; readonly target: string; readonly detail?: unknown }) {
    effects.push(clone(effect))
  },
})

const frozenPublicData = (value: unknown, seen = new WeakSet<object>()): boolean => {
  if (value === null) return true
  const kind = typeof value
  if (kind === "string" || kind === "number" || kind === "boolean") return true
  if (kind !== "object") return false
  const object = value as object
  if (seen.has(object)) return true
  seen.add(object)
  if (!Object.isFrozen(object)) return false
  if (Array.isArray(value)) {
    if (Object.keys(value).length !== value.length) return false
    return Reflect.ownKeys(value).every((key) => {
      if (key === "length") return true
      if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key)) return false
      const descriptor = Object.getOwnPropertyDescriptor(value, key)
      return (
        descriptor !== undefined &&
        Object.hasOwn(descriptor, "value") &&
        descriptor.enumerable === true &&
        descriptor.writable === false &&
        descriptor.configurable === false &&
        frozenPublicData(descriptor.value, seen)
      )
    })
  }
  const prototype = Object.getPrototypeOf(object)
  if (prototype !== Object.prototype && prototype !== null) return false
  return Reflect.ownKeys(object).every((key) => {
    if (typeof key !== "string") return false
    const descriptor = Object.getOwnPropertyDescriptor(object, key)
    return (
      descriptor !== undefined &&
      Object.hasOwn(descriptor, "value") &&
      descriptor.enumerable === true &&
      descriptor.writable === false &&
      descriptor.configurable === false &&
      frozenPublicData(descriptor.value, seen)
    )
  })
}

interface LoadedGraph {
  readonly mod: {
    readonly syntheticProviderFixture: (spec: unknown) => ReturnType<typeof syntheticProviderFixture>
    readonly isTrustedSyntheticFixture: (value: unknown) => boolean
  }
  readonly observe?: (fixture: unknown) => {
    readonly serialized: Record<string, unknown>
    readonly adapters: {
      readonly fetch?: (request: unknown, context: unknown) => unknown
      readonly answerAsk?: (ask: { readonly action: string; readonly resources: readonly string[]; readonly probe: string }) => unknown
      readonly mcpCall?: (call: unknown, context: unknown) => unknown
    }
  }
}

const loadDistributionGraph = async (root: string, name: string, instrument: boolean): Promise<LoadedGraph> => {
  const dist = dirname(fileURLToPath(import.meta.resolve("@we-the-rebel-alliance/plugin-contract/conformance")))
  const directory = join(root, name)
  cpSync(dist, directory, { recursive: true })
  const chunks = join(directory, "chunks")
  const files = readdirSync(chunks)
    .filter((entry) => entry.endsWith(".js"))
    .map((entry) => join(chunks, entry))
  const entries = files.filter((file) => readFileSync(file, "utf8").includes("function serializeSyntheticFixture("))
  expect(entries).toHaveLength(1)
  if (instrument) appendFileSync(entries[0]!, "\nexport {serializeSyntheticFixture as observeRealFixture}\n")
  const mod = (await import(pathToFileURL(join(directory, "conformance.js")).href)) as LoadedGraph["mod"]
  const observe = instrument
    ? (
        (await import(pathToFileURL(entries[0]!).href)) as {
          readonly observeRealFixture: LoadedGraph["observe"]
        }
      ).observeRealFixture
    : undefined
  return { mod, observe }
}

interface FetchRequestFixture {
  readonly url: string
  readonly method: string
  readonly headers: Readonly<Record<string, string>>
  readonly body: string
  readonly json: unknown
  readonly account?: string
}

const fetchRequest = (method: string, body: unknown, key = WORK_API_KEY, account = "work"): FetchRequestFixture => {
  const text = JSON.stringify(body)
  return {
    url: `https://api.ashbyhq.com/${method}`,
    method: "POST",
    headers: {
      authorization: basicAuth(key),
      "content-type": "application/json",
      accept: "application/json",
      "ashby-version": "2026-01-01",
    },
    body: text,
    json: clone(body),
    account,
  }
}

const submitRequest = (body: Record<string, unknown>, key = WORK_API_KEY, account = "work", onBehalfOf = PERSON): FetchRequestFixture => {
  const base = fetchRequest("applicationFeedback.submit", body, key, account)
  return { ...base, headers: { ...base.headers, "x-on-behalf-of": onBehalfOf } }
}

const atPath = (root: unknown, path: readonly string[]): unknown => {
  let current: unknown = root
  for (const segment of path) {
    if (typeof current !== "object" || current === null || Array.isArray(current)) throw new Error("path leaves an object")
    current = (current as Record<string, unknown>)[segment]
  }
  return current
}

const withPath = (root: unknown, path: readonly string[], value: unknown): unknown => {
  if (path.length === 0) return value
  const [head, ...rest] = path
  const record = clone(root) as Record<string, unknown>
  if (rest.length === 0) record[head!] = clone(value)
  else record[head!] = withPath(record[head!], rest, value)
  return record
}

const assertExpectedTransition = (
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  expected: { readonly path: readonly string[]; readonly before?: unknown; readonly after?: unknown },
): void => {
  expect(atPath(before, expected.path)).toEqual(expected.before)
  expect(atPath(after, expected.path)).toEqual(expected.after)
  expect(withPath(after, expected.path, expected.before)).toEqual(before)
}

const validSubmitBody = (applicationId = APPLICATION) => ({
  applicationId,
  formDefinitionId: FORM,
  interviewEventId: EVENT,
  feedbackForm: {
    fieldSubmissions: [
      { path: "technical_score", value: { score: 4 } },
      { path: "feedback", value: { type: "text/plain", value: SCORECARD_TEXT } },
    ],
  },
  userId: PERSON,
})

describe("the synthetic fixture identity and immutable reference", () => {
  test("captures the reference before one factory call and compares a separately loaded genuine public graph and its observed adapters", async () => {
    const referenceBefore = clone(FIXTURE_REFERENCE)
    expect(Object.isFrozen(FIXTURE_REFERENCE)).toBe(true)
    expect(Object.isFrozen(FIXTURE_REFERENCE.state)).toBe(true)
    expect(Object.isFrozen(FIXTURE_REFERENCE.expectedEffects)).toBe(true)
    const root = mkdtempSync(join(tmpdir(), "ashby-fixture-graph-"))
    try {
      const clean = await loadDistributionGraph(root, "clean", false)
      const probe = await loadDistributionGraph(root, "probe", true)
      expect(clean.mod.syntheticProviderFixture).not.toBe(syntheticProviderFixture)
      expect(probe.mod.syntheticProviderFixture).not.toBe(syntheticProviderFixture)

      const local = createFixture()
      expect(isTrustedSyntheticFixture(local)).toBe(true)
      expect(frozenPublicData(local)).toBe(true)

      for (const loaded of [clean, probe]) {
        let calls = 0
        let argumentCount = -1
        let capturedSpec: Record<string, unknown> | undefined
        const fixture = createFixture((...args: unknown[]) => {
          calls += 1
          argumentCount = args.length
          capturedSpec = args[0] as Record<string, unknown>
          return loaded.mod.syntheticProviderFixture(capturedSpec)
        })
        expect(calls).toBe(1)
        expect(argumentCount).toBe(1)
        expect(loaded.mod.isTrustedSyntheticFixture(fixture)).toBe(true)
        expect(isTrustedSyntheticFixture(fixture)).toBe(false)
        expect(fixture.plugin).toBe(PLUGIN)
        expect(fixture.plugin).toBe(referenceBefore.plugin)
        expect(fixture.accounts).toEqual(referenceBefore.accounts)
        expect(fixture.state).toEqual(referenceBefore.state)
        expect(fixture.inputs).toEqual(referenceBefore.inputs)
        expect(fixture.expectedEffects).toEqual(referenceBefore.expectedEffects)
        expect(frozenPublicData(fixture)).toBe(true)
        expect(capturedSpec).toBeDefined()
        expect(capturedSpec!.plugin).toBe(referenceBefore.plugin)
        expect(capturedSpec!.accounts).toEqual(referenceBefore.accounts)
        expect(capturedSpec!.state).toEqual(referenceBefore.state)
        expect(capturedSpec!.inputs).toEqual(referenceBefore.inputs)
        expect(capturedSpec!.expectedEffects).toEqual(referenceBefore.expectedEffects)
        expect(Object.isExtensible(capturedSpec!)).toBe(false)
        const originals = fixtureAdapters(fixture)
        const capturedMcp = capturedSpec!.mcp as { readonly tools: readonly unknown[]; readonly call: unknown }
        expect(capturedSpec!.fetch).toBe(originals.fetch)
        expect(capturedMcp.call).toBe(originals.mcpCall)
        expect(capturedSpec!.answerAsk).toBe(originals.answerAsk)
        expect(capturedMcp.tools).toHaveLength(22)

        if (loaded.observe !== undefined) {
          const observed = loaded.observe(fixture)
          expect(observed).toBeDefined()
          const serialized = observed!.serialized
          expect(serialized.plugin).toBe(referenceBefore.plugin)
          expect(serialized.accounts).toEqual(referenceBefore.accounts)
          expect(serialized.state).toEqual(referenceBefore.state)
          expect(serialized.inputs).toEqual(referenceBefore.inputs)
          expect(serialized.expectedEffects).toEqual(referenceBefore.expectedEffects)
          expect(serialized.mcpTools).toEqual(referenceBefore.mcpTools)
          expect(serialized.hasFetch).toBe(true)
          expect(serialized.hasAnswerAsk).toBe(true)
          expect(serialized.hasMcp).toBe(true)
          expect(serialized.hasMcpCall).toBe(true)
          expect(observed!.adapters.fetch).toBe(originals.fetch)
          expect(observed!.adapters.answerAsk).toBe(originals.answerAsk)
          expect(observed!.adapters.mcpCall).toBe(originals.mcpCall)
          expect(observed!.adapters.answerAsk!({ action: "ashby.commit_note", resources: ["work:*"], probe: "refusal" })).toBe("deny")
          expect(observed!.adapters.answerAsk!({ action: "ashby.commit_note", resources: ["work:*"], probe: "approval" })).toBe("approve")
          const state = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
          const effects: unknown[] = []
          const context = contextFor(state, "work", effects as never[])
          const note = FIXTURE_REFERENCE.mcpTools.find((tool) => tool.name === "add_note_to_candidate")!
          const output = await observed!.adapters.mcpCall!(
            { server: "ashby-work", account: "work", tool: "add_note_to_candidate", arguments: clone(note.arguments) },
            context,
          )
          expect(output).toEqual(FIXTURE_REFERENCE.responses.mcp.add_note_to_candidate)
          assertExpectedTransition(
            FIXTURE_REFERENCE.state as Record<string, unknown>,
            context.state as Record<string, unknown>,
            FIXTURE_REFERENCE.expectedEffects["mcp:add_note_to_candidate"].state,
          )
          expect(effects).toHaveLength(1)
          const fetchContext = contextFor(clone(FIXTURE_REFERENCE.state), "work", [] as never[])
          const response = await observed!.adapters.fetch!(fetchRequest("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }), fetchContext)
          expect(response).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.work["feedbackFormDefinition.info"] })
        }
      }
      expect(FIXTURE_REFERENCE).toEqual(referenceBefore)
      expect(local).not.toBe(createFixture())
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  }, 30_000)

  test("keeps newer-kit options and controlled MCP status opt-in without changing the pinned base identity", () => {
    const options = { oauth: { redirectUri: "https://client.example.test/connected" } }
    const mcpStatus = {
      "ashby-work": { status: "failed" as const, error: "synthetic failure" },
      "ashby-personal": { status: "connected" as const },
    }
    let calls = 0
    let argumentCount = 0
    let capturedOptions: unknown
    let capturedStatus: unknown
    const fixture = createFixtureWithControls({ options, mcpStatus }, (...args: unknown[]) => {
      calls += 1
      argumentCount = args.length
      const spec = args[0] as Record<string, unknown>
      capturedOptions = spec.options
      capturedStatus = spec.mcpStatus
      return syntheticProviderFixture(spec as unknown as SyntheticProviderFixtureSpec)
    })
    expect(calls).toBe(1)
    expect(argumentCount).toBe(1)
    expect(fixture.plugin).toBe(PLUGIN)
    expect(capturedOptions).toEqual(options)
    expect(capturedStatus).toEqual(mcpStatus)
    expect(fixture.state).toEqual(FIXTURE_REFERENCE.state)
    expect(fixture.inputs).toEqual(FIXTURE_REFERENCE.inputs)
    expect(fixture.expectedEffects).toEqual(FIXTURE_REFERENCE.expectedEffects)
  })

  test("rejects substituted or malformed public fixture results and leaves the original spec intact", () => {
    const reference = clone(FIXTURE_REFERENCE)
    const checkOriginal = (spec: Record<string, unknown> | undefined): void => {
      expect(spec).toBeDefined()
      expect(spec!.plugin).toBe(reference.plugin)
      expect(spec!.accounts).toEqual(reference.accounts)
      expect(spec!.state).toEqual(reference.state)
      expect(spec!.inputs).toEqual(reference.inputs)
      expect(spec!.expectedEffects).toEqual(reference.expectedEffects)
      expect(Object.isExtensible(spec!)).toBe(false)
    }
    const mutations: Record<string, (spec: Record<string, unknown>) => unknown> = {
      identity: (spec) => syntheticProviderFixture({ ...spec, plugin: "wrong-fixture-name" } as never),
      state: (spec) => syntheticProviderFixture({ ...spec, state: { ...(spec.state as object), unexpected: true } } as never),
      inputs: (spec) => syntheticProviderFixture({ ...spec, inputs: { ...(spec.inputs as object), extra_method: {} } } as never),
      uncertain: (spec) => syntheticProviderFixture({ ...spec, uncertain: { method: "unexpected_method" } } as never),
      accounts: (spec) => syntheticProviderFixture({ ...spec, accounts: [{ alias: "unrelated" }] } as never),
      effects: (spec) =>
        syntheticProviderFixture({
          ...spec,
          expectedEffects: {
            ...(spec.expectedEffects as object),
            extra_method: { operation: "unrelated", account: "work", target: "wrong", state: { path: ["wrong"], after: 1 } },
          },
        } as never),
    }
    for (const mutate of Object.values(mutations)) {
      let calls = 0
      let originalSpec: Record<string, unknown> | undefined
      expect(() =>
        createFixture((spec) => {
          calls += 1
          originalSpec = spec as unknown as Record<string, unknown>
          return mutate(originalSpec) as never
        }),
      ).toThrow()
      expect(calls).toBe(1)
      checkOriginal(originalSpec)
    }
    const hidden: Record<string, (copy: Record<string, unknown>) => Record<string, unknown>> = {
      "null-accounts": (copy) => {
        copy.accounts = null
        return copy
      },
      "hidden-uncertain": (copy) => {
        Object.defineProperty(copy, "uncertain", { value: Object.freeze({ method: "extra" }) })
        return copy
      },
      "extra-field": (copy) => {
        copy.extra = null
        return copy
      },
      "hidden-symbol": (copy) => {
        Object.defineProperty(copy, Symbol("extra"), { value: true })
        return copy
      },
    }
    for (const mutate of Object.values(hidden)) {
      let calls = 0
      let originalSpec: Record<string, unknown> | undefined
      expect(() =>
        createFixture((spec) => {
          calls += 1
          originalSpec = spec as unknown as Record<string, unknown>
          const copy = { ...syntheticProviderFixture(spec) } as Record<string, unknown>
          return Object.freeze(mutate(copy)) as never
        }),
      ).toThrow()
      expect(calls).toBe(1)
      checkOriginal(originalSpec)
    }
    expect(() => createFixture((() => ({ kind: "synthetic-provider-fixture", plugin: PLUGIN })) as never)).toThrow(/not frozen/)
  })

  test("caller-side observation fails on substituted callbacks, tools, uncertainty or ownership while the original spec stays intact", async () => {
    const root = mkdtempSync(join(tmpdir(), "ashby-fixture-observe-"))
    try {
      const probe = await loadDistributionGraph(root, "probe", true)
      const rebuild = (spec: Record<string, unknown>, overrides: Record<string, unknown>): Record<string, unknown> => ({
        plugin: spec.plugin,
        accounts: spec.accounts,
        state: spec.state,
        inputs: spec.inputs,
        expectedEffects: spec.expectedEffects,
        fetch: spec.fetch,
        mcp: spec.mcp,
        answerAsk: spec.answerAsk,
        ...overrides,
      })
      const badFetch = () => ({ status: 200, body: {} })
      const badAsk = () => "deny"
      const badMcp = () => null
      const callbackCases: readonly [string, Record<string, unknown>][] = [
        ["fetch", { fetch: badFetch }],
        ["answerAsk", { answerAsk: badAsk }],
      ]
      for (const [name, override] of callbackCases) {
        let originalSpec: Record<string, unknown> | undefined
        const fixture = createFixture((spec) => {
          originalSpec = spec as unknown as Record<string, unknown>
          return probe.mod.syntheticProviderFixture(rebuild(originalSpec, override))
        })
        expect(probe.mod.isTrustedSyntheticFixture(fixture)).toBe(true)
        const observed = probe.observe!(fixture)
        const originals = fixtureAdapters(fixture)
        expect(originals.fetch).toBe(originalSpec!.fetch)
        if (name === "fetch") {
          expect(observed.adapters.fetch).toBe(badFetch)
          expect(observed.adapters.fetch).not.toBe(originals.fetch)
          expect(() => expect(observed.adapters.fetch).toBe(originals.fetch)).toThrow()
        } else {
          expect(observed.adapters.answerAsk).toBe(badAsk)
          expect(observed.adapters.answerAsk).not.toBe(originals.answerAsk)
          expect(observed.adapters.answerAsk!({ action: "ashby.commit_note", resources: ["work:*"], probe: "approval" })).toBe("deny")
          expect(() => expect(observed.adapters.answerAsk).toBe(originals.answerAsk)).toThrow()
        }
        expect(originalSpec!.fetch).toBe(originals.fetch)
        expect(originalSpec!.answerAsk).toBe(originals.answerAsk)
      }
      const toolsSpec = (spec: Record<string, unknown>): Record<string, unknown> => {
        const mcp = spec.mcp as { readonly call: unknown }
        return rebuild(spec, { mcp: { tools: [], call: mcp.call } })
      }
      let originalToolsSpec: Record<string, unknown> | undefined
      const toolsFixture = createFixture((spec) => {
        originalToolsSpec = spec as unknown as Record<string, unknown>
        return probe.mod.syntheticProviderFixture(toolsSpec(originalToolsSpec))
      })
      const observedTools = probe.observe!(toolsFixture)
      expect(observedTools.serialized.mcpTools).toEqual([])
      expect(() => expect(observedTools.serialized.mcpTools).toEqual(FIXTURE_REFERENCE.mcpTools)).toThrow()
      expect((originalToolsSpec!.mcp as { readonly tools: readonly unknown[] }).tools).toHaveLength(22)
      expect(fixtureAdapters(toolsFixture).mcpCall).toBe((originalToolsSpec!.mcp as { readonly call: unknown }).call)

      let originalSpec: Record<string, unknown> | undefined
      const noCallback = createFixture((spec) => {
        originalSpec = spec as unknown as Record<string, unknown>
        return probe.mod.syntheticProviderFixture(rebuild(originalSpec, { fetch: badFetch, answerAsk: badAsk, mcp: { tools: [], call: badMcp } }))
      })
      const observedNo = probe.observe!(noCallback)
      expect(observedNo.adapters.fetch).toBe(badFetch)
      expect(observedNo.adapters.answerAsk).toBe(badAsk)
      expect(observedNo.adapters.mcpCall).toBe(badMcp)
      const originalsNo = fixtureAdapters(noCallback)
      expect(observedNo.adapters.fetch).not.toBe(originalsNo.fetch)
      expect(observedNo.adapters.answerAsk).not.toBe(originalsNo.answerAsk)
      expect(observedNo.adapters.mcpCall).not.toBe(originalsNo.mcpCall)

      expect(() =>
        createFixture((spec) => probe.mod.syntheticProviderFixture(rebuild(spec as unknown as Record<string, unknown>, { uncertain: { method: "extra" } }))),
      ).toThrow(/unexpected own field uncertain/)

      const local = createFixture((spec) => syntheticProviderFixture(spec))
      expect(isTrustedSyntheticFixture(local)).toBe(true)
      expect(probe.mod.isTrustedSyntheticFixture(local)).toBe(false)
      expect(() => expect(probe.mod.isTrustedSyntheticFixture(local)).toBe(true)).toThrow()
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  }, 30_000)

  test("declares the 22 MCP tools and exact mutating flags beside the provider mutations", () => {
    expect(FIXTURE_REFERENCE.mcpTools).toHaveLength(22)
    expect(FIXTURE_REFERENCE.mcpTools.filter((tool) => tool.mutating).map((tool) => tool.name)).toEqual([
      "add_note_to_candidate",
      "change_application_stage",
      "consider_candidate_for_job",
      "create_ai_interviewer",
      "create_ai_interviewer_version",
      "create_candidate",
      "submit_mcp_feedback",
      "update_ai_interviewer_outline",
    ])
    expect(Object.keys(FIXTURE_REFERENCE.expectedEffects)).toHaveLength(17)
    expect("revoke" in FIXTURE_REFERENCE.expectedEffects).toBe(false)
    expect("accounts_add" in FIXTURE_REFERENCE.expectedEffects).toBe(false)
    expect("accounts_remove" in FIXTURE_REFERENCE.expectedEffects).toBe(false)
  })
})

describe("positive inputs, exact responses and state transitions", () => {
  test("derives the scorecard mutation from the API transport, arguments and destination", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const effects: { readonly operation: string; readonly account?: string; readonly target: string; readonly detail?: unknown }[] = []
    const context = contextFor(initial, "work", effects)
    const request = submitRequest(validSubmitBody())
    const response = await adapters.fetch(request as never, context as never)
    expect(response).toEqual({
      status: 200,
      body: FIXTURE_REFERENCE.responses.fetch.work["applicationFeedback.submit"],
    })
    expect(effects).toEqual([
      {
        operation: "applicationFeedback.submit",
        account: "work",
        target: APPLICATION,
        detail: { formDefinitionId: FORM, interviewEventId: EVENT, userId: PERSON, scorecardId: NEW_SCORECARD },
      },
    ])
    assertExpectedTransition(initial, context.state, FIXTURE_REFERENCE.expectedEffects.submit_scorecard.state)
    expect(context.state["personal"]).toEqual(FIXTURE_REFERENCE.state.personal)
    const trace = fixtureTrace(fixture)
    expect(trace.attempts).toHaveLength(1)
    expect(trace.applications).toHaveLength(1)
    expect(trace.attempts[0]).toMatchObject({
      seq: 1,
      kind: "fetch",
      request,
      claimedMethod: null,
      claimedAccount: "work",
      accepted: true,
      applied: true,
    })
    expect(trace.applications[0]).toMatchObject({
      attemptSeq: 1,
      kind: "fetch",
      operation: "applicationFeedback.submit",
      account: "work",
      target: APPLICATION,
      detail: { formDefinitionId: FORM, interviewEventId: EVENT, userId: PERSON, scorecardId: NEW_SCORECARD },
    })
  })

  test("covers all eight mutating MCP tools and their exact effects, refusing foreign servers, wrong aliases and extra fields", async () => {
    const mutating = FIXTURE_REFERENCE.mcpTools.filter((tool) => tool.mutating)
    expect(mutating).toHaveLength(8)
    for (const tool of mutating) {
      const fixture = createFixture()
      const adapters = fixtureAdapters(fixture)
      const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
      const effects: { readonly operation: string; readonly account?: string; readonly target: string; readonly detail?: unknown }[] = []
      const context = contextFor(initial, "work", effects)
      const args = clone(tool.arguments)
      const base = { server: "ashby-work", account: "work", tool: tool.name, arguments: args }
      expect(() => adapters.mcpCall({ ...base, server: "ashby-foreign" } as never, context as never)).toThrow(/foreign MCP server/)
      expect(() => adapters.mcpCall({ ...base, account: "personal" } as never, context as never)).toThrow(/does not own server/)
      expect(() => adapters.mcpCall({ ...base, arguments: { ...args, extra: null } } as never, context as never)).toThrow(/unknown field extra/)
      expect(context.state).toEqual(initial)
      expect(effects).toEqual([])
      const refusedTrace = fixtureTrace(fixture)
      expect(refusedTrace.attempts).toHaveLength(3)
      expect(refusedTrace.attempts.every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)
      expect(refusedTrace.applications).toEqual([])

      const output = await adapters.mcpCall(base as never, context as never)
      expect(output).toEqual(FIXTURE_REFERENCE.responses.mcp[tool.name as keyof typeof FIXTURE_REFERENCE.responses.mcp])
      const expected = FIXTURE_REFERENCE.expectedEffects[`mcp:${tool.name}` as keyof typeof FIXTURE_REFERENCE.expectedEffects]
      expect(effects).toEqual([
        {
          operation: expected.operation,
          account: expected.account,
          target: expected.target,
          detail: expect.any(Object),
        },
      ])
      assertExpectedTransition(initial, context.state, expected.state)
      expect(context.state["personal"]).toEqual(FIXTURE_REFERENCE.state.personal)
      const trace = fixtureTrace(fixture)
      expect(trace.attempts).toHaveLength(4)
      expect(trace.attempts[3]).toMatchObject({ seq: 4, kind: "mcp", call: base, accepted: true, applied: true })
      expect(trace.applications).toHaveLength(1)
      expect(trace.applications[0]).toMatchObject({
        attemptSeq: 4,
        operation: expected.operation,
        account: expected.account,
        target: expected.target,
      })
    }
  })

  test("answers every read MCP tool deterministically and preserves the list_interviews time filter", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const effects: unknown[] = []
    const context = contextFor(initial, "work", effects as never[])
    for (const tool of FIXTURE_REFERENCE.mcpTools.filter((entry) => !entry.mutating)) {
      const output = await adapters.mcpCall(
        { server: "ashby-work", account: "work", tool: tool.name, arguments: clone(tool.arguments) } as never,
        context as never,
      )
      expect(output).toEqual(FIXTURE_REFERENCE.responses.mcp[tool.name as keyof typeof FIXTURE_REFERENCE.responses.mcp])
    }
    expect(context.state).toEqual(initial)
    expect(effects).toEqual([])

    const narrow = {
      onOrAfterDate: "2026-11-18T00:00:00.000Z",
      onOrBeforeDate: "2026-11-18T23:59:59.999Z",
      reason: FIXTURE_REFERENCE.mcpTools.find((tool) => tool.name === "list_interviews")!.arguments["reason"],
    }
    const narrowOutput = (await adapters.mcpCall(
      { server: "ashby-work", account: "work", tool: "list_interviews", arguments: narrow } as never,
      context as never,
    )) as { readonly data: Record<string, unknown> }
    expect((narrowOutput.data["interviews"] as { interviewEventId: string }[]).map((entry) => entry.interviewEventId)).toEqual(["iv-fixture-1"])
    expect(narrowOutput.data["onOrAfterDate"]).toBe("2026-11-18T00:00:00.000Z")
    expect(narrowOutput.data["onOrBeforeDate"]).toBe("2026-11-18T23:59:59.999Z")
    const empty = (await adapters.mcpCall(
      {
        server: "ashby-work",
        account: "work",
        tool: "list_interviews",
        arguments: {
          onOrAfterDate: "2026-10-01T00:00:00.000Z",
          onOrBeforeDate: "2026-10-02T00:00:00.000Z",
          reason: narrow.reason,
        },
      } as never,
      context as never,
    )) as { readonly data: Record<string, unknown> }
    expect(empty.data["interviews"]).toEqual([])
    expect(empty.data["message"]).toBe("No interviews found.")
    expect(empty.data["onOrAfterDate"]).toBe("2026-10-01T00:00:00.000Z")
    expect(context.state).toEqual(initial)
    expect(() =>
      adapters.mcpCall({ server: "ashby-work", account: "work", tool: "list_interviews", arguments: { ...narrow, extra: null } } as never, context as never),
    ).toThrow(/unknown field extra/)
    const trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts.every((attempt) => attempt.applied === false)).toBe(true)
    expect(trace.attempts.at(-1)).toMatchObject({ accepted: false, call: expect.objectContaining({ arguments: { ...narrow, extra: null } }) })
  })

  test("answers the second alias with its own workspace key, form, user and isolated state", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const context = contextFor(initial, "personal")
    const form = await adapters.fetch(
      fetchRequest("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }, PERSONAL_API_KEY, "personal") as never,
      context as never,
    )
    expect(form).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.personal["feedbackFormDefinition.info"] })
    const user = await adapters.fetch(fetchRequest("user.search", { email: PERSONAL_EMAIL }, PERSONAL_API_KEY, "personal") as never, context as never)
    expect(user).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.personal["user.search"] })
    const wrong = await adapters.fetch(fetchRequest("user.search", { email: PERSONAL_EMAIL }, WORK_API_KEY, "personal") as never, context as never)
    expect(wrong).toMatchObject({ status: 401, body: { success: false } })
    const wrongTarget = await adapters.fetch(submitRequest(validSubmitBody(APPLICATION), PERSONAL_API_KEY, "personal", PERSON) as never, context as never)
    expect(wrongTarget).toMatchObject({ status: 404, body: { success: false } })
    const personalInterviewId = (FIXTURE_REFERENCE.state.personal.interviews as readonly { readonly interviewEventId: string }[])[0]!.interviewEventId
    const personalBody = { ...validSubmitBody(PERSONAL_APPLICATION), interviewEventId: personalInterviewId, userId: OTHER_PERSON }
    const submitted = await adapters.fetch(submitRequest(personalBody, PERSONAL_API_KEY, "personal", OTHER_PERSON) as never, context as never)
    expect(submitted).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.personal["applicationFeedback.submit"] })
    expect(context.state["work"]).toEqual(FIXTURE_REFERENCE.state.work)
    expect(context.state["personal"]).not.toEqual(FIXTURE_REFERENCE.state.personal)
  })
})

describe("directory pagination and scorecard submission validation", () => {
  test("accepts actual paginated directory requests and rejects malformed pagination without state changes", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const effects: unknown[] = []
    const context = contextFor(initial, "work", effects as never[])
    const requests = [
      ["candidate.list", { cursor: "start", limit: 100 }, "candidate.list"],
      ["job.list", { cursor: "start", limit: 100 }, "job.list"],
      ["feedbackFormDefinition.list", { includeArchived: true, cursor: "start", limit: 100 }, "feedbackFormDefinition.list"],
    ] as const
    for (const [method, body, key] of requests) {
      const response = await adapters.fetch(fetchRequest(method, body) as never, context as never)
      expect(response).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.work[key] })
    }
    expect(context.state).toEqual(initial)
    expect(effects).toEqual([])
    let trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts).toHaveLength(3)
    expect(trace.attempts.every((attempt) => attempt.accepted && !attempt.applied)).toBe(true)

    const malformed: readonly [string, Record<string, unknown>][] = [
      ["candidate.list", {}],
      ["candidate.list", { cursor: "start" }],
      ["candidate.list", { cursor: "start", limit: 0 }],
      ["candidate.list", { cursor: "start", limit: 101 }],
      ["candidate.list", { cursor: "", limit: 100 }],
      ["candidate.list", { cursor: "start", limit: 100, extra: null }],
      ["job.list", { cursor: "start", limit: "100" }],
      ["feedbackFormDefinition.list", { cursor: "start", limit: 100 }],
      ["feedbackFormDefinition.list", { includeArchived: true, cursor: "start", limit: 100, extra: null }],
      ["feedbackFormDefinition.list", { includeArchived: null, cursor: "start", limit: 100 }],
    ]
    for (const [method, body] of malformed) {
      const response = await adapters.fetch(fetchRequest(method, body) as never, context as never)
      expect(response).toMatchObject({ status: 400, body: { success: false } })
    }
    expect(context.state).toEqual(initial)
    expect(effects).toEqual([])
    trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts).toHaveLength(3 + malformed.length)
    expect(trace.attempts.slice(3).every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)
  })

  test("rejects unknown job targets, repeated job ids, malformed filters and invalid text types without state changes", () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const effects: unknown[] = []
    const context = contextFor(initial, "work", effects as never[])
    const reason = "Read a synthetic job target."
    const malformed: readonly { readonly server?: string; readonly account?: string; readonly tool: string; readonly arguments: Record<string, unknown> }[] = [
      { tool: "get_job_pipeline", arguments: { jobIds: [OTHER_JOB], reason } },
      { tool: "get_job_pipeline", arguments: { jobIds: [JOB, JOB], reason } },
      { tool: "get_job_pipeline", arguments: { jobIds: [JOB, null], reason } },
      { tool: "get_job_pipeline", arguments: { jobIds: [42], reason } },
      { tool: "get_job_pipeline", arguments: { jobIds: "job", reason } },
      { tool: "get_job_pipeline", arguments: { jobIds: [JOB], reason: 7 } },
      { tool: "get_job_pipeline", arguments: { jobIds: [JOB], reason: "" } },
      { tool: "get_job_pipeline", arguments: { jobIds: [JOB], reason, extra: null } },
      {
        tool: "filter_records",
        arguments: { objectType: "candidate", filter: JSON.stringify({ operator: "equals", field: "status", value: "Active" }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "equals", field: "status", value: "Active" }), resultMode: "records", reason },
      },
      { tool: "filter_records", arguments: { objectType: "job", filter: "not-json", resultMode: "ids", reason } },
      { tool: "filter_records", arguments: { objectType: "job", filter: "[]", resultMode: "ids", reason } },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "contains", field: "status", value: "Active" }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "equals", field: "title", value: "Active" }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "equals", field: "status", value: null }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "equals", field: "status", value: 7 }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: {
          objectType: "job",
          filter: JSON.stringify({ operator: "equals", field: "status", value: "Active", extra: null }),
          resultMode: "ids",
          reason,
        },
      },
      {
        tool: "filter_records",
        arguments: {
          objectType: "job",
          filter: JSON.stringify({ operator: "equals", field: "status", value: "Active" }),
          resultMode: "ids",
          reason,
          extra: null,
        },
      },
      {
        tool: "filter_records",
        arguments: { objectType: null, filter: JSON.stringify({ operator: "equals", field: "status", value: "Active" }), resultMode: "ids", reason },
      },
      { tool: "filter_records", arguments: { objectType: 7, filter: "{}", resultMode: "ids", reason } },
      { tool: "filter_records", arguments: { objectType: "job", filter: null, resultMode: "ids", reason } },
      { tool: "filter_records", arguments: { objectType: "job", filter: "{}", resultMode: 7, reason } },
      { tool: "filter_records", arguments: { objectType: "job", filter: "{}", resultMode: "ids", reason: 7 } },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: 7, field: "status", value: "Active" }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "equals", field: 7, value: "Active" }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "equals", field: "status", value: [] }), resultMode: "ids", reason },
      },
      {
        tool: "filter_records",
        arguments: { objectType: "job", filter: JSON.stringify({ operator: "equals", field: "status" }), resultMode: "ids", reason },
      },
      { tool: "get_interview_plan", arguments: { jobId: OTHER_JOB, reason } },
      { tool: "get_interview_plan", arguments: { jobId: null, reason } },
      { tool: "get_interview_plan", arguments: { jobId: 42, reason } },
      { tool: "get_interview_plan", arguments: { jobId: "", reason } },
      { tool: "get_interview_plan", arguments: { jobId: JOB, reason, extra: null } },
    ]
    for (const entry of malformed) {
      expect(() =>
        adapters.mcpCall({ server: "ashby-work", account: "work", tool: entry.tool, arguments: entry.arguments } as never, context as never),
      ).toThrow(/REFUSED:/)
    }
    expect(context.state).toEqual(initial)
    expect(effects).toEqual([])
    const trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts).toHaveLength(malformed.length)
    expect(trace.attempts.every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)
  })

  test("rejects a pipeline answer whose target jobs differ from the requested known job set without state changes", () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const state = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const work = state["work"] as { directory: { jobs: Record<string, unknown>[] } }
    const existing = work.directory.jobs[0]!
    work.directory.jobs = [...work.directory.jobs, { ...existing, id: OTHER_JOB, title: "Other role" }]
    const effects: unknown[] = []
    const context = contextFor(state, "work", effects as never[])
    const before = clone(context.state)
    const reason = "Read a synthetic job target."
    for (const jobIds of [[OTHER_JOB], [JOB, OTHER_JOB]]) {
      expect(() =>
        adapters.mcpCall({ server: "ashby-work", account: "work", tool: "get_job_pipeline", arguments: { jobIds, reason } } as never, context as never),
      ).toThrow(/does not match the requested job target/)
    }
    expect(context.state).toEqual(before)
    expect(effects).toEqual([])
    const trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts).toHaveLength(2)
    expect(trace.attempts.every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)
  })

  test("rejects cross-account interview IDs and application mismatches for scorecard submissions and submitted feedback", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const workState = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const personalInterviewId = (workState["personal"] as { readonly interviews: readonly { readonly interviewEventId: string }[] }).interviews[0]!
      .interviewEventId
    const workEffects: unknown[] = []
    const workContext = contextFor(workState, "work", workEffects as never[])
    const workInitial = clone(workContext.state)
    for (const body of [
      { ...validSubmitBody(), interviewEventId: personalInterviewId },
      { ...validSubmitBody(OTHER_APPLICATION), interviewEventId: EVENT },
    ]) {
      const response = await adapters.fetch(submitRequest(body) as never, workContext as never)
      expect(response).toMatchObject({ status: 404, body: { success: false } })
      expect(workContext.state).toEqual(workInitial)
      expect(workEffects).toEqual([])
    }

    const personalState = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const personalEffects: unknown[] = []
    const personalContext = contextFor(personalState, "personal", personalEffects as never[])
    const personalInitial = clone(personalContext.state)
    const crossedWork = await adapters.fetch(
      submitRequest(
        { ...validSubmitBody(PERSONAL_APPLICATION), interviewEventId: EVENT, userId: OTHER_PERSON },
        PERSONAL_API_KEY,
        "personal",
        OTHER_PERSON,
      ) as never,
      personalContext as never,
    )
    expect(crossedWork).toMatchObject({ status: 404, body: { success: false } })
    expect(personalContext.state).toEqual(personalInitial)
    expect(personalEffects).toEqual([])

    const feedbackContext = contextFor(FIXTURE_REFERENCE.state, "work", workEffects as never[])
    const feedbackInitial = clone(feedbackContext.state)
    for (const arguments_ of [
      { applicationId: APPLICATION, interviewEventId: personalInterviewId },
      { applicationId: OTHER_APPLICATION, interviewEventId: EVENT },
    ]) {
      expect(() =>
        adapters.mcpCall(
          {
            server: "ashby-work",
            account: "work",
            tool: "get_submitted_feedback",
            arguments: { ...arguments_, reason: "Read synthetic submitted feedback." },
          } as never,
          feedbackContext as never,
        ),
      ).toThrow(/REFUSED:/)
    }
    expect(feedbackContext.state).toEqual(feedbackInitial)
    expect(workEffects).toEqual([])
    const personalFeedbackContext = contextFor(FIXTURE_REFERENCE.state, "personal")
    const personalFeedback = await adapters.mcpCall(
      {
        server: "ashby-personal",
        account: "personal",
        tool: "get_submitted_feedback",
        arguments: { applicationId: PERSONAL_APPLICATION, interviewEventId: personalInterviewId, reason: "Read synthetic submitted feedback." },
      } as never,
      personalFeedbackContext as never,
    )
    expect(personalFeedback).toEqual({
      data: { submittedFeedback: [{ applicationId: PERSONAL_APPLICATION, interviewEventId: personalInterviewId }] },
    })
    expect(personalFeedbackContext.state).toEqual(FIXTURE_REFERENCE.state)
    const trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts).toHaveLength(6)
    expect(trace.attempts.slice(0, 5).every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)
    expect(trace.attempts[5]).toMatchObject({ accepted: true, applied: false })
  })

  test("rejects missing note replies, wrong AI interviewer and version ownership, and blank copy requests without state changes", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const state = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const work = state["work"] as {
      readonly aiInterviewers: Record<string, unknown>
      readonly aiVersions: Record<string, unknown>
      readonly notes: Record<string, unknown>
    }
    work.aiInterviewers["ai-other"] = { aiInterviewerId: "ai-other", internalTitle: "Other", externalTitle: "Other role", reason: "fixture test" }
    work.aiVersions["ver-orphan"] = { versionId: "ver-orphan", aiInterviewerId: "ai-missing", source: "blank", outline: [] }
    work.notes["note-existing"] = { noteId: "note-existing", candidateId: OTHER_CANDIDATE, noteText: "Existing", reason: "fixture test" }
    const effects: unknown[] = []
    const context = contextFor(state, "work", effects as never[])
    const before = clone(context.state)
    const reason = "Exercise a synthetic validation boundary."
    const calls = [
      { tool: "add_note_to_candidate", arguments: { candidateId: CANDIDATE, noteText: "Reply.", replyToNoteId: "note-missing", reason } },
      { tool: "add_note_to_candidate", arguments: { candidateId: CANDIDATE, noteText: "Reply.", replyToNoteId: "note-existing", reason } },
      { tool: "create_ai_interviewer_version", arguments: { aiInterviewerId: "ai-other", source: "copy", copyFromVersionId: AI_VERSION, reason } },
      { tool: "create_ai_interviewer_version", arguments: { aiInterviewerId: AI_INTERVIEWER, source: "blank", copyFromVersionId: "ver-missing", reason } },
      { tool: "create_ai_interviewer_version", arguments: { aiInterviewerId: AI_INTERVIEWER, source: "copy", copyFromVersionId: "ver-missing", reason } },
      { tool: "create_ai_interviewer_version", arguments: { aiInterviewerId: "ai-other", source: "copy", reason } },
      {
        tool: "update_ai_interviewer_outline",
        arguments: { versionId: "ver-orphan", operations: [{ action: "add_section", name: "Scale" }], reason },
      },
    ]
    for (const call of calls) {
      expect(() => adapters.mcpCall({ server: "ashby-work", account: "work", ...call } as never, context as never)).toThrow(/REFUSED:/)
    }
    expect(context.state).toEqual(before)
    expect(effects).toEqual([])
    const trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts).toHaveLength(calls.length)
    expect(trace.attempts.every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)

    const detailsState = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const detailsWork = detailsState["work"] as {
      readonly aiInterviewers: Record<string, unknown>
      readonly aiVersions: Record<string, unknown>
    }
    detailsWork.aiInterviewers["ai-other"] = { aiInterviewerId: "ai-other", internalTitle: "Other", reason: "fixture test" }
    detailsWork.aiVersions[AI_VERSION] = { ...(detailsWork.aiVersions[AI_VERSION] as Record<string, unknown>), aiInterviewerId: "ai-other" }
    const detailsContext = contextFor(detailsState, "work")
    const detailsInitial = clone(detailsContext.state)
    const original = await adapters.mcpCall(
      {
        server: "ashby-work",
        account: "work",
        tool: "get_ai_interviewer_details",
        arguments: { aiInterviewerId: AI_INTERVIEWER, reason: "Read a synthetic AI interviewer." },
      } as never,
      detailsContext as never,
    )
    expect(original).toEqual({ data: { aiInterviewerId: AI_INTERVIEWER, versions: [] } })
    const other = await adapters.mcpCall(
      {
        server: "ashby-work",
        account: "work",
        tool: "get_ai_interviewer_details",
        arguments: { aiInterviewerId: "ai-other", reason: "Read a synthetic AI interviewer." },
      } as never,
      detailsContext as never,
    )
    expect(other).toEqual({ data: { aiInterviewerId: "ai-other", versions: [{ versionId: AI_VERSION, status: "draft" }] } })
    expect(detailsContext.state).toEqual(detailsInitial)
  })

  test("rejects empty, incomplete and malformed scorecard submissions without writing", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const effects: unknown[] = []
    const context = contextFor(initial, "work", effects as never[])
    const base = validSubmitBody()
    const fieldSubmissions = base.feedbackForm.fieldSubmissions
    const malformed: readonly Record<string, unknown>[] = [
      { ...base, feedbackForm: { fieldSubmissions: [] } },
      { ...base, feedbackForm: { fieldSubmissions: [fieldSubmissions[1]] } },
      { ...base, feedbackForm: { fieldSubmissions: [fieldSubmissions[0], fieldSubmissions[0]] } },
      { ...base, feedbackForm: { fieldSubmissions: [fieldSubmissions[0], { path: "unknown_field", value: { type: "text/plain", value: "x" } }] } },
      { ...base, feedbackForm: { fieldSubmissions: [{ path: "technical_score", value: { score: 0 } }, fieldSubmissions[1]] } },
      { ...base, feedbackForm: { fieldSubmissions: [{ path: "technical_score", value: { score: null } }, fieldSubmissions[1]] } },
      { ...base, feedbackForm: { fieldSubmissions: [fieldSubmissions[0], { path: "feedback", value: { type: "text/plain", value: null } }] } },
      { ...base, feedbackForm: { fieldSubmissions: [fieldSubmissions[0], { ...fieldSubmissions[1], extra: null }] } },
      { ...base, feedbackForm: { fieldSubmissions: "not-an-array" } },
    ]
    for (const body of malformed) {
      const response = await adapters.fetch(submitRequest(body) as never, context as never)
      expect(response).toMatchObject({ status: 400, body: { success: false } })
      expect(context.state).toEqual(initial)
      expect(effects).toEqual([])
    }
    let trace = fixtureTrace(fixture)
    expect(trace.applications).toEqual([])
    expect(trace.attempts).toHaveLength(malformed.length)
    expect(trace.attempts.every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)

    const success = await adapters.fetch(submitRequest(base) as never, context as never)
    expect(success).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.work["applicationFeedback.submit"] })
    assertExpectedTransition(initial, context.state, FIXTURE_REFERENCE.expectedEffects.submit_scorecard.state)
    expect(effects).toHaveLength(1)
    trace = fixtureTrace(fixture)
    expect(trace.attempts).toHaveLength(malformed.length + 1)
    expect(trace.applications).toHaveLength(1)
    expect(trace.applications[0]).toMatchObject({
      attemptSeq: malformed.length + 1,
      operation: "applicationFeedback.submit",
      account: "work",
      target: APPLICATION,
    })
  })
})

describe("negative controls: ordered boundaries, refusals and attempt counts", () => {
  test("records refused fetch attempts before validation and after an applied write without changing state", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const effects: { readonly operation: string; readonly account?: string; readonly target: string; readonly detail?: unknown }[] = []
    const context = contextFor(initial, "work", effects)

    const nullOptional = { ...validSubmitBody(), interviewEventId: null }
    const requestBefore = submitRequest(nullOptional)
    const refusedBefore = await adapters.fetch(requestBefore as never, context as never)
    expect(refusedBefore).toMatchObject({ status: 400, body: { success: false } })
    expect(context.state).toEqual(initial)
    expect(effects).toEqual([])
    let trace = fixtureTrace(fixture)
    expect(trace.attempts).toHaveLength(1)
    expect(trace.attempts[0]).toMatchObject({ seq: 1, kind: "fetch", accepted: false, applied: false })
    expect(trace.attempts[0]!.request).toEqual(requestBefore)
    expect((trace.attempts[0]!.request as Record<string, unknown>)["json"]).toEqual(nullOptional)
    expect((trace.attempts[0]!.request as Record<string, unknown>)["body"]).toContain('"interviewEventId":null')
    expect(trace.applications).toEqual([])

    const successRequest = submitRequest(validSubmitBody())
    const success = await adapters.fetch(successRequest as never, context as never)
    expect(success).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.work["applicationFeedback.submit"] })
    const afterSuccess = clone(context.state)
    expect(effects).toHaveLength(1)
    trace = fixtureTrace(fixture)
    expect(trace.attempts.map((attempt) => [attempt.seq, attempt.accepted, attempt.applied])).toEqual([
      [1, false, false],
      [2, true, true],
    ])
    expect(trace.applications).toHaveLength(1)

    const extraRequest = submitRequest({ ...validSubmitBody(), extra: null })
    const refusedAfter = await adapters.fetch(extraRequest as never, context as never)
    expect(refusedAfter).toMatchObject({ status: 400, body: { success: false } })
    expect(context.state).toEqual(afterSuccess)
    expect(effects).toHaveLength(1)
    trace = fixtureTrace(fixture)
    expect(trace.attempts).toHaveLength(3)
    expect(trace.attempts[2]).toMatchObject({ seq: 3, accepted: false, applied: false })
    expect(trace.attempts[2]!.request).toEqual(extraRequest)
    expect((trace.attempts[2]!.request as Record<string, unknown>)["json"]).toEqual({ ...validSubmitBody(), extra: null })
    expect(trace.applications).toHaveLength(1)

    const wrongHost = await adapters.fetch(
      { ...fetchRequest("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }), url: "https://example.test/feedbackFormDefinition.info" } as never,
      context as never,
    )
    expect(wrongHost).toMatchObject({ status: 404 })
    expect(context.state).toEqual(afterSuccess)
    const wrongKey = await adapters.fetch(
      fetchRequest("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }, PERSONAL_API_KEY, "work") as never,
      context as never,
    )
    expect(wrongKey).toMatchObject({ status: 401 })
    const wrongAlias = await adapters.fetch(
      fetchRequest("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }, PERSONAL_API_KEY, "work") as never,
      context as never,
    )
    expect(wrongAlias).toMatchObject({ status: 401 })
    const unknownMethod = await adapters.fetch(fetchRequest("applicationFeedback.unknown", {}) as never, context as never)
    expect(unknownMethod).toMatchObject({ status: 404 })
    const malformedBody = await adapters.fetch(
      { ...fetchRequest("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }), body: "{not-json", json: undefined } as never,
      context as never,
    )
    expect(malformedBody).toMatchObject({ status: 400 })
    const extraList = await adapters.fetch(fetchRequest("candidate.list", { extra: null }) as never, context as never)
    expect(extraList).toMatchObject({ status: 400 })
    expect(context.state).toEqual(afterSuccess)
    expect(effects).toHaveLength(1)
    trace = fixtureTrace(fixture)
    expect(trace.attempts).toHaveLength(9)
    expect(trace.applications).toHaveLength(1)
    expect(trace.attempts.slice(3).every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)
  })

  test("propagates an uncertain failure after the effect without rolling back or double-applying", () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const state = clone(initial)
    const effects: unknown[] = []
    const context = {
      state,
      account: "work",
      credentials: { work: WORK_CREDENTIAL, personal: PERSONAL_CREDENTIAL },
      recordEffect(effect: unknown) {
        effects.push(effect)
        throw new Error("UNCERTAIN: provider connection lost after effect")
      },
    }
    const note = FIXTURE_REFERENCE.mcpTools.find((tool) => tool.name === "add_note_to_candidate")!
    const call = { server: "ashby-work", account: "work", tool: "add_note_to_candidate", arguments: clone(note.arguments) }
    expect(() => adapters.mcpCall(call as never, context as never)).toThrow(/UNCERTAIN:/)
    expect(effects).toHaveLength(1)
    assertExpectedTransition(initial, context.state, FIXTURE_REFERENCE.expectedEffects["mcp:add_note_to_candidate"].state)
    const trace = fixtureTrace(fixture)
    expect(trace.attempts).toHaveLength(1)
    expect(trace.attempts[0]).toMatchObject({ seq: 1, accepted: true, applied: true })
    expect(trace.applications).toHaveLength(1)
    expect(trace.applications[0]).toMatchObject({
      attemptSeq: 1,
      operation: "add_note_to_candidate",
      account: "work",
      target: CANDIDATE,
    })
  })

  test("refuses malformed MCP calls, preserves caller values and counts refused attempts apart from applied effects", async () => {
    const fixture = createFixture()
    const adapters = fixtureAdapters(fixture)
    const initial = clone(FIXTURE_REFERENCE.state) as Record<string, unknown>
    const effects: { readonly operation: string; readonly account?: string; readonly target: string; readonly detail?: unknown }[] = []
    const context = contextFor(initial, "work", effects)
    const note = FIXTURE_REFERENCE.mcpTools.find((tool) => tool.name === "add_note_to_candidate")!
    const validArgs = { ...clone(note.arguments), extra: null }
    const snapshot = clone(validArgs)
    const refused = [
      { server: "ashby-foreign", account: "work", tool: "add_note_to_candidate", arguments: validArgs },
      { server: "ashby-work", account: "personal", tool: "add_note_to_candidate", arguments: validArgs },
      { server: "ashby-work", account: "work", tool: "unknown_tool", arguments: validArgs },
      { server: "ashby-work", account: "work", tool: "add_note_to_candidate", arguments: validArgs },
      { server: "ashby-work", account: "work", tool: "add_note_to_candidate", arguments: { ...validArgs, candidateId: null }, extra: null },
    ]
    for (const call of refused) {
      expect(() => adapters.mcpCall(call as never, context as never)).toThrow(/REFUSED:/)
      expect(context.state).toEqual(initial)
    }
    expect(validArgs).toEqual(snapshot)
    let trace = fixtureTrace(fixture)
    expect(trace.attempts).toHaveLength(5)
    expect(trace.attempts.every((attempt) => !attempt.accepted && !attempt.applied && attempt.rejected !== undefined)).toBe(true)
    expect(trace.attempts[3]!.call).toEqual({
      server: "ashby-work",
      account: "work",
      tool: "add_note_to_candidate",
      arguments: snapshot,
    })
    expect(trace.attempts[4]!.call).toEqual(refused[4])
    expect(trace.applications).toEqual([])

    const validCall = { server: "ashby-work", account: "work", tool: "add_note_to_candidate", arguments: clone(note.arguments) }
    const output = await adapters.mcpCall(validCall as never, context as never)
    expect(output).toEqual(FIXTURE_REFERENCE.responses.mcp.add_note_to_candidate)
    const afterSuccess = clone(context.state)
    assertExpectedTransition(initial, context.state, FIXTURE_REFERENCE.expectedEffects["mcp:add_note_to_candidate"].state)

    let afterRefusal: unknown
    try {
      await adapters.mcpCall(
        { server: "ashby-work", account: "work", tool: "add_note_to_candidate", arguments: { ...note.arguments, extra: null } } as never,
        context as never,
      )
    } catch (error) {
      afterRefusal = error
    }
    expect(afterRefusal).toBeInstanceOf(Error)
    expect((afterRefusal as Error).message).toContain("REFUSED:")
    expect(context.state).toEqual(afterSuccess)
    expect(effects).toHaveLength(1)
    trace = fixtureTrace(fixture)
    expect(trace.attempts.map((attempt) => [attempt.seq, attempt.accepted, attempt.applied])).toEqual([
      [1, false, false],
      [2, false, false],
      [3, false, false],
      [4, false, false],
      [5, false, false],
      [6, true, true],
      [7, false, false],
    ])
    expect(trace.applications).toHaveLength(1)
    expect(trace.applications[0]).toMatchObject({
      attemptSeq: 6,
      kind: "mcp",
      operation: "add_note_to_candidate",
      account: "work",
      target: CANDIDATE,
    })
  })
})
