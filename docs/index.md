# Ashby

**Your Ashby interviews as events, and Ashby's own MCP tools per account.**

Ashby for OpenCode is for recruiters and hiring teams. It reads the signed-in person's interviews as meeting events
for automations, reports who is signed in, and passes Ashby's 22 MCP tools through to the agent: find a candidate,
read a pipeline, add a note, move an application. It also reads an interview's feedback form, submits a scorecard
with a rating and text, and reads candidate, job and feedback form directory snapshots through Ashby's public API,
credited to the signed-in person where a write names them. Each account alias is its own
Ashby MCP server, so two accounts never share an OAuth credential, a permission rule or a cursor.

## Start here

| Goal | Page |
|---|---|
| Install the plugin and sign in | [Installation](getting-started/installation.md) |
| Read your first interview | [Quick start](getting-started/quickstart.md) |
| Set options and access | [Configuration](configuration.md) |
| Add a second account | [Accounts](accounts.md) |
| Read interviews on a timer | [Automations](automations.md) |
| Submit an interview scorecard | [Submitting a scorecard](guides/submitting-a-scorecard.md) |
| Fix a failure | [Troubleshooting](guides/troubleshooting.md) |

## What it declares

The plugin has 32 methods of its own: `status` and `accounts_list`, which read the host; `events_list`, which
reads Ashby's MCP server for one alias, and `probe`, which reads the host's sign-in record; `feedback_form`,
`plan_scorecard` and `submit_scorecard`, which reach Ashby's public API for a form and a scorecard; five snapshots,
`tasks_list`, `pipeline_read`, `candidates_read`, `jobs_read` and `feedback_forms_list`; and ten preview-then-commit
pairs: scorecard, note, stage change, a new candidate, a candidate considered for a job, AI screening
create/version/update, feedback to Ashby's team and a revoke. There are 22 pass-through `mcp:<tool>` rows, six personal
sources (`ashby.interviews`, `ashby.tasks`, `ashby.pipeline`, `ashby.candidates`, `ashby.jobs` and
`ashby.feedback-forms`), one bus event (`changed`, emitted by the scorecard and note commits for interviews and by the
stage-change and candidate commits for the pipeline) and ten actions: `ashby.scorecard`, `ashby.note`,
`ashby.stage-change`, `ashby.candidate-create`, `ashby.candidate-consider`, `ashby.revoke`, `ashby.ai-screening-create`,
`ashby.ai-screening-version`, `ashby.ai-screening-update` and `ashby.mcp-feedback`.
`ashby.interviews` and `ashby.pipeline` advertise a bus signal for those commits; AI screening, feedback, local revoke,
the other four sources and pass-through tools emit no nudge and stay pull only. The complete declaration is in
[Capabilities](capabilities.md); the error codes are in
[Errors](reference/errors.md).

## How a read works

1. An **agent or automation** calls `events_list`.
2. `events_list` calls the **OpenCode MCP executor**.
3. The OpenCode MCP executor calls the **Ashby MCP server for the alias**.
4. The Ashby MCP server calls `list_interviews`.
5. The answer maps to **metadata-only meeting events**.
6. The page returns with a **cursor**.

OpenCode owns the transport, the sign-in and the permission rule. Ashby owns the tool inputs and results. The plugin
declares the account, maps the answer and returns a page with a cursor; it stores no Ashby record.

## How a scorecard works

| From | To |
|---|---|
| Agent | `feedback_form` |
| Agent | `plan_scorecard` |
| `plan_scorecard` | `user.search`: the person's Ashby id |
| `plan_scorecard` | Preview: rating, text, attributed to |
| Agent | `submit_scorecard` |
| `submit_scorecard` | `applicationFeedback.submit` with `userId` and `X-On-Behalf-Of` |
| `applicationFeedback.submit` | Credited to the person |

The three scorecard methods and the three API directory snapshots use the alias's workspace API key, which the
organisation sets in the plugin's setup through the contract `credential` descriptor, `apiKey` or `apiKeyEnv`. Every
write carries the person's Ashby id, so Ashby credits the person and never the workspace.

## Help

- [Troubleshooting](guides/troubleshooting.md) for a sign-in, an account or a cursor.
- [Security](reference/security.md) for what leaves the machine and what an event carries.
- [Architecture](development/architecture.md) for the provider and the OpenCode APIs.
