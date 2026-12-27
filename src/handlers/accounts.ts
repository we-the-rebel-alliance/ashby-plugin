/**
 * `accounts_list`: every configured Ashby account alias, in the options' order, without mutating active credentials.
 */
import { accountsOf } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { TRUST } from "@we-the-rebel-alliance/plugin-contract/events"
import type { JsonSchema, Manifest } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { type MethodHandler, RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import { type AccountListEntry, type HostContext, type ServerRecord, serverName, serverRecord } from "../accounts.ts"

/** Strict answer schema for `accounts_list`. */
export const ACCOUNTS_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    accounts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          account: { type: "string", minLength: 1 },
          server: { type: "string", minLength: 1 },
          integrationID: { type: "string", minLength: 1 },
          credentialID: { type: "string", minLength: 1 },
          label: { type: "string", minLength: 1 },
          active: { type: "boolean" },
        },
        required: ["account", "server", "active"],
        additionalProperties: false,
      },
    },
    trust: { type: "string", enum: ["untrusted"] },
  },
  required: ["accounts", "trust"],
  additionalProperties: false,
}

interface AccountsParts {
  readonly manifest: Manifest
  readonly options: Readonly<Record<string, unknown>>
  readonly context: HostContext
  readonly accountDetails?: ((alias: string) => Promise<AccountListEntry>) | undefined
}

async function entryFor(parts: AccountsParts, alias: string): Promise<AccountListEntry> {
  if (parts.accountDetails !== undefined) return parts.accountDetails(alias)
  const record: ServerRecord = await serverRecord(parts.context, alias).catch(() => ({ name: serverName(alias), state: "missing" as const }))
  return {
    account: alias,
    server: record.name,
    ...(record.integrationID === undefined ? {} : { integrationID: record.integrationID }),
    active: record.state === "connected",
  }
}

/** `accounts_list`: list every configured alias with its server, non-secret connection details and active state. */
export function createAccountsListHandler(parts: AccountsParts): MethodHandler {
  return {
    description:
      "List every configured Ashby account alias with its server name, non-secret connection details (integration id, credential id and label) and whether its sign-in is active. Takes no input or account; never changes a credential.",
    input: { type: "object", properties: {}, additionalProperties: false },
    output: ACCOUNTS_SCHEMA,
    async run(input) {
      if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new RegisterError(refusal("INPUT_INVALID", "accounts_list input must be an object", "Pass {} with no extra fields."))
      }
      const extra = Object.keys(input)
      if (extra.length > 0) {
        throw new RegisterError(refusal("INPUT_INVALID", `accounts_list takes no input fields; remove ${extra.join(", ")}`, "Pass {} with no extra fields."))
      }
      const plan = accountsOf(parts.manifest, parts.options)
      const aliases = plan.ok ? plan.value.accounts.map((account) => account.alias) : []
      const accounts = await Promise.all(aliases.map((alias) => entryFor(parts, alias)))
      return { accounts, trust: TRUST }
    },
  }
}
