/**
 * The programmatic Ashby synthetic fixture: identity, immutable reference, strict boundaries and exact effects.
 *
 * These are direct fixture tests (not a generic `runConformance` pass): the reference is captured before the factory
 * runs, a separately loaded public factory is exercised, the trusted identity is checked, every mutating adapter is
 * compared with its declared before/after state transition and exact response, and refused calls prove full ordered
 * boundary traces, attempt counting separate from application, caller-value preservation and sibling isolation.
 */
import { type SyntheticProviderFixtureSpec, syntheticProviderFixture } from "@we-the-rebel-alliance/plugin-contract/kit"
import { describe, expect, test } from "vitest"
import {
  APPLICATION,
  CANDIDATE,
  createFixture,
  EVENT,
  FIXTURE_REFERENCE,
  FORM,
  fixtureAdapters,
  fixtureTrace,
  NEW_SCORECARD,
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
  test("captures the reference before invoking a separately loaded public factory and compares its trusted result", async () => {
    const referenceBefore = clone(FIXTURE_REFERENCE)
    expect(Object.isFrozen(FIXTURE_REFERENCE)).toBe(true)
    expect(Object.isFrozen(FIXTURE_REFERENCE.state)).toBe(true)
    expect(Object.isFrozen(FIXTURE_REFERENCE.expectedEffects)).toBe(true)
    const resolved = import.meta.resolve("@we-the-rebel-alliance/plugin-contract/conformance")
    const separatelyLoaded = (await import(`${resolved}?separate=ashby-fixture`)) as {
      readonly syntheticProviderFixture: (spec: unknown) => ReturnType<typeof syntheticProviderFixture>
    }
    let calls = 0
    let captured: Record<string, unknown> | undefined
    const fixture = createFixture((spec) => {
      calls += 1
      const extended = spec as unknown as {
        readonly fetch?: unknown
        readonly mcp: { readonly tools: unknown; readonly call?: unknown }
        readonly answerAsk: (ask: { readonly probe: string }) => string
      }
      captured = {
        plugin: spec.plugin,
        accounts: clone(spec.accounts),
        state: clone(spec.state),
        inputs: clone(spec.inputs),
        expectedEffects: clone(spec.expectedEffects),
        hasFetch: typeof extended.fetch === "function",
        mcpTools: clone(extended.mcp.tools),
        hasMcpCall: typeof extended.mcp.call === "function",
        answerRefusal: extended.answerAsk({ probe: "refusal" }),
        answerApproval: extended.answerAsk({ probe: "approval" }),
      }
      return separatelyLoaded.syntheticProviderFixture(spec)
    })
    expect(calls).toBe(1)
    expect(fixture.plugin).toBe(PLUGIN)
    expect(fixture.plugin).toBe(referenceBefore.plugin)
    expect(fixture.accounts).toEqual(referenceBefore.accounts)
    expect(fixture.state).toEqual(referenceBefore.state)
    expect(fixture.inputs).toEqual(referenceBefore.inputs)
    expect(fixture.expectedEffects).toEqual(referenceBefore.expectedEffects)
    expect(captured).toEqual({
      plugin: referenceBefore.plugin,
      accounts: referenceBefore.accounts,
      state: referenceBefore.state,
      inputs: referenceBefore.inputs,
      expectedEffects: referenceBefore.expectedEffects,
      hasFetch: true,
      mcpTools: referenceBefore.mcpTools,
      hasMcpCall: true,
      answerRefusal: "deny",
      answerApproval: "approve",
    })
    expect(FIXTURE_REFERENCE).toEqual(referenceBefore)
    expect(fixture).not.toBe(createFixture())
    expect(createFixture().plugin).toBe(PLUGIN)
  })

  test("keeps newer-kit options and controlled MCP status opt-in without changing the pinned base identity", () => {
    const options = { oauth: { redirectUri: "https://client.example.test/connected" } }
    const mcpStatus = {
      "ashby-work": { status: "failed" as const, error: "synthetic failure" },
      "ashby-personal": { status: "connected" as const },
    }
    let capturedOptions: unknown
    let capturedStatus: unknown
    const fixture = createFixture({ options, mcpStatus }, (spec) => {
      const extended = spec as unknown as { readonly options?: unknown; readonly mcpStatus?: unknown }
      capturedOptions = extended.options
      capturedStatus = extended.mcpStatus
      return syntheticProviderFixture(spec as SyntheticProviderFixtureSpec)
    })
    expect(fixture.plugin).toBe(PLUGIN)
    expect(capturedOptions).toEqual(options)
    expect(capturedStatus).toEqual(mcpStatus)
    expect(fixture.state).toEqual(FIXTURE_REFERENCE.state)
    expect(fixture.inputs).toEqual(FIXTURE_REFERENCE.inputs)
    expect(fixture.expectedEffects).toEqual(FIXTURE_REFERENCE.expectedEffects)
  })

  test("rejects an untrusted factory result or a result whose plugin identity differs from the reference", () => {
    expect(() => createFixture((() => ({ kind: "synthetic-provider-fixture", plugin: PLUGIN })) as never)).toThrow(/SYNTHETIC_FIXTURE_UNTRUSTED/)
    expect(() =>
      createFixture((spec) =>
        syntheticProviderFixture({
          plugin: "other",
          accounts: spec.accounts,
          state: spec.state,
          inputs: spec.inputs,
          expectedEffects: spec.expectedEffects,
        }),
      ),
    ).toThrow(/does not match reference/)
  })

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
    const personalBody = { ...validSubmitBody(PERSONAL_APPLICATION), userId: "123e4567-e89b-12d3-a456-426614174001" }
    const submitted = await adapters.fetch(
      submitRequest(personalBody, PERSONAL_API_KEY, "personal", "123e4567-e89b-12d3-a456-426614174001") as never,
      context as never,
    )
    expect(submitted).toEqual({ status: 200, body: FIXTURE_REFERENCE.responses.fetch.personal["applicationFeedback.submit"] })
    expect(context.state["work"]).toEqual(FIXTURE_REFERENCE.state.work)
    expect(context.state["personal"]).not.toEqual(FIXTURE_REFERENCE.state.personal)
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
