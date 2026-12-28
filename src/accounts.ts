/**
 * Accounts (`contract §5`): the plugin's one name, the per-alias vendor MCP server, dynamic accounts (Way B),
 * `options.oauth` validation, the host state of that server, and per-alias disconnect/revoke cleanup.
 *
 * The credentials live in Ashby's MCP server: one server per alias, named `<name>` for `default` and
 * `<name>-<alias>` otherwise. `accountName` in the contract's `accounts` module is the one derivation of that name;
 * this module never builds it by hand. Sign-in is OpenCode's own OAuth per server, so the plugin holds nothing.
 * Dynamic accounts persist under `"accounts.dynamic.v1"` in `ctx.storage` without restarting the plugin.
 *
 * `serverRecord` reads the host's record only. It never calls Ashby, so `status` can report every alias without a
 * provider read, and setup's status stays cheap.
 */
import type { Plugin } from "@opencode/plugin"
import {
  type AccountProfile,
  type AccountStorage,
  type AccountsRegistration,
  accountName,
  createDynamicAccountsManager,
  type DynamicAccountAddInput,
  type DynamicAccountAddOutput,
  type DynamicAccountRemoveInput,
  type DynamicAccountRemoveOutput,
  type DynamicAccountResult,
  oauthClientOptions,
  openCodeOAuthConfig,
  registerOAuthClientFromMetadata,
} from "@we-the-rebel-alliance/plugin-contract/accounts"
import type { Manifest } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { REGISTRATION_ENDPOINT } from "./provider/index.ts"

/** The plugin's name: its tool namespace, RPC id, permission prefix and the root of every server name. */
export const PLUGIN = "ashby"

/** The one integration or MCP server one alias signs in to: `ashby` for `default`, `ashby-work` for `work`. */
export function serverName(alias: string): string {
  return accountName(PLUGIN, alias)
}

/** The host's view of one alias's server: the five MCP states, plus `missing` for one that is not registered. */
type ServerState = "connected" | "pending" | "disabled" | "failed" | "needs_auth" | "missing"

/** One alias's MCP server as OpenCode lists it now. `reason` is the host's own failure text, never shown unredacted. */
export interface ServerRecord {
  readonly name: string
  readonly state: ServerState
  readonly reason?: string
  /** The integration that holds this server's OAuth credential, when the host gives one. */
  readonly integrationID?: string
}

/** The part of the plugin context that lists MCP servers. */
export interface HostContext {
  readonly mcp: Pick<Plugin.Context["mcp"], "list">
}

/**
 * The alias's server, as the host lists it. A server the plugin did not register is `missing`, never an empty
 * connection: status says so and a provider call refuses before it starts.
 */
export async function serverRecord(context: HostContext, alias: string): Promise<ServerRecord> {
  const name = serverName(alias)
  const server = (await context.mcp.list()).data.find((entry) => entry.name === name)
  if (server === undefined) return { name, state: "missing" }
  const status: { readonly status?: ServerState; readonly error?: string } | undefined = server.status
  const state = status?.status ?? "pending"
  return {
    name,
    state,
    ...(state === "failed" ? { reason: status?.error ?? "the server failed" } : {}),
    ...(server.integrationID === undefined ? {} : { integrationID: server.integrationID }),
  }
}

/** The context slice account registration, dynamic account persistence, and disconnect cleanup need. */
export interface AccountsContext {
  readonly storage: AccountStorage
  readonly integration: {
    readonly transform: (callback: (editor: unknown) => void) => Promise<unknown>
    readonly reload?: (() => Promise<unknown>) | undefined
    readonly connection?: {
      readonly active: (integrationID: string) => Promise<{ readonly type: string; readonly id?: string; readonly label?: string } | undefined>
    }
  }
  readonly mcp: {
    readonly transform: (callback: (editor: unknown) => void) => Promise<unknown>
    readonly reload?: (() => Promise<unknown>) | undefined
    readonly list?: () => Promise<{
      readonly data: readonly { readonly name: string; readonly status: { readonly status: string }; readonly integrationID?: string }[]
    }>
  }
  readonly event?:
    | {
        readonly subscribe: (options: {
          readonly types?: readonly ("integration.updated" | "mcp.status.changed" | "credential.updated" | "credential.switched")[]
          readonly signal?: AbortSignal
        }) => AsyncIterable<unknown>
      }
    | undefined
}

