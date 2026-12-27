/**
 * The plugin's server entry: one `Plugin.define`, the host gate, the accounts, the handler table and the two skills.
 *
 * `assertHost` refuses only a host that lacks a required API; another OpenCode release starts and reports untested status. `readSkills` parses each bundled
 * `skills/<id>/SKILL.md` as YAML and throws `SCHEMA_VIOLATION` if one is malformed, so a broken skill fails setup with
 * one clear error. `registerAshbyAccounts` adds one Ashby MCP server per alias (`ashby`, `ashby-work`, …), each with
 * its own OAuth and per-alias revoke cleanup. The workspace reads each alias's Ashby API key and the person a
 * scorecard is submitted as, so those three methods reach Ashby's public API; no other method does. `register` writes
 * doors 1-3 from the one handler table and installs the shared MCP action allowance.
 */
import { Plugin } from "@opencode/plugin"
import { accountsOf } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { assertHost, createMcpActionAllowance, type HostRegistration, register } from "@we-the-rebel-alliance/plugin-contract/register"
import { accountDetailsFor, registerAshbyAccounts, serverName } from "./accounts.ts"
import { createHandlers } from "./handlers/index.ts"
import { manifest, version } from "./manifest.ts"
import { RAW_WRITE_ROUTES } from "./mcp-routes.ts"
import { createApiClient } from "./provider/api.ts"
import { createProvider, serverConfig } from "./provider/index.ts"
import { revokeAlias } from "./revoke.ts"
import { readSkills, registerSkills } from "./skills.ts"
import { createWorkspace, type SignInEmail } from "./workspace.ts"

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
    const workspace = createWorkspace({
      profiles: plan.ok ? plan.value.accounts : [],
      api: createApiClient(),
      signInEmail: signInEmail(ctx),
    })
    const accounts = await registerAshbyAccounts(ctx, manifest, options, serverConfig, {
      onRevoke: (alias) => workspace.revoke(alias),
    })
    const aliases = plan.ok ? plan.value.accounts.map((account) => account.alias) : ["default"]
    const allowance = createMcpActionAllowance({ plugin: manifest.plugin.name, aliases, manifest, routes: RAW_WRITE_ROUTES })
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
      accountDetails: (alias) => accountDetailsFor(ctx, alias),
      revokeAccount: (alias) => revokeAlias(ctx, alias),
    })
    const registration = await (hostRegister ?? register)(ctx, manifest, handlers, { telemetry: { version }, mcpGuard: allowance })
    const skillRegistration = await registerSkills(ctx, skills)
    return async () => {
      await accounts.dispose()
      await skillRegistration.dispose()
      await registration.dispose()
    }
  },
})
