# Ashby

**Your Ashby interviews as events, and Ashby's own MCP tools per account.**

Ashby for OpenCode is for recruiters and hiring teams. It reads the signed-in person's interviews as meeting events
for automations, reports who is signed in, and passes Ashby's 22 MCP tools through to the agent: find a candidate,
read a pipeline, add a note, move an application. It also reads an interview's feedback form and submits a scorecard
with a rating and text, through Ashby's public API, credited to the signed-in person. Each account alias is its own
Ashby MCP server, so two accounts never share an OAuth credential, a permission rule or a cursor.

## Start here

| Goal | Page |
|---|---|
| Install the plugin and sign in | [Installation](getting-started/installation.md) |
| Read your first interview | [Quick start](getting-started/quickstart.md) |
| Set options and access | [Configuration](configuration.md) |
| Add a second account | [Accounts](accounts.md) |
| Read interviews on a timer | [Automations](automations.md) |
| Fix a failure | [Troubleshooting](guides/troubleshooting.md) |

## What it declares

The plugin has nineteen methods of its own: `status` and `accounts_list`, which read the host; `events_list`, which
reads Ashby's MCP server for one alias, and `probe`, which reads the host's sign-in record; `feedback_form`,
`plan_scorecard` and `submit_scorecard`, which
reach Ashby's public API for a form and a scorecard; two snapshots, `tasks_list` and `pipeline_read`; and five more
preview-then-commit pairs, a note, a stage change, a new candidate, a candidate considered for a job and a revoke. There
are 22 pass-through `mcp:<tool>` rows, three personal sources (`ashby.interviews`, `ashby.tasks` and `ashby.pipeline`),
one bus event (`changed`, after each own commit that writes to Ashby) and six actions. `ashby.interviews` and
`ashby.pipeline` advertise a bus signal for those writes; `ashby.tasks` is pull only, and pass-through tools emit no
plugin nudge. The complete declaration is in [Capabilities](capabilities.md); the error codes are in
[Errors](reference/errors.md).

## How a read works

```mermaid
flowchart LR
  A[Agent or automation] --> B[events_list]
  B --> C[OpenCode MCP executor]
  C --> D[Ashby MCP server for the alias]
  D --> E[list_interviews]
  E --> F[Metadata-only meeting events]
  F --> G[Cursor]
```

OpenCode owns the transport, the sign-in and the permission rule. Ashby owns the tool inputs and results. The plugin
declares the account, maps the answer and returns a page with a cursor; it stores no Ashby record.

## How a scorecard works

```mermaid
flowchart LR
  A[Agent] --> B[feedback_form]
  A --> C[plan_scorecard]
  C --> D[user.search: the person's Ashby id]
  C --> E[Preview: rating, text, attributed to]
  A --> F[submit_scorecard]
  F --> G[applicationFeedback.submit with userId and X-On-Behalf-Of]
  G --> H[Credited to the person]
```

The three scorecard methods use the alias's workspace API key, which the organisation sets in the plugin's setup through
the contract `credential` descriptor, `apiKey` or `apiKeyEnv`. Every write carries the person's Ashby id, so Ashby
credits the person and never the workspace.

## Help

- [Troubleshooting](guides/troubleshooting.md) for a sign-in, an account or a cursor.
- [Security](reference/security.md) for what leaves the machine and what an event carries.
- [Architecture](development/architecture.md) for the provider and the OpenCode APIs.
