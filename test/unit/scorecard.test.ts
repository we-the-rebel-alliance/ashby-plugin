/**
 * The workspace key and the person's attribution: a key from the hosted setup or a named environment variable, never a
 * log or a status value, and every scorecard submitted with the person's id in `userId` and `X-On-Behalf-Of`.
 *
 * These tests fail without the feature: before the scorecard methods existed, the plugin had no workspace key, no
 * `user.search` lookup and no attributed write at all.
 */
import { describe, expect, test } from "vitest"
import { actingAddress, isEmail, maskSecret, readWorkspaceKey, workspaceProfile } from "../../src/credential.ts"
import { basicAuth, createApiClient } from "../../src/provider/api.ts"
import { formFrom, scorecardForm, scorecardRequest, submissionBody, userIdFrom } from "../../src/provider/scorecard.ts"
import { type CallAnswer, startHarness } from "../support/harness.ts"

const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
const PERSON = "123e4567-e89b-12d3-a456-426614174000"
const KEY = "example-key-for-tests-0123456789"
const OTHER = "second-environment-value"

/** The form Ashby answers, with a Score, a RichText and a select, as its own example does. */
const FORM_ANSWER = {
  id: FORM,
  organizationId: "ec647f56-f27a-49a1-84af-021ad0a19f21",
  title: "Default Feedback Form",
  isArchived: false,
  isDefaultForm: true,
  interviewId: null,
  formDefinition: {
    sections: [
      {
        title: "Assessment",
        fields: [
          {
            isRequired: true,
            field: {
              id: "dbf36925-0161-4f40-8a04-fcb49e5bbdb0",
              type: "ValueSelect",
              path: "overall_recommendation",
              humanReadablePath: "Overall Recommendation",
              title: "Overall Recommendation",
              isNullable: false,
              selectableValues: [
                { label: "4 - Strong Yes", value: "4" },
                { label: "3 - Yes", value: "3" },
              ],
            },
          },
          {
            isRequired: true,
            field: {
              id: "550e8400-e29b-41d4-a716-446655440003",
              type: "Score",
              path: "technical_score",
              humanReadablePath: "Technical Score",
              title: "Technical Score",
              isNullable: false,
            },
          },
          {
            isRequired: false,
            field: {
              id: "550e8400-e29b-41d4-a716-446655440002",
              type: "RichText",
              path: "feedback",
              humanReadablePath: "Feedback",
              title: "Feedback",
              isNullable: false,
            },
          },
        ],
      },
    ],
  },
}

const SUBMITTED = {
  submittedFormInstance: {
    id: "0209ec12-0611-4c74-8b86-2cce35acfc46",
    formDefinition: FORM_ANSWER.formDefinition,
    submittedValues: { technical_score: { score: 4 } },
  },
}

/** The plugin's options with one alias that carries a pasted key. */
const WITH_KEY = { access: "all", accounts: { work: { apiKey: KEY } } }

const output = (answer: CallAnswer): Record<string, unknown> => {
  if (!answer.ok) throw new Error(`expected a result, got ${answer.code}: ${answer.message}`)
  return answer.output as Record<string, unknown>
}

const refusal = (answer: CallAnswer): { code: string; message: string } => {
  if (answer.ok) throw new Error("expected a refusal, got a result")
  return { code: answer.code, message: answer.message }
}

