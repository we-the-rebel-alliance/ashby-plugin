/**
 * `status` (`contract §11`): the plugin, the host range, and one entry per account alias.
 *
 * The account's state comes from the host's record of that alias's MCP server, never from Ashby: `connected` is
 * `ready`, `pending` is `error` (`the server is still connecting`), `needs_auth` is `needs_sign_in`, and `disabled`,
 * `failed` or a server that is not registered is `error` with a redacted reason. `statusAnswer` builds the whole answer, so this handler keeps
 * no state of its own: it passes the versions, the states, the problems setup recorded and what
 * `await call.unguardedAgents()` answered. An unreadable agent list is that call's `{ ok: false, error }`, which
 * `statusAnswer` records as a problem and answers with an empty list, never a zero it did not read.
 *
 * The workspace's key is only ever reported as set or missing, and its shortfall says what turns it on without naming a
 * value: a key that is not set is a `sign_in`-style shortfall on the account, so status can say a scorecard cannot be
 * submitted yet. It reads no provider and no environment value beyond whether the variable is present.
 *
 * One account recorder, built with the handler, gives every status list to `record` with the answering call's trace, so
 * an account that signs in, signs out or newly needs a sign-in writes its one event (contract §19) into that trace. A
 * state that repeats writes nothing.
 */
import {
  type AccountProfile,
  type AccountSignal,
  type AccountStatus,
  accountStatuses,
  accountsOf,
  createAccountTelemetry,
  type Shortfall,
  STATUS_SCHEMA,
  statusAnswer,
} from "@we-the-rebel-alliance/plugin-contract/accounts"
import type { Manifest, Owner } from "@we-the-rebel-alliance/plugin-contract/manifest"
import type { MethodHandler } from "@we-the-rebel-alliance/plugin-contract/register"
import { type HostContext, type ServerRecord, serverRecord } from "../accounts.ts"
import type { Workspace } from "../workspace.ts"

/** The handler's own input: nothing. The register refuses an account field on an `accounts: none` method. */
const STATUS_INPUT = { type: "object", properties: {}, additionalProperties: false } as const

/** One alias's state, from the host's record of its server. Never a provider read. */
export function signalOf(record: ServerRecord, shortfall: Shortfall | undefined): AccountSignal {
  const shortfalls = shortfall === undefined ? {} : { shortfalls: [shortfall] }
  switch (record.state) {
    case "connected":
      return { state: "ready", ...shortfalls }
    case "pending":
      return { state: "error", reason: "the server is still connecting" }
    case "needs_auth":
      return {
        state: "needs_sign_in",
        reason: `${record.name} needs a sign-in. Open /mcps, choose ${record.name} and sign in, or run: opencode mcp auth ${record.name}`,
      }
    case "disabled":
      return { state: "error", reason: `the ${record.name} server is disabled` }
    case "failed":
      return { state: "error", reason: record.reason ?? `the ${record.name} server could not connect` }
    case "missing":
      return { state: "error", reason: `the ${record.name} server is not registered` }
    default: {
      const _exhaustive: never = record.state
      void _exhaustive
      return { state: "error", reason: `the ${record.name} server reported an unknown state` }
    }
  }
}

/** What the status handler was built with: the declaration and the versions setup already read. */
interface StatusParts {
  readonly manifest: Manifest
  readonly options: Readonly<Record<string, unknown>>
  readonly version: string
  readonly hostVersion: string
  /** What registering the accounts could not do, one sentence each. */
  readonly accountProblems: readonly string[]
  readonly context: HostContext
  /** The aliases' workspace keys, read here as present or absent and never as a value. */
  readonly workspace: Workspace
  /** Optional live account list reflecting dynamically added or removed aliases. */
  readonly getAccounts?: (() => readonly AccountProfile[]) | undefined
  /** Optional owner reader backed by the host's active MCP sign-in (never a vendor call). */
  readonly owner?: ((alias: string) => Promise<Owner>) | undefined
  /** Optional callback invoked whenever status checks observe account states (used for quiet skill gating). */
  readonly onStatusChange?: ((accounts: readonly AccountStatus[]) => void | Promise<void>) | undefined
}

export function createStatusHandler(parts: StatusParts): MethodHandler {
  const accountEvents = createAccountTelemetry(parts.manifest, { version: parts.version })
  return {
    description:
      "Report plugin and host state, each Ashby alias's sign-in state, scorecard readiness and one next step. Takes no account or input, reads no Ashby record and never shows a key. Use accounts_list for connection details.",
    input: STATUS_INPUT,
    output: STATUS_SCHEMA,
    async run(_input, call) {
      let profiles: readonly AccountProfile[]
      if (parts.getAccounts !== undefined) {
        profiles = parts.getAccounts()
      } else {
        const plan = accountsOf(parts.manifest, parts.options)
        if (!plan.ok) {
          return statusAnswer({
            manifest: parts.manifest,
            version: parts.version,
            hostVersion: parts.hostVersion,
            accounts: [],
            problems: [...parts.accountProblems, ...plan.problems],
            unguardedAgents: await call.unguardedAgents(),
          })
        }
        profiles = plan.value.accounts
      }
      const problems = [...parts.accountProblems]
      const signals: Record<string, AccountSignal> = {}
      for (const account of profiles) {
        const workspace = parts.workspace.describe(account.alias)
        const shortfall: Shortfall | undefined =
          workspace.key === "set"
            ? undefined
            : {
                what: `Ashby: submit a scorecard (${workspace.problem ?? "no workspace API key"})`,
                fix: "settings",
              }
        const record = await serverRecord(parts.context, account.alias)
        const baseSignal = signalOf(record, shortfall)
        let owner: Owner | undefined
        if (baseSignal.state === "ready" && parts.owner !== undefined) {
          owner = await parts.owner(account.alias).catch(() => undefined)
        }
        const signal: AccountSignal = owner === undefined ? baseSignal : { ...baseSignal, owner }
        signals[account.alias] = signal
        if (record.state === "pending") problems.push(`${account.alias}: the server is still connecting. Ask again in a few seconds.`)
      }
      const statuses: readonly AccountStatus[] = profiles.length === 0 ? [] : accountStatuses(profiles, signals)
      await parts.onStatusChange?.(statuses)
      // A server that is still connecting says nothing about the sign-in, so the recorder keeps the last state it knew.
      accountEvents.record(
        statuses.filter((status) => status.reason !== "the server is still connecting"),
        { traceparent: call.traceparent, tracestate: call.tracestate },
      )
      return statusAnswer({
        manifest: parts.manifest,
        version: parts.version,
        hostVersion: parts.hostVersion,
        accounts: statuses,
        problems,
        unguardedAgents: await call.unguardedAgents(),
      })
    },
  }
}
