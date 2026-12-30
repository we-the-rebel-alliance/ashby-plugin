# Errors

Every failure is one line, `CODE: What happened. Next step: What to do.`, with each contract-redacted reason part at
most 160 characters. The plugin adds no codes of its own; they come from the contract. The generated table in the
repository README is the complete list. This page says what to do about each one.

## Sign-in and accounts

| Code | What to do |
|---|---|
| `NEEDS_SIGN_IN` | Sign in to that alias: open `/mcps` and choose the server, or run `opencode mcp auth ashby` and `opencode mcp auth ashby-<alias>`. A refusal from `feedback_form`, `plan_scorecard`, `submit_scorecard`, `candidates_read`, `jobs_read` or `feedback_forms_list` that names `accounts.<alias>.credential`, `accounts.<alias>.apiKey` or an environment variable is the workspace API key: set it in the plugin's setup, never in chat. |
| `SCOPE_MISSING` | Confirm the OAuth scope OpenCode asks for. The plugin requests no OAuth scope of its own; its source read scopes are separate. |
| `ACCOUNT_REQUIRED` | Pass `account`, one of the aliases `status` lists. |
| `ACCOUNT_UNKNOWN` | The alias is not configured. Add it under `accounts` and sign in to its server. |
| `ACCOUNT_MISMATCH` | The item or cursor belongs to another account. Read again under the account that issued it. |

## Reads

| Code | What to do |
|---|---|
| `CURSOR_INVALID` | Read again without the cursor, or pass the cursor with the account and source that issued it. |
| `CURSOR_EXPIRED` | Ashby no longer keeps the history the cursor names. Read again without it. |
| `RATE_LIMITED` | Wait a minute, then retry with fewer, narrower calls. A scorecard submission can hit this too. |
| `BUDGET_EXCEEDED` | Raise the person's budget for the source, or read a smaller window. |
| `SOURCE_DISABLED` | Turn the source back on for the person. |
| `TOO_LARGE` | Read fewer tasks, rows, forms or jobs; pass `jobIds` in batches of up to ten, or read a smaller window. Each source's `maxBytes` is listed in `capabilities.md`. |
| `UNAVAILABLE` | Retry once, then call `status`; Ashby may be unreachable or the answer unreadable as a whole. |

## Input, host and permissions

| Code | What to do |
|---|---|
| `INPUT_INVALID` | Fix the input against the method's schema; `capabilities.md` names the method. |
| `SOURCE_UNKNOWN` | The plugin declares no such source. Use `ashby` (interviews), `tasks`, `pipeline`, `candidates`, `jobs` or `feedback-forms` as that method's descriptor says. |
| `SCHEMA_VIOLATION` | An answer did not keep the contract's shape, or a bundled skill file is malformed. The error names the file. |
| `PERMISSION_DENIED` | The person declined the change, or their rules, access level or granted read scope refused it, including a `jobIds` value outside a restricted `job_ids` scope. Do not ask again or route around it; the change was not made and no out-of-scope read ran. |
| `PLAN_INVALID` | The plan is missing, belongs to another method or account, or names another person than the one committing it. Plan again. |
| `PLAN_USED` | The plan is already in flight or failed after starting, so its outcome may be uncertain. Check the provider before planning a new change. |
| `GRANT_INVALID` | The action grant did not verify or was already spent. Ask the person again. |
| `HOST_UNTESTED` | OpenCode is not 2.6.7. The plugin starts and reports untested status; install 2.6.7 for the supported release. |
| `OPTIONS_INVALID` | The options do not match their schema. See [Configuration](../configuration.md). |

## A malformed skill file

Setup reads every `skills/<id>/SKILL.md` and parses its frontmatter as YAML. A block scalar (`>`, `|`, `>-`, `|-`)
registers its text; a bare marker, invalid YAML or a missing field fails setup with `SCHEMA_VIOLATION`. Reinstall the
plugin or fix the file named in the error.
