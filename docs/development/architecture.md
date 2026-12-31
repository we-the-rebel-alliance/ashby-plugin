# Architecture

The plugin is a thin contract layer over Ashby. OpenCode owns the MCP transport, OAuth, permission prompts and result
limits; Ashby owns its 22 tool inputs and results, and its public API owns the feedback form and the scorecard. The
plugin declares the accounts, writes one handler table for its 32 own methods, runs Ashby's MCP tools through
OpenCode's own executor, reaches Ashby's public API for a form, a scorecard and three directory snapshots, reports status, and registers its two
skills. It has no runtime dependencies. Its one credential is the alias's workspace API key, used only by the scorecard
methods and the three API directory snapshots. All provider tests are synthetic and local.

## Layout

| Path                         | Role                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `src/index.ts`               | `Plugin.define({ id, setup })`: the host gate, accounts, provider, workspace, handler table, `register`, the two skills |
| `src/manifest.ts`            | Reads `package.json`, validates and exports the `manifest`, version and package name |
| `src/accounts.ts`            | The server-name derivation (`accountName`), per-alias server registration, connection details, revoke watcher and host records |
| `src/revoke.ts`              | Marks one alias's connection as needing a sign-in again, without touching other aliases or Ashby |
| `src/provider/index.ts`      | The only place the Ashby endpoint is named; `ctx.tool.list()`/`execute`, result and error mapping, the owner from OpenCode's sign-in |
| `src/provider/interviews.ts` | Ashby's `list_interviews` envelope, the interview facts, the event, and contact masking |
| `src/provider/snapshot.ts`   | The task and pipeline answer readers, item caps, completion markers and bounds |
| `src/provider/directory.ts`  | The candidate, job and feedback form API list readers and bounds |
| `src/provider/api.ts`        | The one public-API endpoint, Basic auth, the API version, `X-On-Behalf-Of`, and error mapping |
| `src/provider/scorecard.ts`  | A feedback form read as fields, a submission body, and the person's id |
| `src/credential.ts`          | The alias's workspace key and acting person, from the contract descriptor, profile or host sign-in |
| `src/workspace.ts`           | The key, the person and the client, shared by the scorecard methods and API snapshots |
| `src/handlers/index.ts`      | The one handler table: status, accounts, interviews, probe, form, scorecard, snapshots and typed writes |
| `src/handlers/accounts.ts`   | `accounts_list`, with non-secret connection details per alias |
| `src/handlers/status.ts`     | `statusAnswer` from the accounts module, one state per alias |
| `src/handlers/events.ts`     | The windows, the lookback, the cursor and the page |
| `src/handlers/probe.ts`      | The signed-in owner of one alias |
| `src/handlers/feedback-form.ts` | `feedback_form`, and the shared form read |
| `src/handlers/schemas.ts`    | The one input schema for `plan_scorecard` |
| `src/handlers/scorecard.ts`  | `plan_scorecard` and `submit_scorecard` |
| `src/handlers/actions.ts`    | the nine typed preview/commit pairs beside the scorecard: note, stage, candidate create/consider, AI screening create/version/update, MCP feedback and revoke |
| `src/handlers/snapshot.ts`   | `tasks_list`, `pipeline_read`, `candidates_read`, `jobs_read` and `feedback_forms_list`, all in the snapshot envelope |
| `src/skills.ts`              | Reads `skills/<id>/SKILL.md`, parses its YAML frontmatter (including `>`, `|` block scalars), checks it and registers it through `ctx.skill.transform` |

## Setup

1. `assertHost(ctx, manifest)` refuses a host that lacks a required API, before anything is wired. The supported
   release is `2.6.7`; any other starts and reports untested status. `allowUntestedHost` is reserved.
2. `readSkills()` reads every `skills/<id>/SKILL.md`, parses its frontmatter as YAML (so `>`, `|`, `>-` and `|-`
   descriptions register their text) and checks the name, description and body; a malformed file fails setup with
   `SCHEMA_VIOLATION`.
