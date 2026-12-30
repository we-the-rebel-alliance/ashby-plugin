# Troubleshooting

Every failure reads `CODE: What happened. Next step: What to do.` Start with `status` when the plugin does not behave;
it reports every alias as `ready`, `needs_sign_in` or `error` and never reads an Ashby record. The complete code list is
in [Errors](../reference/errors.md).

## No Ashby tools, or `NEEDS_SIGN_IN`

Sign in to that account's server: `/mcps` and choose it, or run `opencode mcp auth ashby` for the default account
and `opencode mcp auth ashby-<alias>` for another. An Org Admin must have turned on Ashby's MCP Server and given the
person Elevated Access.

## A scorecard answers `NEEDS_SIGN_IN` naming an API key

The alias names no Ashby workspace API key, or the credential or variable it names is not set. Reading a form,
submitting a scorecard and reading the candidate, job and feedback form snapshots use Ashby's public API, which needs a
workspace key per alias. Set
`accounts.<alias>.credential` to a credential descriptor, or set `accounts.<alias>.apiKey` in the plugin's setup, or
`accounts.<alias>.apiKeyEnv` to a variable name and set that variable. The key needs `candidatesRead`,
`candidatesWrite`, `jobsRead`, `feedbackFormDefinitionsRead` and `organizationRead`, and the **Allow acting on behalf of
a user** setting. Never paste
the key in chat: it belongs in the setup or the environment.

## A scorecard answers `NEEDS_SIGN_IN` naming an email or user

The plugin could not name the person Ashby will credit. It reads the host-asserted principal email, `accounts.<alias>.userEmail`
when set, or the email OpenCode's sign-in for the alias's server reports; sign in again so the host holds it, or set
`userEmail` to the address Ashby knows. If Ashby has no single active user for that address, ask an Ashby admin to check
it. The plugin refuses rather than credit the workspace.

## `ACCOUNT_REQUIRED`

The plugin serves several aliases and the call names none. Pass `account`, one of the aliases `status` lists.
`ACCOUNT_UNKNOWN` means the alias is not configured; `status` has the real list.

## `RATE_LIMITED` or `UNAVAILABLE`

`RATE_LIMITED` means Ashby asked the plugin to slow down: wait a minute, then retry with fewer, narrower calls.
`UNAVAILABLE` means Ashby could not be reached, or the plugin could not read the answer as a whole, including a
snapshot Ashby marks incomplete or malformed, or one whose reported count exceeds what it returned. Retry once, then
call `status`. `TOO_LARGE` means the answer exceeds the source's byte bound or its item limit (fifty tasks or feedback forms, five
hundred pipeline, candidate or job rows, or ten discovered active jobs); narrow the read or pass `jobIds` in batches of
up to ten rather than expecting truncated data.

## `CURSOR_INVALID` or `ACCOUNT_MISMATCH`

A cursor belongs to one account and source. Read again without it, or pass the cursor with the account that issued it.
A cursor issued before an alias was signed in again with another credential is `ACCOUNT_MISMATCH`; read again without
it.

## No interviews

An interview is listed once it started at least 30 minutes ago, and a cancelled one is never listed as a live event (a
previously listed interview that is later cancelled inside the lookback window is reported once in `removals[]` with
`reason: "deleted"`). Pass `since`, or
the previous cursor, to read a longer window. An empty page is not a failed one.

## `HOST_UNTESTED`

OpenCode is not `2.6.7`. The plugin starts and reports untested status; install `2.6.7` for the supported release.
`allowUntestedHost` is reserved; leave it `false`.

## A change was declined or the outcome is uncertain

Under `options.access: "all"` a non-denied change runs by default and the person's OpenCode rules may ask or deny it;
`ask-changes` asks at each mutating method, and `read-only` denies every change. A declined `PERMISSION_DENIED` means
nothing was written: do not ask again or route around it. If a scorecard commit
answers `UNAVAILABLE` after Ashby accepted the request (for example with no form instance), the outcome is uncertain:
the plan is consumed, a retry is `PLAN_USED`, and the plugin never dispatches a second submission automatically. Read
the scorecard in Ashby's web app before planning a new one.

## Wrong account or alias

`ACCOUNT_UNKNOWN` means the alias is not configured. A cursor from another alias is `CURSOR_INVALID`; a cursor from the
same alias before a different sign-in is `ACCOUNT_MISMATCH`. A scorecard plan belongs to the alias and person that
previewed it, so another alias or person cannot commit it.

## `PERMISSION_DENIED`

The person's own rules or access level refused the call, or a host-authorised read asked for a job outside its granted
`job_ids` scope. Change the rule or `access` level, or read only granted jobs; the plugin never routes around it.

## `SCHEMA_VIOLATION` from setup

A bundled `skills/<id>/SKILL.md` has invalid YAML, a missing field or a bare block marker. The error names the file;
reinstall the plugin or fix the file. Descriptions written as `>`, `|`, `>-` or `|-` register their text.

## The docs site does not build

Run the commands CI runs:

```sh
python3 -m venv .venv && .venv/bin/pip install -r docs/requirements.txt
.venv/bin/mkdocs build --strict
```

A strict build fails on a broken link, a page missing from `nav`, or a page not in `docs/`.
