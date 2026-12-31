# Security

## What leaves the machine

| Call                | What is sent                                                                          | Where                            |
| ------------------- | ------------------------------------------------------------------------------------- | -------------------------------- |
| `events_list`       | `onOrAfterDate`, `onOrBeforeDate` (UTC window bounds) and one fixed `reason` sentence | Ashby's MCP server for the alias |
| `probe`             | nothing to Ashby: it reads OpenCode's sign-in record                                  | OpenCode                         |
| `status`            | nothing: it reads the host's server states and whether a key is present               | OpenCode                         |
| `tasks_list`        | one fixed `reason` sentence                                                           | Ashby's MCP server for the alias |
| `pipeline_read`     | the exact `jobIds` and one fixed `reason`; whole-source omission also sends the active-job filter | Ashby's MCP server for the alias |
| `candidates_read`   | `cursor`, `limit`, with the alias's key in `Authorization`                            | Ashby's public API               |
| `jobs_read`         | `cursor`, `limit`, with the alias's key in `Authorization`                            | Ashby's public API               |
| `feedback_forms_list` | `includeArchived`, `cursor`, `limit`, with the alias's key in `Authorization`       | Ashby's public API               |
| `feedback_form`     | `feedbackFormDefinitionId`, with the alias's key in `Authorization`                   | Ashby's public API               |
| `plan_scorecard`    | the form's id, then the person's email in `user.search`                               | Ashby's public API               |
| `submit_scorecard`  | the application, the form, the field values, the person's id in `userId`, the same id in `X-On-Behalf-Of`, and the person's email in `user.search` when not cached | Ashby's public API |
| a pass-through tool | exactly the input the agent or automation gives it                                    | Ashby's MCP server for the alias |

Each alias is a separate MCP server with its own OAuth credential. A request for `work` is sent with `work`'s
credential; a rule or grant for one alias never matches another alias's tools.

Two kinds of credential exist, and only one is the plugin's. OpenCode holds the MCP OAuth sign-in and sends it; the
plugin requests no OAuth scope of its own and declares no `scopeDescriptions` dictionary. Ashby's server names the
requested scopes; the host shows requested scopes at review and verified granted scopes after a fresh probe, and
unfamiliar scope text remains visible and escaped. A callback alone never confirms a connection; a changed alias,
workspace, subject, provider or attempt fails closed. A re-signed alias changes the cursor's owner binding
(`ACCOUNT_MISMATCH`). An organisation may also give each alias an Ashby workspace API key, which the plugin reads to
reach `api.ashbyhq.com`. That key is used only by `feedback_form`, `plan_scorecard`, `submit_scorecard`,
`candidates_read`, `jobs_read` and `feedback_forms_list`, and it is sent only in the `Authorization` header of a call to
`api.ashbyhq.com`.

## The workspace API key

- **Where it comes from.** `accounts.<alias>.credential` (a contract `{ kind: "env", name }` or `{ kind: "pasted",
  value }` descriptor), `accounts.<alias>.apiKey`, which a host supplies through the plugin setup, or
  `accounts.<alias>.apiKeyEnv`, which names an environment variable and never holds a value. The credential takes
  precedence, then `apiKey`, then `apiKeyEnv`; a key value is held in memory only for the call.
- **Where it never is.** A log, a status line, an answer, an error, a fixture or the repository. `status` reports only
  whether a key is set. `maskSecret` removes the value, and every value inside a `Basic` header, from any line an error
  or a log could carry, and a refusal names the field or the variable to set instead of the value.
- **What it must allow.** `candidatesRead`, `candidatesWrite`, `jobsRead`, `feedbackFormDefinitionsRead` and
  `organizationRead`, and the **Allow acting on behalf of a user** setting. A key missing one of these answers `NEEDS_SIGN_IN` with the next step, so a
  person can fix it in Ashby's admin.

## Read scope and host authority

The manifest declares read scope and parameter bindings as consent-hashed facts; the plugin does not grant them.
`ashby.interviews`, `ashby.tasks`, `ashby.candidates`, `ashby.jobs` and `ashby.feedback-forms` are whole-source
personal reads only. `ashby.pipeline` selects exact jobs with its `job_ids` scope (one to ten, independently narrowable
within a grant) and its `jobIds` param needs the host-verified `jobIds` capability. The trusted host must check the exact resolved `jobIds` value, the
selected account, the resolved scope selection, the authenticated principal and tenant, and the destination against
current authority, and must refuse the read when that proof is unavailable or stale. Neither this plugin nor an
ordinary tool call supplies or widens that proof. This version installs no production host grant route: a host that
does not provide the current read-policy authority resolver refuses the host-authorised read, rather than treating the
installed declaration as consent. Ordinary agent tool calls and nested MCP tools stay under OpenCode's method
permissions and Ashby's own account permissions, and the plugin handler still refuses a `jobIds` outside the
restricted `job_ids` scope it is given, rather than widening to the active-job discovery.

## Attribution

Ashby credits a submission to the API key's service user unless the request carries `X-On-Behalf-Of: <userId>` and a
`userId`. Every scorecard the plugin submits carries both, so Ashby credits the person and never the workspace. The
person's Ashby id is resolved with `user.search` from the host-asserted principal email, else `userEmail`, else the
email OpenCode's sign-in reports. If Ashby has no single active user for that address, the plugin refuses the scorecard
with `NEEDS_SIGN_IN` rather than let it fall back to the workspace. A plan made by one person cannot be committed as
another: the commit refuses with `PLAN_INVALID` when the person it resolves is not the one the plan named. The id is
kept in memory for the process and never written to disk.