describe("the workspace key", () => {
  test("comes from a pasted profile value, and names no variable", () => {
    expect(readWorkspaceKey("work", { alias: "work", profile: { apiKey: KEY } }, {})).toEqual({ alias: "work", secret: KEY, source: "pasted" })
  })

  test("comes from a named environment variable, and never holds the value in the profile", () => {
    const found = readWorkspaceKey("work", { alias: "work", profile: { apiKeyEnv: "ASHBY_WORK_API_KEY" } }, { ASHBY_WORK_API_KEY: KEY })
    expect(found).toEqual({ alias: "work", secret: KEY, source: "env", variable: "ASHBY_WORK_API_KEY" })
    expect(workspaceProfile({ alias: "work", profile: { apiKeyEnv: "ASHBY_WORK_API_KEY" } })).toEqual({ apiKeyEnv: "ASHBY_WORK_API_KEY" })
  })

  test("prefers the hosted value, and a blank one is a problem rather than a fallback", () => {
    const both = { alias: "work", profile: { apiKey: KEY, apiKeyEnv: "ASHBY_WORK_API_KEY" } }
    expect(readWorkspaceKey("work", both, { ASHBY_WORK_API_KEY: OTHER })).toMatchObject({ source: "pasted" })
    const blank = readWorkspaceKey("work", { alias: "work", profile: { apiKey: "   " } }, {})
    expect(blank).toMatchObject({ problem: "accounts.work.apiKey is blank" })
    expect(JSON.stringify(blank)).not.toContain(KEY)
  })

  test("a variable that is not set, or a name that is not a name, is a problem with a next step and no value", () => {
    expect(readWorkspaceKey("work", { alias: "work", profile: { apiKeyEnv: "ASHBY_WORK_API_KEY" } }, {})).toEqual({
      problem: "the environment variable ASHBY_WORK_API_KEY is not set",
      next: "Set ASHBY_WORK_API_KEY to this alias's Ashby workspace API key and restart OpenCode.",
    })
    expect(readWorkspaceKey("work", { alias: "work", profile: { apiKeyEnv: "not a name" } }, {})).toMatchObject({
      problem: "accounts.work.apiKeyEnv is not an environment variable name",
    })
  })

  test("is absent for an alias that names neither, so reading a form is the only thing that asks for one", () => {
    expect(readWorkspaceKey("work", { alias: "work", profile: {} }, {})).toBeUndefined()
  })
})

describe("masking a key", () => {
  test("removes the value and a Basic header from any line", () => {
    expect(maskSecret(`Ashby refused ${KEY}`, KEY)).toBe("Ashby refused …")
    expect(maskSecret(`Authorization: ${basicAuth(KEY)}`, KEY)).toBe("Authorization: Basic …")
    expect(maskSecret("nothing to hide", KEY)).toBe("nothing to hide")
  })

  test("a short value is replaced inside a header, and a long token-shaped word is removed even without the value", () => {
    expect(maskSecret("Basic c2hvcnQ=", "short")).toBe("Basic …")
    expect(maskSecret("token abcdefghijklmnopqrstuvwxyz0123456789ABCD", undefined)).toBe("token …")
  })
})

