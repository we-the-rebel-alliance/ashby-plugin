/**
 * The plugin's server entry: one `Plugin.define`, the host gate, the accounts, the handler table and the two skills.
 *
 * `assertHost` refuses only a host that lacks a required API; another OpenCode release starts and reports untested status. `readSkills` parses each bundled
 * `skills/<id>/SKILL.md` as YAML and throws `SCHEMA_VIOLATION` if one is malformed, so a broken skill fails setup with
 * `SCHEMA_VIOLATION` if one is malformed, so a broken skill fails setup with one clear error. `registerAshbyAccounts`
 * adds one Ashby MCP server per alias (`ashby`, `ashby-work`, …), each with its own OAuth (dynamic client registration
 * from `options.oauth.clientId` metadata when supplied, `redirect_uri` only when omitted), dynamic Way B account
 * persistence, and per-alias revoke cleanup. The
 * workspace reads each alias's Ashby API key and the person a scorecard is submitted as, so those three methods reach
 * Ashby's public API; no other method does. `register` writes doors 1-3 from the one handler table and installs the
 * shared MCP action allowance. Bundled skills stay quiet until at least one account is connected.
 */
import { Plugin } from "@opencode/plugin"
import {
  type AccountProfile,
  type AccountSignal,
  accountStatuses,
  accountsOf,
  createQuietSurface,
  hasConnectedAccount,
  type QuietSurface,
} from "@we-the-rebel-alliance/plugin-contract/accounts"
import { assertHost, createMcpActionAllowance, type HostRegistration, type McpActionAllowance, register } from "@we-the-rebel-alliance/plugin-contract/register"
import { accountDetailsFor, registerAshbyAccounts, serverName, serverRecord } from "./accounts.ts"
import { createHandlers } from "./handlers/index.ts"
import { signalOf } from "./handlers/status.ts"
import { manifest, version } from "./manifest.ts"
import { RAW_WRITE_ROUTES } from "./mcp-routes.ts"
import { createApiClient } from "./provider/api.ts"
import { createProvider, serverConfig } from "./provider/index.ts"
import { revokeAlias } from "./revoke.ts"
import { readSkills, registerSkills } from "./skills.ts"
import { createWorkspace, type SignInEmail } from "./workspace.ts"

/** Wrap `createMcpActionAllowance` so dynamically added or removed aliases update action allowance immediately. */
function dynamicMcpAllowance(getAliases: () => readonly string[]): McpActionAllowance {
  let cachedKey = ""
  let cached: McpActionAllowance | undefined
  const current = (): McpActionAllowance => {
    const aliases = getAliases()
    const key = JSON.stringify([...aliases].sort())
    if (cached === undefined || key !== cachedKey) {
      cachedKey = key
      cached = createMcpActionAllowance({
        plugin: manifest.plugin.name,
        aliases,
        manifest,
        routes: RAW_WRITE_ROUTES,
      })
    }
    return cached
  }
  return {
    dispatch: (callId, action) => current().dispatch(callId, action),
    allows: (callId, action) => current().allows(callId, action),
    routeFor: (actionOrTool) => current().routeFor(actionOrTool),
    get actions() {
      return current().actions
    },
  }
}

/**
 * The email OpenCode's sign-in for an alias's MCP server reports. It reads the host's credential record, never Ashby, so
 * a status read stays one host call. A host that reports no email leaves the address to `accounts.<alias>.userEmail`.
 */
function signInEmail(context: Pick<Plugin.Context, "mcp" | "integration">): SignInEmail {
  return async (account) => {
    const name = serverName(account)
    const server = (await context.mcp.list()).data.find((entry) => entry.name === name)
    const integrationID = server?.integrationID
    if (integrationID === undefined) return undefined
    const connection = await context.integration.connection.active(integrationID).catch(() => undefined)
    if (connection === undefined || connection.type !== "credential") return undefined
    const label = connection.label.trim()
    return label.includes("@") ? label : undefined
  }
}

/**
 * Mark one alias's Ashby connection as needing a sign-in again, and leave every other alias alone.
 *
 * Ashby's MCP credential is OpenCode's own, keyed by server name, so the plugin cannot delete it: it reports the
 * connection's problem through the host, which the person clears by signing in again. `revoke.ts` holds the one
 * implementation, so the harness wires exactly what this file wires.
 */
export default Plugin.define({
  id: manifest.plugin.name,
  async setup(ctx, hostRegister?: HostRegistration["register"]) {
    assertHost(ctx, manifest)
    const skills = readSkills()
    const options = ctx.options
    const plan = accountsOf(manifest, options ?? {})
    const initialProfiles: readonly AccountProfile[] = plan.ok ? plan.value.accounts : []
    let liveProfiles: () => readonly AccountProfile[] = () => initialProfiles
    const workspace = createWorkspace({
      profiles: initialProfiles,
      getProfiles: () => liveProfiles(),
      api: createApiClient(),
      signInEmail: signInEmail(ctx),
    })

    let skillSurface: QuietSurface | undefined
    const readStatuses = async () => {
      const profiles = liveProfiles()
      const signals: Record<string, AccountSignal> = {}
      for (const account of profiles) {
        const record = await serverRecord(ctx, account.alias)
        signals[account.alias] = signalOf(record, undefined)
      }
      return profiles.length === 0 ? [] : accountStatuses(profiles, signals)
    }
    const syncSkills = async () => {
      if (skillSurface === undefined) return
      await skillSurface.setConnected(hasConnectedAccount(await readStatuses()))
    }

    const accounts = await registerAshbyAccounts(ctx, manifest, options, serverConfig, {
      onRevoke: (alias) => workspace.revoke(alias),
      onStatusChange: () => syncSkills(),
    })
    liveProfiles = () => accounts.profiles()

    const allowance = dynamicMcpAllowance(() => accounts.profiles().map((account) => account.alias))
    const provider = createProvider(ctx, allowance)
    const handlers = createHandlers({
      manifest,
      options,
      provider,
      context: ctx,
      version,
      hostVersion: ctx.app.version,
      accountProblems: accounts.problems,
      workspace,
      getAccounts: () => accounts.profiles(),
      onStatusChange: async (statuses) => {
        if (skillSurface === undefined) return
        await skillSurface.setConnected(hasConnectedAccount(statuses))
      },
      accountsAdd: (input) => accounts.add(input),
      accountsRemove: (input) => accounts.remove(input),
      accountDetails: (alias) => accountDetailsFor(ctx, alias),
      revokeAccount: async (alias) => {
        await accounts.revoke(alias)
        await revokeAlias(ctx, alias)
      },
    })
    const registration = await (hostRegister ?? register)(ctx, manifest, handlers, {
      telemetry: { version },
      mcpGuard: allowance,
      getAccounts: () => accounts.profiles(),
    })

    skillSurface = await createQuietSurface({
      connected: hasConnectedAccount(await readStatuses()),
      register: async () => {
        const reg = await registerSkills(ctx, skills)
        return () => reg.dispose()
      },
    })

    return async () => {
      await accounts.dispose()
      await skillSurface.dispose()
      await registration.dispose()
    }
  },
})
