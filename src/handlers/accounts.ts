/**
 * `accounts_list`, `accounts_add` and `accounts_remove`: inspect configured Ashby account aliases and manage runtime
 * dynamic accounts without restarting the plugin or mutating active credentials.
 */
import {
  ACCOUNTS_ADD_SCHEMA,
  ACCOUNTS_REMOVE_SCHEMA,
  type AccountProfile,
  accountsOf,
  type DynamicAccountAddInput,
  type DynamicAccountAddOutput,
  type DynamicAccountErrorCode,
  type DynamicAccountRemoveInput,
  type DynamicAccountRemoveOutput,
  type DynamicAccountResult,
} from "@we-the-rebel-alliance/plugin-contract/accounts"
import { type ErrorCode, TRUST } from "@we-the-rebel-alliance/plugin-contract/events"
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

/** Strict answer schema for `accounts_add`. */
export const ACCOUNTS_ADD_OUTPUT_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    alias: { type: "string", minLength: 1 },
    name: { type: "string", minLength: 1 },
    addedAt: { type: "string", minLength: 1 },
    label: { type: "string", minLength: 1 },
    ownerId: { type: "string", minLength: 1 },
    problems: { type: "array", items: { type: "string" } },
  },
  required: ["alias", "name", "addedAt", "problems"],
  additionalProperties: false,
}

/** Strict answer schema for `accounts_remove`. */
export const ACCOUNTS_REMOVE_OUTPUT_SCHEMA: JsonSchema = {
  type: "object",
  properties: {
    alias: { type: "string", minLength: 1 },
    name: { type: "string", minLength: 1 },
    removed: { type: "boolean", const: true },
    problems: { type: "array", items: { type: "string" } },
  },
  required: ["alias", "name", "removed", "problems"],
  additionalProperties: false,
}

function dynamicErrorCode(code: DynamicAccountErrorCode): ErrorCode {
  if (code === "ACCOUNT_UNKNOWN") return "ACCOUNT_UNKNOWN"
  if (code === "UNSUPPORTED") return "UNAVAILABLE"
  return "INPUT_INVALID"
}

interface AccountsParts {
  readonly manifest: Manifest
  readonly options: Readonly<Record<string, unknown>>
  readonly context: HostContext
  readonly getAccounts?: (() => readonly AccountProfile[]) | undefined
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

/** `accounts_list`: list every configured and dynamic alias with its server, non-secret connection details and active state. */
export function createAccountsListHandler(parts: AccountsParts): MethodHandler {
  return {
    description:
      "List every configured and dynamic Ashby account alias with its server name, non-secret connection details (integration id, credential id and label) and whether its sign-in is active. Takes no input or account; never changes a credential.",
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
      const profiles =
        parts.getAccounts !== undefined
          ? parts.getAccounts()
          : (() => {
              const plan = accountsOf(parts.manifest, parts.options)
              return plan.ok ? plan.value.accounts : []
            })()
      const accounts = await Promise.all(profiles.map((account) => entryFor(parts, account.alias)))
      return { accounts, trust: TRUST }
    },
  }
}

/** `accounts_add`: add a dynamic Ashby account alias at runtime without restarting the plugin. */
export function createAccountsAddHandler(
  accountsAdd?: (input?: DynamicAccountAddInput) => Promise<DynamicAccountResult<DynamicAccountAddOutput>>,
): MethodHandler {
  return {
    description:
      "Add a dynamic Ashby account alias at runtime and register its MCP server without restarting; takes optional alias, profile, label and ownerId. Ashby only.",
    input: ACCOUNTS_ADD_SCHEMA,
    output: ACCOUNTS_ADD_OUTPUT_SCHEMA,
    async run(input) {
      if (accountsAdd === undefined) {
        throw new RegisterError(
          refusal(
            "UNAVAILABLE",
            "dynamic accounts are not configured for this runtime",
            "Restart the plugin with host storage support to manage dynamic accounts.",
          ),
        )
      }
      if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new RegisterError(refusal("INPUT_INVALID", "accounts_add input must be an object", "Pass an object matching ACCOUNTS_ADD_SCHEMA."))
      }
      const result = await accountsAdd(input as DynamicAccountAddInput)
      if (!result.ok) {
        throw new RegisterError(refusal(dynamicErrorCode(result.code), result.what, result.next))
      }
      return result.value
    },
  }
}

/** `accounts_remove`: remove a dynamic Ashby account alias at runtime without disturbing sibling accounts. */
export function createAccountsRemoveHandler(
  accountsRemove?: (input: DynamicAccountRemoveInput) => Promise<DynamicAccountResult<DynamicAccountRemoveOutput>>,
): MethodHandler {
  return {
    description:
      "Remove a dynamic Ashby account alias at runtime without disturbing other aliases; takes alias. Static options.accounts aliases cannot be removed here. Ashby only.",
    input: ACCOUNTS_REMOVE_SCHEMA,
    output: ACCOUNTS_REMOVE_OUTPUT_SCHEMA,
    async run(input) {
      if (accountsRemove === undefined) {
        throw new RegisterError(
          refusal(
            "UNAVAILABLE",
            "dynamic accounts are not configured for this runtime",
            "Restart the plugin with host storage support to manage dynamic accounts.",
          ),
        )
      }
      if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new RegisterError(refusal("INPUT_INVALID", "accounts_remove input must be an object", "Pass { alias } for a dynamic account."))
      }
      const result = await accountsRemove({ alias: String((input as Record<string, unknown>)["alias"] ?? "") })
      if (!result.ok) {
        throw new RegisterError(refusal(dynamicErrorCode(result.code), result.what, result.next))
      }
      return result.value
    },
  }
}
