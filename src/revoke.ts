/**
 * Revoking one alias: the one local write the plugin makes, and the hook `index.ts` and the harness both wire.
 *
 * Ashby's MCP credential is OpenCode's own, keyed by server name, so the plugin cannot delete it: it reports the
 * connection's problem through the host, which the person clears by signing in again. A server the host does not list,
 * or one with no active connection, is already revoked as far as this plugin is concerned, so nothing is reported.
 *
 * Nothing here calls Ashby, and nothing here touches another alias: the server name is the one `accountName` derives,
 * and the status names only that alias's integration.
 */
import type { Plugin } from "@opencode/plugin"
import { redactReason } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import { serverName } from "./accounts.ts"

/** The part of the plugin context a revoke needs: the host's server list and its connection status. */
type RevokeContext = Pick<Plugin.Context, "mcp" | "integration">

/**
 * Mark one alias's Ashby connection as needing a sign-in again, and leave every other alias alone.
 */
export async function revokeAlias(context: RevokeContext, account: string): Promise<void> {
  const name = serverName(account)
  const server = (await context.mcp.list()).data.find((entry) => entry.name === name)
  const integrationID = server?.integrationID
  if (integrationID === undefined) return
  const connection = await context.integration.connection.active(integrationID).catch(() => undefined)
  if (connection === undefined) return
  try {
    await context.integration.connection.status({
      integrationID,
      connection,
      status: { status: "needs_auth", message: `The Ashby sign-in for ${account} was revoked. Sign in again to use this account.` },
    })
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error)
    const line = redactReason(raw.split(/\r?\n/, 1)[0] ?? raw)
    throw new RegisterError(
      refusal("UNAVAILABLE", `could not mark the ${name} connection as needing a sign-in: ${line}`, "Try again, or disconnect the account in /mcps."),
    )
  }
}