3. `registerAshbyAccounts(ctx, manifest, options, serverConfig, hooks)` registers one Ashby MCP server per alias through
   `ctx.mcp.transform` (over the contract's `registerAccounts`): `ashby` for `default`, `ashby-work` for `work`. The
   endpoint is the same for every alias; the OAuth credential is keyed by the server name. It also watches connection
   events to clear one alias's cached person on disconnect or credential change. A transform that throws is recorded as
   a status problem, never fatal.
4. `accountsOf(manifest, options)` and `createWorkspace(...)` build the per-alias key and person once, over the
   profiles, the public API client and the host's sign-in lookup. Nothing is resolved until a scorecard method calls it.
5. `createProvider(ctx)` closes over the host context; no provider answer is cached between calls.
6. `createHandlers(...)` builds one handler per own method and passes the manifest's `maxBytes` for the source.
7. `register(ctx, manifest, handlers)` validates the table against `methods` (wire version 2), generates the access
   rules into every agent, wires the plan store and bus writer, and registers the 32 own tools in the `ashby`
   namespace and the one RPC id `ashby`.
8. `createQuietSurface` wraps `registerSkills(ctx, skills)` so checked skills are registered through
   `ctx.skill.transform` only while at least one account is connected. Setup returns one cleanup that disposes the
   account watcher, the quiet skill surface and the registration.

The package is version `0.0.13`, capabilities version 2, presentation sidecar version 1 and exact host
`2.6.7` with `tested: []`. `presentation.v1.json` stays neutral and records the admin
setup prerequisite; alternate branding lives only in `fixtures/sign-in.json`.

The manifest declares six personal sources. `ashby.interviews` (`meeting`) and the `work` sources `ashby.tasks`,
`ashby.candidates`, `ashby.jobs` and `ashby.feedback-forms` are whole-source consent only; `ashby.pipeline` (`work`)
publishes exact static `job_ids` scope (one to ten, independently narrowable within a grant) and binds its `jobIds`
param to the host-verified `jobIds` capability. The
pipeline handler inherits a restricted `scope.job_ids` when `jobIds` is omitted and refuses requested ids outside it,
so a restricted read never widens to active-job discovery; whole-source omission keeps discovery. The plugin installs
no host grant route or exact-value authority check; the host must supply that current proof and refuse without it.
`ashby.interviews` advertises a `bus` signal nudged by successful scorecard and note commits, and `ashby.pipeline` one
nudged by successful stage-change and candidate commits. The other four sources, AI screening, feedback, local revoke
and pass-through tools are pull only. Actions carry titles, descriptions, `effects` and `reversible: false`
without undo claims. Permissions follow plugin-contract v0.8.3 and are allow-by-default under
`options.access: "all"`; `ask-changes` asks at each mutating method, `read-only` denies them, and `effect: "deny"` plus
the person's OpenCode rules always apply.

The manifest declares the vendor's tools as 22 explicit `mcp:<tool>` rows. `register` refuses a handler for an `mcp:`
method: the vendor's server owns the tool and its input, so the plugin neither proxies nor re-registers it. That is why
those rows are `accounts: "none"`: the account is the server the agent calls (`ashby-work_add_note_to_candidate`), and
the tool takes no `account` argument. The contract's access module derives the same `<server>_<tool>` action for the
generated rules.

## The provider

`createProvider(ctx)` runs every Ashby MCP tool through one `readTool` path; `listInterviews` is the events source's
call, and the snapshots, previews and commits call other tools of the same alias:

1. looks up the alias's server with `ctx.mcp.list()` and refuses before any call when it is missing, disabled, still
   connecting or failed (`UNAVAILABLE`, with the state and a next step), or needs a sign-in (`NEEDS_SIGN_IN`);
2. derives the server name with `accountName` and the tool's effective id with `toolAction`, then finds that tool in
   `ctx.tool.list()`;
3. calls the tool's own `execute` with the method call's session, agent, message id, call id, signal and progress, so
   OpenCode sends the alias's credential and applies the alias's permission rule;
4. reads the structured output, or its JSON text, or the text; an empty answer is `UNAVAILABLE`, never zero;
5. maps a `Tool.Error` with a cause to `PERMISSION_DENIED`, Ashby's rate limit to `RATE_LIMITED`, an expired or rejected
   sign-in (`401` / unauthorized) to `NEEDS_SIGN_IN`, and anything else to `UNAVAILABLE`, on one redacted line. A call that
   never connects is refused, never awaited.

`owner(alias)` reads `ctx.integration.connection.active` for the integration the host attached to the alias's server and
returns `ashby:credential:<id>` with the credential's label and `verified: false`. It calls Ashby for nothing, which the
manifest states by declaring no operation for `probe`.

## The public API

`feedback_form`, `plan_scorecard`, `submit_scorecard`, `candidates_read`, `jobs_read` and `feedback_forms_list` use
`src/provider/api.ts`, the only code that reaches `api.ashbyhq.com`. Each call is `POST <endpoint>/<category>.<method>` with `Authorization: Basic base64(key + ":")`,
`Ashby-Version: 2026-01-01` and, for a write, `X-On-Behalf-Of: <userId>`. Ashby answers a 4XX as HTTP 200 with
`success: false`, so both the status and the envelope decide. An authorisation failure is `NEEDS_SIGN_IN`, a rate limit
`RATE_LIMITED`, anything else `UNAVAILABLE`, and every line goes through `maskSecret` first.

`src/workspace.ts` reads the alias's key from the contract `credential` descriptor, `accounts.<alias>.apiKey` or
`accounts.<alias>.apiKeyEnv`, resolves the person with `user.search` from the host-asserted principal email, then
`accounts.<alias>.userEmail`, then the sign-in email, and caches the id in memory. A missing key or an ambiguous person
is `NEEDS_SIGN_IN` before the write, so a scorecard is never credited to the workspace.

No provider answer is cached. The tool list is read on every provider call, so a server that reconnects or lists a new
tool is seen at once; a cursor, not a cache, is what makes a read resumable. The resolved person id is the one in-memory
cache, evicted per alias on revoke or disconnect.

## Support

`status` reads only the host: `ctx.mcp.list()` for each alias's server state, never Ashby. `connected` and `pending`
are `ready` (the host is connecting), `needs_auth` is `needs_sign_in`, and `disabled`, `failed` or a missing server is
`error` with a redacted reason. The handler passes `await call.unguardedAgents()` to `statusAnswer`; that call answers
`{ ok: true, agents }` or `{ ok: false, error }`, and `statusAnswer` records an unreadable list as a problem and answers
with an empty list. The handler's one state is the account telemetry recorder's last observed state per alias; it keeps
no provider data.

## OpenCode APIs used

| API                                                          | Why                                                       |
| ------------------------------------------------------------ | --------------------------------------------------------- |
| `Plugin.define`                                              | The one server entry                                      |
| `ctx.app.version`                                            | The host gate                                             |
| `ctx.mcp.transform`, `ctx.mcp.list()`                        | One Ashby server per alias, and its state                 |
| `ctx.tool.transform` (through `register`)                    | the 32 own tools, in the `ashby` namespace                 |
| `ctx.tool.list()`, `tool.execute`                            | `list_interviews` through the vendor's own executor       |
| `ctx.integration.connection.active`                          | The signed-in owner `probe`, every page name, and the scorecard's address |
| `ctx.integration.connection.status`                          | Marks one alias's connection as needing a sign-in again on revoke |
| `fetch`                                                      | Ashby's public API, for a form, a user and a scorecard    |
| `ctx.skill.transform`                                        | The plugin's two skills, from `skills/<id>/SKILL.md`       |
| `ctx.agent.transform`, `ctx.agent.list` (through `register`) | The generated access rules, and status's unguarded agents |
| `ctx.rpc.register` (through `register`)                      | The one RPC id `ashby`                                    |

No private OpenCode API is used. The bundle keeps only `@opencode/*` external; the contract is bundled, and there are no
runtime dependencies. `npm run bundle` writes the committed `dist/index.js`, and `npm run check` fails when it is stale.