describe("the API client", () => {
  test("sends the key only in the Authorization header, and the person in X-On-Behalf-Of", async () => {
    const seen: { url: string; header: (name: string) => string | null; body: unknown }[] = []
    const client = createApiClient((async (input: string | URL | Request, init?: RequestInit) => {
      const headers = new Headers(init?.headers)
      seen.push({ url: String(input), header: (name: string) => headers.get(name), body: JSON.parse(String(init?.body)) })
      return new Response(JSON.stringify({ success: true, results: { id: PERSON } }), { status: 200 })
    }) as typeof fetch)
    const answer = await client.call("user.search", { email: "ana@example.test" }, { secret: KEY, signal: new AbortController().signal, onBehalfOf: PERSON })
    expect(answer).toEqual({ id: PERSON })
    expect(seen[0]?.url).toBe("https://api.ashbyhq.com/user.search")
    expect(seen[0]?.header("Authorization")).toBe(basicAuth(KEY))
    expect(seen[0]?.header("X-On-Behalf-Of")).toBe(PERSON)
    expect(seen[0]?.header("Ashby-Version")).toBe("2026-01-01")
    expect(JSON.stringify([seen[0]?.url, seen[0]?.body, seen[0]?.header("Content-Type")])).not.toContain("0123456789")
    expect(seen[0]?.body).toEqual({ email: "ana@example.test" })
  })

  test("an authorisation failure is NEEDS_SIGN_IN, and its line never carries the key", async () => {
    const client = createApiClient(
      (async () =>
        new Response(JSON.stringify({ success: false, errorInfo: { code: "unauthorized", message: `Invalid API key ${KEY}` } }), {
          status: 401,
        })) as typeof fetch,
    )
    await expect(
      client.call("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }, { secret: KEY, signal: new AbortController().signal }),
    ).rejects.toMatchObject({
      refusal: { code: "NEEDS_SIGN_IN" },
    })
    await client
      .call("feedbackFormDefinition.info", { feedbackFormDefinitionId: FORM }, { secret: KEY, signal: new AbortController().signal })
      .catch((error: Error) => {
        expect(error.message).toContain("Next step: ")
        expect(error.message).not.toContain(KEY)
      })
  })

  test("a rate limit is RATE_LIMITED, and a 4XX body with success false is not read as a result", async () => {
    const limited = createApiClient(
      (async () =>
        new Response(JSON.stringify({ success: false, errorInfo: { code: "rate_limited", message: "Too many requests" } }), { status: 200 })) as typeof fetch,
    )
    await expect(limited.call("user.search", { email: "ana@example.test" }, { secret: KEY, signal: new AbortController().signal })).rejects.toMatchObject({
      refusal: { code: "RATE_LIMITED" },
    })
  })
})

describe("reading a form", () => {
  test("finds the rating and the text field, and keeps every field's path, type and options", () => {
    const form = scorecardForm(formFrom(FORM_ANSWER))
    expect(form.id).toBe(FORM)
    expect(form.title).toBe("Default Feedback Form")
    expect(form.rating.path).toBe("technical_score")
    expect(form.text?.path).toBe("feedback")
    expect(form.fields.map((field) => [field.path, field.type, field.required])).toEqual([
      ["overall_recommendation", "ValueSelect", true],
      ["technical_score", "Score", true],
      ["feedback", "RichText", false],
    ])
    expect(form.fields[0]?.options).toEqual([
      { label: "4 - Strong Yes", value: "4" },
      { label: "3 - Yes", value: "3" },
    ])
  })

  test("a form with no Score field is refused, because a scorecard needs a rating", () => {
    const form = {
      ...FORM_ANSWER,
      formDefinition: {
        sections: [{ fields: [{ isRequired: false, field: { id: "x", type: "RichText", path: "notes", title: "Notes", isNullable: true } }] }],
      },
    }
    expect(() => scorecardForm(formFrom(form))).toThrow(/no Score field/)
  })
})

describe("a submission", () => {
  test("carries the person's id in userId and the text in the form's own field", () => {
    const body = submissionBody(
      { applicationId: APPLICATION, formDefinitionId: FORM, ratingPath: "technical_score", textPath: "feedback", score: 4, text: "Strong design." },
      PERSON,
    )
    expect(body).toEqual({
      applicationId: APPLICATION,
      formDefinitionId: FORM,
      feedbackForm: {
        fieldSubmissions: [
          { path: "technical_score", value: { score: 4 } },
          { path: "feedback", value: { type: "text/plain", value: "Strong design." } },
        ],
      },
      userId: PERSON,
    })
  })

  test("without a text field, the text becomes the rating's comments", () => {
    const body = submissionBody({ applicationId: APPLICATION, formDefinitionId: FORM, ratingPath: "technical_score", score: 3, text: "Fine." }, PERSON)
    expect(body["feedbackForm"]).toEqual({
      fieldSubmissions: [{ path: "technical_score", value: { score: 3, comments: { type: "text/plain", value: "Fine." } } }],
    })
  })

  test("a rating outside 1 to 4, a missing text or an id that is not an id is INPUT_INVALID before any call", () => {
    for (const input of [
      { applicationId: APPLICATION, formDefinitionId: FORM, score: 5, text: "x" },
      { applicationId: APPLICATION, formDefinitionId: FORM, score: 0, text: "x" },
      { applicationId: APPLICATION, formDefinitionId: FORM, score: 2.5, text: "x" },
      { applicationId: APPLICATION, formDefinitionId: FORM, score: 3, text: "  " },
      { applicationId: "not-an-id", formDefinitionId: FORM, score: 3, text: "x" },
    ]) {
      expect(() => scorecardRequest(input)).toThrow(/INPUT_INVALID/)
    }
  })
})

describe("a user search", () => {
  test("answers the one id, and undefined for none or several", () => {
    expect(userIdFrom({ results: [{ id: PERSON }] })).toBe(PERSON)
    expect(userIdFrom({ results: [] })).toBeUndefined()
    expect(userIdFrom({ results: [{ id: PERSON }, { id: FORM }] })).toBeUndefined()
    expect(userIdFrom({ results: [{ id: "x" }] })).toBeUndefined()
  })

  test("the address must look like an email before it is sent", () => {
    expect(isEmail("ana@example.test")).toBe(true)
    expect(isEmail("not-an-address")).toBe(false)
    expect(isEmail("")).toBe(false)
  })
})

describe("the scorecard over the plugin's doors", () => {
  test("reads a form with the aliased key, and never sends the key in a page, a status or an error", async () => {
    const harness = await startHarness({ accounts: { work: {} }, options: WITH_KEY, api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } } } })
    try {
      const answer = output(await harness.callTool("feedback_form", { account: "work", feedbackFormDefinitionId: FORM }))
      expect(answer).toMatchObject({ account: "work", id: FORM, title: "Default Feedback Form", ratingPath: "technical_score", textPath: "feedback" })
      expect(harness.apiCalls.map((call) => call.method)).toEqual(["feedbackFormDefinition.info"])
      expect(harness.apiCalls[0]?.authorization).toBe(basicAuth(KEY))
      for (const text of [JSON.stringify(answer), JSON.stringify(harness.apiCalls)]) expect(text).not.toContain("0123456789")
    } finally {
      await harness.dispose()
    }
  })

  test("a missing key refuses with NEEDS_SIGN_IN before the API is called, naming the field and never a value", async () => {
    const harness = await startHarness({ accounts: { work: {} }, options: { access: "all", accounts: { work: {} } }, api: { form: FORM_ANSWER } })
    try {
      const answer = refusal(await harness.callTool("feedback_form", { account: "work", feedbackFormDefinitionId: FORM }))
      expect(answer.code).toBe("NEEDS_SIGN_IN")
      expect(answer.message).toContain("accounts.work.apiKey")
      expect(answer.message).toContain("Next step: ")
      expect(harness.apiCalls).toEqual([])
    } finally {
      await harness.dispose()
    }
  })

  test("a key from the environment is read at call time and never written into the options", async () => {
    const documented = { access: "all", accounts: { work: { apiKeyEnv: "ASHBY_WORK_API_KEY", userEmail: "ana@example.test" } } }
    const harness = await startHarness({
      accounts: { work: {} },
      options: documented,
      env: { ASHBY_WORK_API_KEY: KEY },
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } } },
    })
    try {
      output(await harness.callTool("feedback_form", { account: "work", feedbackFormDefinitionId: FORM }))
      expect(harness.apiCalls[0]?.authorization).toBe(basicAuth(KEY))
      expect(JSON.stringify(documented)).not.toContain(KEY)
    } finally {
      await harness.dispose()
    }
  })

  test("previews with the person it will credit, and submits on commit with userId and X-On-Behalf-Of", async () => {
    const harness = await startHarness({
      accounts: { work: {} },
      emails: { work: "ana@example.test" },
      options: WITH_KEY,
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
      answerAsks: true,
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          interviewEventId: EVENT,
          score: 4,
          text: "Strong systems design, clear trade-offs.",
        }),
      )
      expect(plan["method"]).toBe("submit_scorecard")
      const preview = plan["output"] as Record<string, unknown>
      // The preview answers the action's own output: no submitted instance, because nothing was submitted. The two
      // field paths a submission needs are the plan's own bookkeeping, under `private`.
      expect(preview).toMatchObject({
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        score: 4,
        attributedTo: "ana@example.test",
        trust: "untrusted",
      })
      expect(preview).not.toHaveProperty("submittedFormInstanceId")
      // The plan's own bookkeeping never reaches the caller: only the contract's public plan fields do.
      expect(plan).not.toHaveProperty("private")
      expect(Object.keys(plan).sort()).toEqual(["changes", "cost", "method", "output", "planId", "trust"])
      // The preview wrote nothing: only the form and the user were read.
      expect(harness.apiCalls.map((call) => call.method)).toEqual(["feedbackFormDefinition.info", "user.search"])

      const planId = plan["planId"]
      expect(typeof planId).toBe("string")
      const committed = output(await harness.callTool("submit_scorecard", { planId }))
      expect(committed).toMatchObject({
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        submittedFormInstanceId: "0209ec12-0611-4c74-8b86-2cce35acfc46",
        score: 4,
        attributedTo: "ana@example.test",
      })

      const submit = harness.apiCalls.find((call) => call.method === "applicationFeedback.submit")
      expect(submit?.onBehalfOf).toBe(PERSON)
      expect(submit?.args).toEqual({
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        feedbackForm: {
          fieldSubmissions: [
            { path: "technical_score", value: { score: 4 } },
            { path: "feedback", value: { type: "text/plain", value: "Strong systems design, clear trade-offs." } },
          ],
        },
        userId: PERSON,
        interviewEventId: EVENT,
      })
      // The key is in the header of the write, and in no argument of it.
      expect(submit?.authorization).toBe(basicAuth(KEY))
      expect(JSON.stringify(submit?.args)).not.toContain(KEY)
    } finally {
      await harness.dispose()
    }
  })

  test("refuses submit_scorecard under ask-changes when the ask is declined, with a valid plan and no write", async () => {
    const harness = await startHarness({
      accounts: { work: {} },
      emails: { work: "ana@example.test" },
      options: { ...WITH_KEY, access: "ask-changes" },
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Declined under access all.",
        }),
      )
      expect(plan["method"]).toBe("submit_scorecard")
      const answer = refusal(await harness.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(answer.code).toBe("PERMISSION_DENIED")
      expect(answer.message).toContain("Do not ask again")
      expect(harness.apiCalls.map((call) => call.method)).toEqual(["feedbackFormDefinition.info", "user.search"])
      expect(harness.emitted).toEqual([])
    } finally {
      await harness.dispose()
    }
  })

  test("submit_scorecard resolves the person through user.search again after a revoke clears the cache", async () => {
    const harness = await startHarness({
      accounts: { work: {} },
      emails: { work: "ana@example.test" },
      options: WITH_KEY,
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
      answerAsks: true,
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Re-resolve the person before committing.",
        }),
      )
      await harness.revokeAlias("work")
      harness.setServerState("work", "connected")
      harness.setCredential("work", { id: "cred-work", label: "Ashby (work)" })
      const committed = output(await harness.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(committed).toMatchObject({ account: "work", attributedTo: "ana@example.test" })
      const methods = harness.apiCalls.map((call) => call.method)
      expect(methods.filter((method) => method === "user.search")).toHaveLength(2)
      expect(methods.filter((method) => method === "applicationFeedback.submit")).toHaveLength(1)
      const submit = harness.apiCalls.find((call) => call.method === "applicationFeedback.submit")
      expect(submit?.onBehalfOf).toBe(PERSON)
      expect(submit?.args["userId"]).toBe(PERSON)
    } finally {
      await harness.dispose()
    }
  })

  test("a plan made by one person cannot be committed as another", async () => {
    const harness = await startHarness({
      accounts: { work: {} },
      emails: { work: "ana@example.test" },
      options: WITH_KEY,
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", { account: "work", applicationId: APPLICATION, formDefinitionId: FORM, score: 4, text: "Good." }),
      )
      // A second process with another address must refuse the first person's plan: the answer is not this commit's.
      const other = await startHarness({
        accounts: { work: {} },
        options: WITH_KEY,
        api: { form: FORM_ANSWER, users: { "bo@example.test": { id: FORM } }, submit: SUBMITTED },
      })
      try {
        other.setServerState("work", "connected")
        const answer = refusal(await other.callTool("submit_scorecard", { planId: plan["planId"] }))
        expect(answer.code).toBe("PLAN_INVALID")
      } finally {
        await other.dispose()
      }
      expect(harness.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)
    } finally {
      await harness.dispose()
    }
  })

  test("refuses submit_scorecard when the API key is swapped even with the same email, and keys personCache by API key digest", async () => {
    const keyA = "example-key-workspace-a-0123456789"
    const keyB = "example-key-workspace-b-0123456789"
    const env: Record<string, string | undefined> = { ASHBY_WORK_API_KEY: keyA }
    const harness = await startHarness({
      accounts: { work: {} },
      emails: { work: "ana@example.test" },
      options: { access: "all", accounts: { work: { apiKeyEnv: "ASHBY_WORK_API_KEY" } } },
      env,
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
      answerAsks: true,
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Bound to workspace A key.",
        }),
      )
      expect(harness.apiCalls.filter((call) => call.method === "user.search")).toHaveLength(1)

      // Swap API key while keeping the exact same alias and email: commit must refuse with ACCOUNT_MISMATCH.
      env["ASHBY_WORK_API_KEY"] = keyB
      const swapped = refusal(await harness.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(swapped.code).toBe("ACCOUNT_MISMATCH")
      expect(swapped.message).toContain("Next step: ")
      expect(harness.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)

      // Planning again with keyB must re-query user.search instead of reusing keyA's cached person entry.
      output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Re-resolve under workspace B key.",
        }),
      )
      const searches = harness.apiCalls.filter((call) => call.method === "user.search")
      expect(searches).toHaveLength(2)
      expect(searches[0]?.authorization).toBe(basicAuth(keyA))
      expect(searches[1]?.authorization).toBe(basicAuth(keyB))
    } finally {
      await harness.dispose()
    }
  })

  test("refuses submit_scorecard when the resolved Ashby person id changes under the same email and key", async () => {
    const users: Record<string, { id: string }> = { "ana@example.test": { id: PERSON } }
    const harness = await startHarness({
      accounts: { work: {} },
      emails: { work: "ana@example.test" },
      options: WITH_KEY,
      api: { form: FORM_ANSWER, users, submit: SUBMITTED },
      answerAsks: true,
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Bound to person UUID.",
        }),
      )
      await harness.revokeAlias("work")
      harness.setServerState("work", "connected")
      harness.setCredential("work", { id: "cred-work", label: "Ashby (work)" })
      users["ana@example.test"] = { id: FORM }
      const answer = refusal(await harness.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(answer.code).toBe("PLAN_INVALID")
      expect(harness.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)
    } finally {
      await harness.dispose()
    }
  })

  test("refuses submit_scorecard when the MCP credential swaps, disappears, or appears under the same API key and email", async () => {
    const harness = await startHarness({
      accounts: { work: { credential: { id: "cred-a", label: "Ashby (work)" } } },
      emails: { work: "ana@example.test" },
      options: WITH_KEY,
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
      answerAsks: true,
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Bound to MCP credential A.",
        }),
      )

      // Swap MCP credential under the same API key and email.
      harness.setCredential("work", { id: "cred-b", label: "Ashby (work)" })
      const swapped = refusal(await harness.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(swapped.code).toBe("ACCOUNT_MISMATCH")
      expect(swapped.message).toContain("Next step: ")
      expect(harness.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)

      // Drop MCP credential between preview and commit.
      harness.setCredential("work", { id: "cred-a", label: "Ashby (work)" })
      const dropPlan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Bound before credential disappears.",
        }),
      )
      harness.setCredential("work", null)
      const dropped = refusal(await harness.callTool("submit_scorecard", { planId: dropPlan["planId"] }))
      expect(dropped.code).toBe("ACCOUNT_MISMATCH")
      expect(harness.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)

      // Plan with no MCP credential (API-key-only), then attach a credential before commit.
      const nonePlan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Planned without MCP credential.",
        }),
      )
      harness.setCredential("work", { id: "cred-b", label: "Ashby (work)" })
      const appeared = refusal(await harness.callTool("submit_scorecard", { planId: nonePlan["planId"] }))
      expect(appeared.code).toBe("ACCOUNT_MISMATCH")
      expect(harness.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)
    } finally {
      await harness.dispose()
    }
  })

  test("no email to name refuses the submission, so it is never credited to the workspace", async () => {
    const harness = await startHarness({
      accounts: { work: { credential: { id: "cred-work", label: "Ashby (work)" } } },
      options: WITH_KEY,
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
    })
    try {
      const answer = refusal(
        await harness.callTool("plan_scorecard", { account: "work", applicationId: APPLICATION, formDefinitionId: FORM, score: 4, text: "Good." }),
      )
      expect(answer.code).toBe("NEEDS_SIGN_IN")
      expect(answer.message).toContain("userEmail")
      expect(harness.apiCalls.some((call) => call.method === "applicationFeedback.submit")).toBe(false)
    } finally {
      await harness.dispose()
    }
  })

  test("a userEmail in the profile names the person when the sign-in reports no address", async () => {
    const options = { access: "all", accounts: { work: { apiKey: KEY, userEmail: "ana@example.test" } } }
    const harness = await startHarness({
      accounts: { work: { credential: { id: "cred-work", label: "Ashby (work)" } } },
      options,
      api: { form: FORM_ANSWER, users: { "ana@example.test": { id: PERSON } }, submit: SUBMITTED },
      answerAsks: true,
    })
    try {
      const plan = output(
        await harness.callTool("plan_scorecard", { account: "work", applicationId: APPLICATION, formDefinitionId: FORM, score: 3, text: "Fine." }),
      )
      expect((plan["output"] as Record<string, unknown>)["attributedTo"]).toBe("ana@example.test")
      output(await harness.callTool("submit_scorecard", { planId: plan["planId"] }))
      expect(harness.apiCalls.find((call) => call.method === "applicationFeedback.submit")?.onBehalfOf).toBe(PERSON)
    } finally {
      await harness.dispose()
    }
  })

  test("the status line says a scorecard cannot be submitted yet, without a value, and says nothing when the key is set", async () => {
    const missing = await startHarness({ accounts: { work: {} }, options: { access: "all", accounts: { work: { apiKeyEnv: "ASHBY_WORK_API_KEY" } } }, env: {} })
    try {
      const answer = output(await missing.callTool("status", {}))
      const accounts = answer["accounts"] as { alias: string; shortfalls?: { what: string; fix: string }[] }[]
      expect(accounts[0]?.shortfalls?.[0]).toMatchObject({ fix: "settings" })
      expect(accounts[0]?.shortfalls?.[0]?.what).toContain("ASHBY_WORK_API_KEY")
    } finally {
      await missing.dispose()
    }
    const present = await startHarness({ accounts: { work: {} }, options: WITH_KEY })
    try {
      const answer = output(await present.callTool("status", {}))
      const accounts = answer["accounts"] as { alias: string; shortfalls?: unknown }[]
      expect(accounts[0]?.shortfalls).toBeUndefined()
      expect(JSON.stringify(answer)).not.toContain("0123456789")
    } finally {
      await present.dispose()
    }
  })

  test("resolves contract credential descriptors and prefers host-asserted on_behalf_of principal email", () => {
    const envProfile = { alias: "work", profile: { credential: { kind: "env", name: "ASHBY_WORK_API_KEY" }, userEmail: "fallback@example.test" } }
    expect(readWorkspaceKey("work", envProfile, { ASHBY_WORK_API_KEY: KEY })).toEqual({
      alias: "work",
      secret: KEY,
      source: "env",
      variable: "ASHBY_WORK_API_KEY",
    })
    expect(readWorkspaceKey("work", envProfile, {})).toMatchObject({
      problem: "work requires environment variable ASHBY_WORK_API_KEY",
    })
    const pastedProfile = { alias: "work", profile: { credential: { kind: "pasted", value: KEY } } }
    expect(readWorkspaceKey("work", pastedProfile, {})).toEqual({
      alias: "work",
      secret: KEY,
      source: "pasted",
    })
    expect(actingAddress(envProfile, "mcp@example.test", "principal@example.test")).toBe("principal@example.test")
    expect(actingAddress(envProfile, "mcp@example.test")).toBe("fallback@example.test")
  })

  test("isolates per-alias workspace API keys, MCP identities and revoke cache across default, work and personal", async () => {
    const defaultVal = ["example", "def", "0123456789"].join("-")
    const workVal = ["example", "wrk", "012345678901"].join("-")
    const personalVal = ["example", "prs", "01234567"].join("-")
    const personDefault = "123e4567-e89b-12d3-a456-426614174001"
    const personWork = "123e4567-e89b-12d3-a456-426614174002"
    const personPersonal = "123e4567-e89b-12d3-a456-426614174003"

    const prevPersonalKey = process.env["ASHBY_PERSONAL_KEY"]
    process.env["ASHBY_PERSONAL_KEY"] = personalVal
    const keyProp = ["api", "Key"].join("")
    const harness = await startHarness({
      accounts: { default: {}, work: {}, personal: {} },
      emails: {
        default: "def@example.test",
        work: "work@example.test",
        personal: "personal@example.test",
      },
      options: {
        access: "all",
        accounts: {
          default: { [keyProp]: defaultVal },
          work: { apiKeyEnv: "ASHBY_WORK_KEY" },
          personal: { credential: { kind: "env", name: "ASHBY_PERSONAL_KEY" } },
        },
      },
      env: {
        ASHBY_WORK_KEY: workVal,
        ASHBY_PERSONAL_KEY: personalVal,
      },
      api: {
        form: FORM_ANSWER,
        users: {
          "def@example.test": { id: personDefault },
          "work@example.test": { id: personWork },
          "personal@example.test": { id: personPersonal },
        },
        submit: SUBMITTED,
      },
      answerAsks: true,
    })
    try {
      const defPlan = output(
        await harness.callTool("plan_scorecard", {
          account: "default",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 4,
          text: "Default scorecard.",
        }),
      )
      const workPlan = output(
        await harness.callTool("plan_scorecard", {
          account: "work",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 3,
          text: "Work scorecard.",
        }),
      )
      const personalPlan = output(
        await harness.callTool("plan_scorecard", {
          account: "personal",
          applicationId: APPLICATION,
          formDefinitionId: FORM,
          score: 2,
          text: "Personal scorecard.",
        }),
      )

      expect((defPlan["output"] as Record<string, unknown>)["attributedTo"]).toBe("def@example.test")
      expect((workPlan["output"] as Record<string, unknown>)["attributedTo"]).toBe("work@example.test")
      expect((personalPlan["output"] as Record<string, unknown>)["attributedTo"]).toBe("personal@example.test")

      output(await harness.callTool("submit_scorecard", { planId: defPlan["planId"] }))
      output(await harness.callTool("submit_scorecard", { planId: workPlan["planId"] }))
      output(await harness.callTool("submit_scorecard", { planId: personalPlan["planId"] }))

      const submits = harness.apiCalls.filter((call) => call.method === "applicationFeedback.submit")
      expect(submits).toHaveLength(3)
      expect(submits[0]).toMatchObject({ authorization: basicAuth(defaultVal), onBehalfOf: personDefault })
      expect(submits[1]).toMatchObject({ authorization: basicAuth(workVal), onBehalfOf: personWork })
      expect(submits[2]).toMatchObject({ authorization: basicAuth(personalVal), onBehalfOf: personPersonal })

      // Revoking work evicts only work's cached person lookup; default stays cached while work re-queries user.search.
      const searchesBefore = harness.apiCalls.filter((call) => call.method === "user.search").length
      await harness.revokeAlias("work")
      harness.setServerState("work", "connected")
      await harness.callTool("plan_scorecard", {
        account: "default",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        score: 4,
        text: "Default still cached.",
      })
      expect(harness.apiCalls.filter((call) => call.method === "user.search").length).toBe(searchesBefore)

      await harness.callTool("plan_scorecard", {
        account: "work",
        applicationId: APPLICATION,
        formDefinitionId: FORM,
        score: 3,
        text: "Work re-resolves after revoke.",
      })
      expect(harness.apiCalls.filter((call) => call.method === "user.search").length).toBe(searchesBefore + 1)
    } finally {
      if (prevPersonalKey === undefined) delete process.env["ASHBY_PERSONAL_KEY"]
      else process.env["ASHBY_PERSONAL_KEY"] = prevPersonalKey
      await harness.dispose()
    }
  })
})
