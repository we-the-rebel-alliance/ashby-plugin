# Accounts

Ashby's MCP server holds the sign-in. The plugin declares accounts through the contract's `accounts` module with
`via: "mcp"`: one vendor MCP server per alias, named `ashby` for `default` and `ashby-<alias>` otherwise. Each server
has its own OAuth, so two aliases never share a token, a permission rule or a cursor. An alias may also name a workspace
API key, which is the only credential the plugin itself reads and holds, and only for the scorecard methods and the
three API directory snapshots.

<!-- generated:accounts -->
Accounts are held by the **mcp** mechanism: the vendor's MCP server holds them.

| Field | Type | Required |
|---|---|---|
| `credential` | value | no |
| `apiKey` | string | no |
| `apiKeyEnv` | string | no |
| `userEmail` | string | no |
<!-- /generated:accounts -->

## The profile

An alias is the account; Ashby's server already knows which organisation it serves. `accounts: { "work": {},
"personal": {} }` adds two servers, `ashby-work` and `ashby-personal`. With no `accounts` option there is exactly one
account, `default`, whose server is `ashby`.

A profile may also name the organisation's Ashby workspace API key and the person a scorecard is submitted as. The key
is what `feedback_form`, `plan_scorecard`, `submit_scorecard`, `candidates_read`, `jobs_read` and `feedback_forms_list`
use, because Ashby's public API accepts only HTTP Basic auth with a workspace key; every other method uses the alias's
MCP sign-in alone.

| Field | Type | Meaning |
|---|---|---|
| `credential` | credential descriptor | `{ kind: "env", name }` or `{ kind: "pasted", value }`. When present it takes precedence over `apiKey` and `apiKeyEnv`; an invalid descriptor refuses rather than falls back. |
| `apiKey` | string | A workspace API key a host supplies. Leave it out and set `credential` or `apiKeyEnv` instead, so the value stays out of the file. |
| `apiKeyEnv` | environment variable name | The variable that holds this alias's workspace API key. Its value is read from the environment at call time and never written to config, a log or a status line. |
| `userEmail` | email | The Ashby user this alias acts as, when it differs from the email OpenCode's sign-in reports. Used after a host-asserted principal email and before the sign-in email. |

```json
{
  "accounts": {
    "work": { "apiKeyEnv": "ASHBY_WORK_API_KEY", "userEmail": "ana@example.com" },
    "personal": {}
  }
}
```

A scorecard or API snapshot method resolves the key at call time from the `credential` descriptor first, then
`apiKey`, then the variable named by `apiKeyEnv`. A missing variable or a blank value refuses the call with `NEEDS_SIGN_IN` and a next step
before a request leaves the machine. The key is never written to a log, a status line, an answer, an error or a fixture;
`status` checks only whether one is set.

The person is what every scorecard is credited to. The address is the host-asserted principal email when present, else
`userEmail` when set, else the email that OpenCode's sign-in for the alias's MCP server reports; the plugin resolves the
Ashby user id with `user.search` and caches it in memory for the process. If Ashby has no single active user for the
address, the scorecard is refused rather than credited to the workspace.

## Requested and verified scopes

OpenCode owns the OAuth flow. Ashby's MCP server names the scopes its challenge requests, and the plugin requests no
OAuth scope of its own; `egress.authorization` is empty. The production presentation sidecar therefore ships no
`scopeDescriptions` dictionary, and an unfamiliar scope stays visible verbatim, escaped by the host. At review the host
shows the requested scopes; after a callback and a fresh probe it shows only the scopes the host verified as granted. A
granted subset is limited access, and every operation is still authorised independently.

The sidecar records the genuine administrator prerequisite as `connection.setup` (`provider_registration`, audience
`admin`): an Org Admin enables Ashby's MCP Server and gives each user Elevated Access. The host decides how to show
that requirement. The plugin never supplies a redirect, secret or deployment brand.

## Sign in per alias

`/mcps` lists each server, or sign in from a terminal:

```sh
opencode mcp auth ashby          # the default account
opencode mcp auth ashby-work     # the work alias
opencode mcp auth ashby-personal # the personal alias
```

`status` reports each alias as `ready`, `needs_sign_in` or `error`. A server that needs a sign-in answers
`NEEDS_SIGN_IN` from every call that needs it; the plugin never prompts for a password or an API key.

A callback alone is pending verification. The host resumes the attempt and requires a fresh probe whose host, subject,
workspace, provider, alias and attempt match the original target. A changed alias or workspace fails closed and shows no
access. Re-signing an alias in with another credential changes the owner digest in its cursors, so an old cursor is
refused with `ACCOUNT_MISMATCH` rather than read under the new sign-in.

The server name is the account: `ashby` for `default`, `ashby-work` for `work`. `/mcps` lists the server under that
name. `probe` reports the credential's own label, or `Ashby sign-in` when OpenCode holds none.

## Picking an account in a call

`events_list`, `probe`, `feedback_form`, `plan_scorecard`, `tasks_list`, `pipeline_read`, `candidates_read`,
`jobs_read`, `feedback_forms_list` and every `plan_*` method take `account`; commits take only `planId` and run on the
alias their plan recorded. `status` and `accounts_list` take no
account: `accounts_list` returns every configured alias with its server, non-secret connection details and `active`
state without mutating active credentials. Disconnecting or revoking one alias clears only that alias's cached user
attribution without affecting other aliases. With more than one alias, leaving `account` out is `ACCOUNT_REQUIRED`,
whose next step lists the aliases; an alias the plugin does not serve is `ACCOUNT_UNKNOWN`. With one account it may be
left out.

Pass-through tools take no `account`: the alias is the server the agent calls. `ashby-work_list_interviews` is
`work`'s tool; `ashby-personal_list_interviews` is `personal`'s. A rule for one alias never matches the other's tools.

## Cursors

A cursor is bound to the plugin, the source and the account. A cursor issued for `work` and read under `personal` is
`CURSOR_INVALID`, and the page is not restarted silently. A cursor issued for one sign-in and read after the alias has
been re-signed in with another credential is `ACCOUNT_MISMATCH`.
