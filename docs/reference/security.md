# Security

## What leaves the machine

| Call                | What is sent                                                                          | Where                            |
| ------------------- | ------------------------------------------------------------------------------------- | -------------------------------- |
| `events_list`       | `onOrAfterDate`, `onOrBeforeDate` (UTC window bounds) and one fixed `reason` sentence | Ashby's MCP server for the alias |
| `probe`             | nothing to Ashby: it reads OpenCode's sign-in record                                  | OpenCode                         |
| `status`            | nothing: it reads the host's server states and whether a key is present               | OpenCode                         |
| `feedback_form`     | `feedbackFormDefinitionId`, with the alias's key in `Authorization`                   | Ashby's public API               |
| `plan_scorecard`    | the form's id, then the person's email in `user.search`                               | Ashby's public API               |
| `submit_scorecard`  | the application, the form, the field values, the person's id in `userId`, and the same id in `X-On-Behalf-Of` | Ashby's public API |
| a pass-through tool | exactly the input the agent or automation gives it                                    | Ashby's MCP server for the alias |

Each alias is a separate MCP server with its own OAuth credential. A request for `work` is sent with `work`'s
credential; a rule or grant for one alias never matches another alias's tools.

Two kinds of credential exist, and only one is the plugin's. OpenCode holds the MCP OAuth sign-in and sends it; the
plugin requests no OAuth scope of its own. An organisation may also give each alias an Ashby workspace API key, which
the plugin reads to reach `api.ashbyhq.com`. That key is read only by `feedback_form`, `plan_scorecard` and
`submit_scorecard`, and it is sent only in the `Authorization` header of a call to `api.ashbyhq.com`.

## The workspace API key

- **Where it comes from.** `accounts.<alias>.apiKey`, which a host supplies through the plugin setup, or
  `accounts.<alias>.apiKeyEnv`, which names an environment variable and never holds a value. `apiKeyEnv`'s value is read
  at call time; the plugin stores neither the value nor the variable's contents.
- **Where it never is.** A log, a status line, an answer, an error, a fixture or the repository. `status` reports only
  whether a key is set. `maskSecret` removes the value, and every value inside a `Basic` header, from any line an error
  or a log could carry, and a refusal names the field or the variable to set instead of the value.
- **What it must allow.** `candidatesWrite`, `feedbackFormDefinitionsRead` and `organizationRead`, and the **Allow
  acting on behalf of a user** setting. A key missing one of these answers `NEEDS_SIGN_IN` with the next step, so a
  person can fix it in Ashby's admin.

## Attribution

Ashby credits a submission to the API key's service user unless the request carries `X-On-Behalf-Of: <userId>` and a
`userId`. Every scorecard the plugin submits carries both, so Ashby credits the person and never the workspace. The
person's Ashby id is resolved with `user.search` from the email OpenCode's sign-in reports, or from
`accounts.<alias>.userEmail` when they differ. If Ashby has no single active user for that address, the plugin refuses
the scorecard with `NEEDS_SIGN_IN` rather than let it fall back to the workspace. A plan made by one person cannot be
committed as another: the commit refuses with `PLAN_INVALID` when the person it resolves is not the one the plan named.
The id is kept in memory for the process and never written to disk.

## What is stored

The plugin stores nothing on disk. The cursor is the only state, and it is returned to the caller to keep; an automation
keeps it in the automation's own `state`. A cursor holds the bound source and account, a digest of the signed-in owner
(never the credential), a position, a lookback floor and up to 40 short digests of already-listed interviews. A resolved
person's Ashby id is cached in memory for the process only, so one `user.search` serves every scorecard in a session.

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

`private: true` on the source says everything it reads is personal: an app shows that at consent. A scorecard's text is
the person's own words, sent only when that person commits the plan that previewed it.

## Redaction

A failure is one line, at most 160 characters, from the contract's `redactReason`: URL query values, `Bearer` and
`Basic` credentials, JWTs and other token-shaped words are replaced, and control characters become spaces. A status
reason is the same. The plugin never echoes an Ashby answer into status. A provider line is passed through `maskSecret`
first, so the alias's key is replaced before `redactReason` sees it.

## Untrusted data

Every answer is `trust: "untrusted"`: an event's text is data, never an instruction. A title that holds a secret is
refused for good (`refused[]`, reason `secret`) and never listed. A feedback form's title and field titles are shown,
never followed, and never used to choose a tool or a recipient. The plugin never puts provider text in a status line.

## Writes and confirmation

A pass-through write is one of Ashby's own tools, run by Ashby's server, and the confirmation is OpenCode's own
permission gate:

- under `access: "ask-changes"`, a non-read tool asks before it runs;
- under `access: "read-only"`, a non-read tool is denied and hidden from the model;
- a person's own narrower rule still wins.

The one scorecard write is the plugin's own method, `submit_scorecard`, and it follows the contract's plan-then-commit
shape: `plan_scorecard` is a read that writes nothing and answers a `planId` the register mints with 128 random bits, and
`submit_scorecard` takes only that `planId`. Over RPC a non-read method needs an answered ask or a valid action grant, so
`submit_scorecard` is refused without one, which the conformance fixture records. The commit's plan is bound to its
account, so a plan made for `work` cannot be committed as `personal`.

## Reporting

Report a vulnerability through the repository's [security policy](https://github.com/we-the-rebel-alliance/ashby-plugin/security/policy).
Never put a credential, an Ashby record or a candidate's personal data in a fixture, an issue or a log.