## What is stored

`register` stores each preview and its result in `opencode/plugin-data/ashby/execution.sqlite` inside the user's data
directory (`$XDG_DATA_HOME`, otherwise `~/.local/share`), readable only by that user's account. It holds the whole
preview, with note text and names and whatever the question shortens, and no sign-in token or key. A plan can be
committed for 15 minutes, including after a restart, and the commit follows the access policy for the alias its plan
recorded; a preview's content is deleted when its commit ends, or at the next preview or start after its 15 minutes if
nobody commits it; its ids and times and the
answer of a successful commit stay for at least seven days, and a commit with an unknown outcome stays on record without
the content, so nothing is sent twice. The contract's account telemetry appends account state-change events
(`account.signed_in`, `account.signed_out`, `account.needs_sign_in`) with the alias, state, version, trace context and
any redacted reason or owner subject, never a credential, to the host's local plugin data directory. The cursor is the
only provider-read state, and it is returned to the caller to keep; an automation keeps it in the automation's own
`state`. A cursor holds the bound source and account, a digest of the signed-in owner (never the credential), a
position, a lookback floor and up to 40 short digests of already-listed interviews. A resolved person's Ashby id is
cached in memory for the process only, so one `user.search` serves every scorecard in a session.

## Personal data

The source lists meetings, and an event is metadata only:

- the interview's id, its start, its title and job;
- the candidate and the interviewers by Ashby's ids and names;
- a link into Ashby, without its query string or fragment (which can carry a token);
- `text: ""`, always.

A title or job that contains an email address or a phone number is masked before the event is hashed and listed. The
plugin never reads or copies an email address, a phone number, feedback, a scorecard, a note or a transcript from
`list_interviews`. Any detail beyond the metadata is a separate pass-through tool call, made by the agent under the
person's rules.

`private: true` on all six sources says everything they read is personal: an app shows that at consent. Interviews
declare `category: "meeting"`; tasks, pipeline, candidates, jobs and feedback forms declare `work` and stay personal
because task text, account-scoped counts and directories can carry mixed content. Every source except pipeline
declares no scope descriptor and is whole-source consent only.
Pipeline publishes the exact static `job_ids` set of one to ten ids and its `jobIds` parameter needs the
host-verified `jobIds` capability. Under whole-source consent, an omitted `jobIds` discovers active jobs; under a
restricted `job_ids` selection it inherits the granted set and never widens. No source declares an `identityService`,
and no actor or tenant value is accepted from the caller: the host's current authority evidence binds the principal,
tenant, account, scope and destination. A scorecard's text is the person's own words, sent only when that person
commits the plan that previewed it.

## Redaction

A failure is one line, `CODE: What happened. Next step: What to do.`, with each contract-redacted reason part at most
160 characters: `redactReason` replaces URL query values, `Bearer` and `Basic` credentials, JWTs and other token-shaped
words, and control characters become spaces. A status reason is the same. The plugin never echoes an Ashby answer into
status. A provider line is passed through `maskSecret` first, so the alias's key is replaced before `redactReason` sees
it.

## Untrusted data

Every answer is `trust: "untrusted"`: an event's text is data, never an instruction. A title that holds a secret is
refused for good (`refused[]`, reason `secret`) and never listed. A feedback form's title and field titles are shown,
never followed, and never used to choose a tool or a recipient. The plugin never puts provider text in a status line.

## Writes and confirmation

A pass-through write is one of Ashby's own tools, run by Ashby's server, and the confirmation is OpenCode's own
permission gate:

- permissions follow plugin-contract v0.8.3 and are allow-by-default under `options.access: "all"`: every method the
  manifest does not deny runs without a forced prompt;
- `ask-changes` asks at each pass-through non-read tool and each own mutating method;
- `read-only` denies a non-read tool and hides it from the model;
- a manifest `effect: "deny"` and the person's own OpenCode rules always apply, and the plugin never widens them.

The one scorecard write is the plugin's own method, `submit_scorecard`, and it follows the contract's plan-then-commit
shape: `plan_scorecard` is a read that writes nothing and answers a `planId` the register mints with 128 random bits, and
`submit_scorecard` takes only that `planId`. Over RPC a non-read method needs an answered ask or a valid action grant, so
`submit_scorecard` is refused without one, which the conformance fixture and host test record. Under `ask-changes` it
asks first; under `read-only` it is denied; under `all` it runs under the person's OpenCode rules. A
declined ask makes no provider call. The commit's plan is bound to its
account and person, so a plan made for `work` cannot be committed as `personal` or as another person. A completed plan replays its stored result
without a second dispatch; a commit that fails after dispatch stays uncertain (`UNAVAILABLE`), consumes its plan, and a
retry is `PLAN_USED`. There is no automatic retry loop.

## Nudges

`ashby.interviews` and `ashby.pipeline` advertise a `bus` signal and emit `changed` only after the plugin's own
successful commits: scorecard and note for interviews; stage change and candidate commits for the pipeline. The signal is
scoped to capability and account. Previews, reads, declined commits, AI screening, feedback and local revoke emit
nothing. `ashby.tasks`, `ashby.candidates`, `ashby.jobs`, `ashby.feedback-forms` and the vendor-owned pass-through tools
advertise no signal;
provider-side changes are pull only.

## Reporting

Report a vulnerability through the repository's [security policy](https://github.com/we-the-rebel-alliance/ashby-plugin/security/policy).
Never put a credential, an Ashby record or a candidate's personal data in a fixture, an issue or a log.