/** Non-secret per-alias summary returned by `accounts_list`. */
export interface AccountListEntry {
  readonly account: string
  readonly server: string
  readonly integrationID?: string
  readonly credentialID?: string
  readonly label?: string
  readonly active: boolean
}

/** Account registration result with dynamic accounts, per-alias revoke cleanup and watcher disposal. */
interface AshbyAccountsRegistration extends AccountsRegistration {
  profiles(): readonly AccountProfile[]
  add(input?: DynamicAccountAddInput): Promise<DynamicAccountResult<DynamicAccountAddOutput>>
  remove(input: DynamicAccountRemoveInput): Promise<DynamicAccountResult<DynamicAccountRemoveOutput>>
  revoke(alias: string): Promise<void>
  dispose(): Promise<void>
}

interface RegisterHooks {
  readonly onRevoke?: (alias: string) => void | Promise<void>
  readonly onStatusChange?: () => void | Promise<void>
  readonly fetch?: typeof globalThis.fetch
}

const WATCHED_EVENTS = ["integration.updated", "mcp.status.changed", "credential.updated", "credential.switched"] as const

/** Read one alias's non-secret connection details without mutating active credentials. */
export async function accountDetailsFor(context: AccountsContext, alias: string): Promise<AccountListEntry> {
  const server = serverName(alias)
  const entry = (await context.mcp.list?.().catch(() => ({ data: [] })))?.data.find((candidate) => candidate.name === server)
  const integrationID = typeof entry?.integrationID === "string" && entry.integrationID !== "" ? entry.integrationID : undefined
  let credentialID: string | undefined
  let label: string | undefined
  if (integrationID !== undefined && context.integration.connection !== undefined) {
    const activeConn = await context.integration.connection.active(integrationID).catch(() => undefined)
    if (activeConn?.type === "credential") {
      if (typeof activeConn.id === "string" && activeConn.id !== "") credentialID = activeConn.id
      if (typeof activeConn.label === "string" && activeConn.label.trim() !== "") {
        label = activeConn.label
          .replace(/\p{Cc}+/gu, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 200)
      }
    }
  }
  return {
    account: alias,
    server,
    ...(integrationID === undefined ? {} : { integrationID }),
    ...(credentialID === undefined ? {} : { credentialID }),
    ...(label === undefined ? {} : { label }),
    active: entry?.status?.status === "connected",
  }
}

