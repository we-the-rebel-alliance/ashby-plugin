/**
 * Ashby's public API client: the one place `api.ashbyhq.com` is named once the MCP endpoint is, and the only code that
 * sends a workspace key.
 *
 * Ashby's API is RPC style: `POST https://api.ashbyhq.com/<category>.<method>`, HTTP Basic auth with the workspace API
 * key as the username and an empty password, `Content-Type: application/json`, and an optional `Ashby-Version`. A
 * failure that would be a 4XX arrives as HTTP 200 with `success: false` and `errorInfo { code, message, requestId }`, so
 * both the status and the envelope decide. Every text this module builds for a caller is passed through
 * `maskSecret`, and the key is placed only in the `Authorization` header.
 *
 * `X-On-Behalf-Of` names the person a write is attributed to; Ashby needs the key's "Allow acting on behalf of a user"
 * setting, an enabled user in the same organisation, and the user id `user.search` returns.
 */
import { redactReason } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import { maskSecret } from "../credential.ts"

/** Ashby's public API: the second endpoint this package names, beside its MCP server. */
const API_ENDPOINT = "https://api.ashbyhq.com"

/** The API version every request pins, so a credential's default cannot move a call's shape under the plugin. */
const API_VERSION = "2026-01-01"

/** The header Ashby reads a person's attribution from. */
const ON_BEHALF_HEADER = "X-On-Behalf-Of"
/** The most bytes of one answer the plugin reads: a form or a user search is small, and a runaway body is refused. */
const MAX_ANSWER_BYTES = 1_048_576

/** How long one call may take before it is `UNAVAILABLE`: a form read and a submission are both quick. */
const TIMEOUT_MS = 30_000

/** A call's inputs: the alias's key, the method, its arguments and the call's signal. */
export interface ApiCall {
  /** The workspace key's value. It is placed in the `Authorization` header and nowhere else. */
  readonly secret: string
  readonly signal: AbortSignal
  /** The Ashby user id a write is attributed to, when the call attributes one. */
  readonly onBehalfOf?: string | undefined
}

/** One list page's answers: its results and the envelope's own continuation facts. */
export interface ApiPage {
  readonly results: unknown
  readonly moreDataAvailable?: boolean
  readonly nextCursor?: string
  readonly syncToken?: string
}

/** A client over one fetch, so a test can answer without a network. */
export interface ApiClient {
  /** One `<category>.<method>` call, answering its `results`; a failure is a `RegisterError` in the contract's form. */
  call(method: string, args: Readonly<Record<string, unknown>>, call: ApiCall): Promise<unknown>
  /** One list call, answering its `results` together with any `moreDataAvailable`, `nextCursor` and `syncToken`. */
  page(method: string, args: Readonly<Record<string, unknown>>, call: ApiCall): Promise<ApiPage>
}

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)

/** Basic auth's value for a workspace key: the key as the username and an empty password. */
export function basicAuth(secret: string): string {
  return `Basic ${Buffer.from(`${secret}:`, "utf8").toString("base64")}`
}

/** One line from Ashby's own error, redacted and cut, with the key removed first. */
function lineOf(value: unknown, secret: string): string {
  const raw = typeof value === "string" ? value : ""
  const one = maskSecret(raw, secret).split(/\r?\n/, 1)[0] ?? ""
  return redactReason(one)
}

/** Ashby's `errorInfo` as a refusal: an authorisation failure is a sign-in problem, a rate limit its own code. */
function refusalFor(status: number, body: unknown, method: string, secret: string): RegisterError {
  const errorInfo = record(body) && record(body["errorInfo"]) ? body["errorInfo"] : {}
  const code = typeof errorInfo["code"] === "string" ? errorInfo["code"] : ""
  const message = lineOf(errorInfo["message"], secret)
  const detail = message === "No reason was given." ? "" : `: ${message}`
  if (status === 401 || status === 403 || /api.?key|auth|permission|forbidden|unauthori[sz]ed/i.test(`${code} ${message}`)) {
    return new RegisterError(
      refusal(
        "NEEDS_SIGN_IN",
        `Ashby refused the workspace API key for ${method}${detail}`,
        "Check the key's permissions: it needs candidatesRead, candidatesWrite, jobsRead, feedbackFormDefinitionsRead and organizationRead, and Allow acting on behalf of a user.",
      ),
    )
  }
  if (status === 429 || /rate.?limit|too many requests/i.test(`${code} ${message}`)) {
    return new RegisterError(refusal("RATE_LIMITED", `Ashby's ${method} hit Ashby's rate limit${detail}`, "Wait a minute, then call again."))
  }
  return new RegisterError(refusal("UNAVAILABLE", `Ashby's ${method} failed (HTTP ${status})${detail}`, "Try again; if it keeps failing, call status."))
}

/** The plugin's Ashby API client. */
export function createApiClient(fetchImpl: typeof fetch = fetch): ApiClient {
  async function page(method: string, args: Readonly<Record<string, unknown>>, call: ApiCall): Promise<ApiPage> {
    call.signal.throwIfAborted()
    const headers: Record<string, string> = {
      Authorization: basicAuth(call.secret),
      "Content-Type": "application/json",
      Accept: "application/json",
      "Ashby-Version": API_VERSION,
    }
    if (call.onBehalfOf !== undefined) headers[ON_BEHALF_HEADER] = call.onBehalfOf
    let response: Response
    try {
      response = await fetchImpl(`${API_ENDPOINT}/${method}`, {
        method: "POST",
        headers,
        body: JSON.stringify(args),
        signal: AbortSignal.any([call.signal, AbortSignal.timeout(TIMEOUT_MS)]),
      })
    } catch (error) {
      if (call.signal.aborted) throw error
      const detail = lineOf(error instanceof Error ? error.message : error, call.secret)
      throw new RegisterError(
        refusal("UNAVAILABLE", `Ashby's ${method} did not answer: ${detail}`, "Check the network, then try again; if it keeps failing, call status."),
      )
    }
    const text = await response.text().catch(() => "")
    if (Buffer.byteLength(text) > MAX_ANSWER_BYTES) {
      throw new RegisterError(
        refusal("TOO_LARGE", `Ashby's ${method} answered more than ${MAX_ANSWER_BYTES} bytes`, "Read a narrower form, or ask Ashby to reduce the answer."),
      )
    }
    let body: unknown
    try {
      body = text.trim() === "" ? undefined : (JSON.parse(text) as unknown)
    } catch {
      body = undefined
    }
    if (!response.ok) throw refusalFor(response.status, body, method, call.secret)
    if (!record(body))
      throw new RegisterError(
        refusal("UNAVAILABLE", `Ashby's ${method} answered something this plugin does not read`, "Try again; if it keeps failing, call status."),
      )
    if (body["success"] !== true) throw refusalFor(response.status, body, method, call.secret)
    const more = body["moreDataAvailable"]
    const next = body["nextCursor"]
    const sync = body["syncToken"]
    return {
      results: body["results"],
      ...(typeof more === "boolean" ? { moreDataAvailable: more } : {}),
      ...(typeof next === "string" ? { nextCursor: next } : {}),
      ...(typeof sync === "string" ? { syncToken: sync } : {}),
    }
  }
  return {
    page,
    async call(method, args, call) {
      return (await page(method, args, call)).results
    },
  }
}