/** Register one Ashby MCP server per alias, wire dynamic accounts and per-alias revoke cleanup, and return what was registered. */
export async function registerAshbyAccounts(
  context: AccountsContext,
  manifest: Manifest,
  options: Readonly<Record<string, unknown>> | undefined,
  serverConfig: (oauth?: Readonly<Record<string, unknown>>) => Record<string, unknown>,
  hooks: RegisterHooks = {},
): Promise<AshbyAccountsRegistration> {
  const oauthChecked = oauthClientOptions(options ?? {})
  if (!oauthChecked.ok) {
    throw new Error(`OPTIONS_INVALID: ${oauthChecked.problems.join("; ")}. Next step: fix options.oauth.`)
  }
  // When options.oauth includes clientId (a Client ID Metadata Document URL), register once at Ashby's RFC 7591
  // endpoint using the metadata document's own client_name/logo_uri/client_uri (no hardcoded app name and no
  // client_secret). The issued client_id is cached in context.storage so subsequent setups skip network calls.
  // Errors propagate cleanly with the contract error rather than silently downgrading. When only redirectUri is set,
  // forward redirect_uri only.
  const oauth: Readonly<Record<string, unknown>> =
    oauthChecked.value === undefined
      ? {}
      : oauthChecked.value.clientId === undefined
        ? { ...openCodeOAuthConfig(oauthChecked.value) }
        : {
            ...(await registerOAuthClientFromMetadata({
              oauth: oauthChecked.value,
              registrationEndpoint: REGISTRATION_ENDPOINT,
              storage: context.storage,
              ...(hooks.fetch ? { fetch: hooks.fetch } : {}),
            })),
          }

  const manager = createDynamicAccountsManager(context, {
    manifest,
    options,
    server: (_account, _name) => serverConfig(oauth),
  })
  const registration = await manager.sync()

  const lastState = new Map<string, { readonly connected: boolean; readonly credentialID?: string }>()
  const currentAliases = () => manager.profiles().map((account) => account.alias)
  const serverToAlias = (name: string): string | undefined => currentAliases().find((alias) => serverName(alias) === name)

  const revoke = async (alias: string): Promise<void> => {
    if (!currentAliases().includes(alias)) return
    lastState.delete(alias)
    await hooks.onRevoke?.(alias)
  }

  const checkAlias = async (alias: string): Promise<void> => {
    if (context.mcp.list === undefined) return
    const name = serverName(alias)
    const entry = (await context.mcp.list().catch(() => undefined))?.data.find((item) => item.name === name)
    if (entry === undefined) return
    const connected = entry.status?.status === "connected"
    let credentialID: string | undefined
    if (entry.integrationID !== undefined && context.integration.connection !== undefined) {
      const active = await context.integration.connection.active(entry.integrationID).catch(() => undefined)
      if (active?.type === "credential" && typeof active.id === "string" && active.id !== "") {
        credentialID = active.id
      }
    }
    const previous = lastState.get(alias)
    lastState.set(alias, { connected, ...(credentialID === undefined ? {} : { credentialID }) })
    if (previous === undefined) {
      if (connected) await hooks.onStatusChange?.()
      return
    }
    const disconnected = previous.connected && (entry.status?.status === "needs_auth" || !connected)
    const credentialDropped = previous.credentialID !== undefined && credentialID === undefined
    const credentialReplaced = previous.credentialID !== undefined && credentialID !== undefined && previous.credentialID !== credentialID
    if (disconnected || credentialDropped || credentialReplaced) {
      await hooks.onRevoke?.(alias)
    }
    if (previous.connected !== connected) {
      await hooks.onStatusChange?.()
    }
  }

  const stopped = new AbortController()
  let watchTask: Promise<void> | undefined
  const subscribe = context.event?.subscribe
  if (subscribe !== undefined && context.mcp.list !== undefined) {
    watchTask = (async () => {
      try {
        for (const alias of currentAliases()) {
          if (stopped.signal.aborted) break
          await checkAlias(alias).catch(() => undefined)
        }
        for await (const event of subscribe({ types: [...WATCHED_EVENTS], signal: stopped.signal })) {
          if (stopped.signal.aborted) break
          const fired = event as { readonly type?: string; readonly data?: { readonly server?: string } }
          if (fired.type === "mcp.status.changed" && fired.data?.server !== undefined) {
            const alias = serverToAlias(fired.data.server)
            if (alias !== undefined) await checkAlias(alias).catch(() => undefined)
            continue
          }
          for (const alias of currentAliases()) {
            if (stopped.signal.aborted) break
            await checkAlias(alias).catch(() => undefined)
          }
        }
      } catch {
        // Subscription errors never break plugin lifecycle.
      }
    })()
  }

  return {
    ...registration,
    profiles: () => manager.profiles(),
    async add(input) {
      const result = await manager.add(input)
      if (result.ok) {
        await hooks.onStatusChange?.()
      }
      return result
    },
    async remove(input) {
      const result = await manager.remove(input)
      if (result.ok) {
        lastState.delete(result.value.alias)
        await hooks.onRevoke?.(result.value.alias)
        await hooks.onStatusChange?.()
      }
      return result
    },
    revoke,
    async dispose() {
      stopped.abort()
      await watchTask?.catch(() => undefined)
    },
  }
}
