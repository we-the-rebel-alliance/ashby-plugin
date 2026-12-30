# Ashby

<!-- header:start -->
<!-- header:meta {"title":"Ashby","tagline_1":"Ashby MCP in OpenCode.","tagline_2":"Interviews, candidates and pipelines.","strip":"plugin-contract \u00b7 MCP \u00b7 OpenMono docs","licence":"MIT","lang":"TypeScript","has_release":true} -->

<div align="center">

[![ci](https://github.com/we-the-rebel-alliance/ashby-plugin/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/we-the-rebel-alliance/ashby-plugin/actions/workflows/ci.yml)
[![docs](https://img.shields.io/badge/docs-mkdocs%20material-blue.svg)](https://we-the-rebel-alliance.github.io/ashby-plugin/)
[![release](https://img.shields.io/github/v/release/we-the-rebel-alliance/ashby-plugin?include_prereleases&label=release&logo=github)](https://github.com/we-the-rebel-alliance/ashby-plugin/releases)
[![licence](https://img.shields.io/badge/licence-MIT-yellow.svg)](LICENSE)
[![runtime](https://img.shields.io/badge/runtime-TypeScript-orange.svg)](#development)

</div>

```text
    _        _     _
   / \   ___| |__ | |__  _   _
  / _ \ / __| '_ \| '_ \| | | |
 / ___ \\__ \ | | | |_) | |_| |
/_/   \_\___/_| |_|_.__/ \__, |
                         |___/

   Ashby MCP in OpenCode.
   Interviews, candidates and pipelines.
```

<div align="center">

**Ashby MCP in OpenCode. Interviews, candidates and pipelines.**
plugin-contract · MCP · OpenMono docs

[Docs](https://we-the-rebel-alliance.github.io/ashby-plugin/) · [Quickstart](#30-second-start) · [Contract](docs/reference/contract.md) · [Development](#development) · [Security](https://github.com/we-the-rebel-alliance/ashby-plugin/security/policy)

</div>

<!-- header:end -->

Ashby's official MCP server in OpenCode, for recruiters and hiring teams: one Ashby account per alias, your interviews
as meeting events for automations, Ashby's own 22 MCP tools for candidates, pipelines and feedback, and an interview
scorecard you submit as yourself through Ashby's public API.

## What it does

- Read your interviews as meeting events, metadata only, with a cursor that survives a restart.
- Find a candidate, read a job pipeline, pending tasks and submitted feedback.
- Add a note, create a candidate, move an application stage or draft an AI screening interviewer.
- Read an interview's feedback form, and submit a scorecard with a rating and text, previewed and then committed.
- Report every alias's state, name the credential behind one alias, and say whether it can submit a scorecard.
- Keep two or more Ashby accounts apart: each alias is its own MCP server, OAuth credential, permission rule and
  cursor.

## Contract

- **For:** Ashby in OpenCode, for recruiters and hiring teams: one Ashby account per alias, interviews as meeting events, tasks, pipeline and API directory snapshots, Ashby's own 22 MCP tools for candidates, pipelines and feedback, and ten preview-then-commit writes, a scorecard among them, attributed to the signed-in person.
- **Not for:** sign-in, credentials, the MCP transport, permission prompts or an agent runtime, which OpenCode holds; or Ashby's own tool inputs, results, form shapes and account data, which Ashby holds.
- **Publishes:** each GitHub Release at its approved tag: the npm tarball `@we-the-rebel-alliance/ashby-plugin` at the release version, with its capabilities manifest at version 2; `conformance.json`; and `SHA256SUMS` over both, each named by its bare file name. Nothing is published to npm.
- **Consumes:** `@we-the-rebel-alliance/plugin-contract` v0.8.3, locked at commit `cccf84a31421717b335bde9f7d06bf86e5a863ec`, and bundled into `dist/`; OpenCode's plugin API 2.6.7; Ashby's MCP server for `list_interviews`, the task and pipeline reads, the typed writes and its 22 tools; and Ashby's public API at `api.ashbyhq.com` for a feedback form, a user lookup, a scorecard submission, candidate and job lists and feedback form definitions.
- **Run by:** today a person's own OpenCode installs it from the release tag.

### Connection display

Hosts can load `./package.json` and `./presentation.v1.json` from the installed package without starting the plugin.
Use `./icon.svg`, `./icon-128.png` or `./icon-256.png` for the plugin. Supply your own product name, logo and theme through
[the presentation API](https://github.com/we-the-rebel-alliance/plugin-contract/blob/v0.8.3/docs/reference/presentation.md).
The host chooses an available account method and verifies the selected account after approval.

## Highlights

- **22 pass-through tools.** Each Ashby tool is declared read, write or send, so an app knows the risk before it runs.
- **One server per alias.** `ashby` is the default account; `ashby-work` and `ashby-personal` are others.
- **Typed writes, previewed.** A note, a stage change, a new candidate, a candidate considered for a job, an AI
  screening interviewer create/version/outline change, feedback to Ashby's team and a revoke are each a `plan_*` that
  writes nothing and a commit that takes only the `planId`, so the person sees the exact call first.
- **A scorecard as yourself.** An organisation's workspace key submits the scorecard with your Ashby user id in `userId`
  and `X-On-Behalf-Of`, so Ashby credits you and never the workspace. The key is read from the hosted setup (a contract
  `credential` descriptor, `apiKey` or `apiKeyEnv`), and never written down, logged or shown.
- **Five snapshots.** `ashby.tasks` is what Ashby says you owe; `ashby.pipeline` counts a job's candidates in every
  stage; `ashby.candidates` and `ashby.jobs` list the candidate and job directories through Ashby's public API; and
  `ashby.feedback-forms` lists the feedback form definitions.
- **Explicit consent and bounded params.** All six sources are personal. Every source except `ashby.pipeline` is
  whole-source consent only. `ashby.pipeline` publishes an exact static `job_ids` scope of one to ten ids, which a read
  may narrow to a granted subset, and binds its `jobIds` param to the host-verified `jobIds` capability. Under explicit
  whole-source consent, omitting `jobIds` discovers up to ten active jobs; under a restricted `job_ids` selection it
  inherits the granted set and never widens to all active jobs. More than ten is refused rather than shortening the
  snapshot.
- **Truthful signals.** `ashby.interviews` and `ashby.pipeline` advertise a bus nudge after the plugin's own successful
  writes; provider-side changes are pull-only. The other four sources are pull-only, and the vendor-owned pass-through
  tools emit no plugin nudge.
- **Supported beta host.** OpenCode 2.6.7 is the supported beta target with `tested` empty pending release qualification. Other versions start and report that version as untested, refusing only if a required API is missing.
- **OpenCode owns sign-in.** OpenCode holds the MCP OAuth sign-in, the MCP transport, permission prompts and limits; the
  plugin holds only the scorecard's workspace key.
- **No runtime dependencies.** The committed bundle carries the contract and its parser.
- **Three access levels.** Permissions are allow-by-default under `all`; `ask-changes` asks before every mutating
  method, `read-only` denies them, and the person's own OpenCode rules and `effect: "deny"` always apply.
- **Metadata-only interviews.** Email addresses and phone numbers are masked; an event never carries feedback, a note
  or a transcript.
- **Two agent skills.** `ashby` covers reads, and `ashby-write` covers changes, the scorecard included.

## 30-second start

`v0.0.12` is a release for OpenCode 2.6.7. Other versions start and report untested status, refusing only if a required API is missing.

An Org Admin must turn on Ashby's MCP Server (Admin → `Organization Setup` → Opt-In Features) and give each user
Elevated Access. Then install the plugin and sign in:

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.12
opencode mcp auth ashby
```

In OpenCode's terminal app, open `/mcps`, choose `ashby` (or `ashby-<alias>`) and sign in. In an app that has no
`/mcps`, open its list of MCP servers in the settings and sign in there.

Ask the agent to list your interviews or to read a candidate, or run `status` to see every alias.

## Submitting a scorecard

Reading a form and submitting a scorecard use Ashby's public API, which needs a workspace API key per alias. The key
needs `candidatesRead`, `candidatesWrite`, `jobsRead`, `feedbackFormDefinitionsRead` and `organizationRead`, and the
**Allow acting on behalf of a user** setting. Supply it one of two ways, never in the repository:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.12",
      "options": {
        "accounts": {
          "work": { "apiKeyEnv": "ASHBY_WORK_API_KEY", "userEmail": "ana@example.com" }
        }
      }
    }
  ]
}
```

`apiKeyEnv` names an environment variable and never holds the value; `apiKey` pastes a value a host supplies; the
contract `credential` descriptor (`env` or `pasted`) takes precedence over both. The plugin reads the person from the
host-asserted principal email when present, else `userEmail` when set, else OpenCode's sign-in email for the alias's
server, resolves their Ashby user id with `user.search`, and refuses the scorecard rather than credit the workspace. Read the form with
`feedback_form`, preview with `plan_scorecard`, and commit with `submit_scorecard`. The scorecard commit follows the
plugin's allow-by-default access policy: over RPC it needs an answered ask or a verified action grant, and under
`ask-changes` a declined ask writes nothing. A commit whose response is uncertain is never retried automatically.

## Documentation

| Section | Pages |
|---|---|
| Getting started | [Installation](docs/getting-started/installation.md), [Quick start](docs/getting-started/quickstart.md), [Configuration](docs/configuration.md) |
| Guides | [Accounts](docs/accounts.md), [Automations](docs/automations.md), [Troubleshooting](docs/guides/troubleshooting.md) |
| Reference | [Contract](docs/reference/contract.md), [Capabilities](docs/capabilities.md), [Errors](docs/reference/errors.md), [Security](docs/reference/security.md) |
| Development | [Architecture](docs/development/architecture.md), [Testing and checks](docs/development/testing.md), [Release](docs/development/release.md) |

The declaration below is generated from the manifest.

<!-- generated:capabilities -->
### Methods

| Method | Class | Accounts | Operations |
|---|---|---|---|
| `status` | read | none | none |
| `accounts_list` | read | none | none |
| `accounts_add` | admin | none | none |
| `accounts_remove` | admin | none | none |
| `events_list` | read | optional | `list_interviews` |
| `probe` | read | optional | none |
| `feedback_form` | read | optional | `feedbackFormDefinition.info` |
| `plan_scorecard` | read | optional | `feedbackFormDefinition.info`, `user.search` |
| `submit_scorecard` | write | none | `user.search`, `applicationFeedback.submit` |
| `tasks_list` | read | optional | `get_pending_tasks` |
| `pipeline_read` | read | optional | `get_job_pipeline`, `filter_records` |
| `plan_note` | read | optional | `add_note_to_candidate` |
| `commit_note` | write | none | `add_note_to_candidate` |
| `plan_stage_change` | read | optional | `change_application_stage` |
| `commit_stage_change` | send | none | `change_application_stage` |
| `plan_candidate_create` | read | optional | `create_candidate` |
| `commit_candidate_create` | write | none | `create_candidate` |
| `plan_candidate_consider` | read | optional | `consider_candidate_for_job` |
| `commit_candidate_consider` | send | none | `consider_candidate_for_job` |
| `plan_revoke` | read | optional | none |
| `revoke` | write | none | none |
| `candidates_read` | read | optional | `candidate.list` |
| `jobs_read` | read | optional | `job.list` |
| `feedback_forms_list` | read | optional | `feedbackFormDefinition.list` |
| `plan_ai_screening_create` | read | optional | `create_ai_interviewer` |
| `commit_ai_screening_create` | write | none | `create_ai_interviewer` |
| `plan_ai_screening_version` | read | optional | `create_ai_interviewer_version` |
| `commit_ai_screening_version` | write | none | `create_ai_interviewer_version` |
| `plan_ai_screening_update` | read | optional | `update_ai_interviewer_outline` |
| `commit_ai_screening_update` | write | none | `update_ai_interviewer_outline` |
| `plan_mcp_feedback` | read | optional | `submit_mcp_feedback` |
| `commit_mcp_feedback` | send | none | `submit_mcp_feedback` |
| `mcp:add_note_to_candidate` | write | none | `add_note_to_candidate` |
| `mcp:change_application_stage` | send | none | `change_application_stage` |
| `mcp:consider_candidate_for_job` | send | none | `consider_candidate_for_job` |
| `mcp:create_ai_interviewer` | write | none | `create_ai_interviewer` |
| `mcp:create_ai_interviewer_version` | write | none | `create_ai_interviewer_version` |
| `mcp:create_candidate` | write | none | `create_candidate` |
| `mcp:describe_object_fields` | read | none | `describe_object_fields` |
| `mcp:filter_records` | read | none | `filter_records` |
| `mcp:get_ai_interviewer_details` | read | none | `get_ai_interviewer_details` |
| `mcp:get_ai_screening_interview_analytics` | read | none | `get_ai_screening_interview_analytics` |
| `mcp:get_ai_screening_interview_results` | read | none | `get_ai_screening_interview_results` |
| `mcp:get_candidate` | read | none | `get_candidate` |
| `mcp:get_interview_details` | read | none | `get_interview_details` |
| `mcp:get_interview_plan` | read | none | `get_interview_plan` |
| `mcp:get_job_pipeline` | read | none | `get_job_pipeline` |
| `mcp:get_pending_tasks` | read | none | `get_pending_tasks` |
| `mcp:get_record_details` | read | none | `get_record_details` |
| `mcp:get_submitted_feedback` | read | none | `get_submitted_feedback` |
| `mcp:list_interviews` | read | none | `list_interviews` |
| `mcp:search_records_by_name` | read | none | `search_records_by_name` |
| `mcp:submit_mcp_feedback` | send | none | `submit_mcp_feedback` |
| `mcp:update_ai_interviewer_outline` | write | none | `update_ai_interviewer_outline` |

### Sources

| Source | Kind | Reads or output | Method | Category | Private | Operations | Cost |
|---|---|---|---|---|---|---|---|
| `ashby.interviews` | events | `meeting` | `events_list` | meeting | true | `list_interviews` | free |
| `ashby.tasks` | snapshot | `list` | `tasks_list` | work | true | `get_pending_tasks` | free |
| `ashby.pipeline` | snapshot | `table` | `pipeline_read` | work | true | `get_job_pipeline`, `filter_records` | free |
| `ashby.candidates` | snapshot | `table` | `candidates_read` | work | true | `candidate.list` | free |
| `ashby.jobs` | snapshot | `table` | `jobs_read` | work | true | `job.list` | free |
| `ashby.feedback-forms` | snapshot | `list` | `feedback_forms_list` | work | true | `feedbackFormDefinition.list` | free |

### Actions

| Action | Effects | Preview | Commit |
|---|---|---|---|
| `ashby.scorecard` | notify | `plan_scorecard` | `submit_scorecard` |
| `ashby.note` | notify | `plan_note` | `commit_note` |
| `ashby.stage-change` | notify | `plan_stage_change` | `commit_stage_change` |
| `ashby.candidate-create` | local | `plan_candidate_create` | `commit_candidate_create` |
| `ashby.candidate-consider` | notify | `plan_candidate_consider` | `commit_candidate_consider` |
| `ashby.revoke` | local | `plan_revoke` | `revoke` |
| `ashby.ai-screening-create` | local | `plan_ai_screening_create` | `commit_ai_screening_create` |
| `ashby.ai-screening-version` | local | `plan_ai_screening_version` | `commit_ai_screening_version` |
| `ashby.ai-screening-update` | irreversible | `plan_ai_screening_update` | `commit_ai_screening_update` |
| `ashby.mcp-feedback` | notify | `plan_mcp_feedback` | `commit_mcp_feedback` |

### Bus events

`rpc.ashby.changed`
<!-- /generated:capabilities -->

### Errors

<!-- generated:errors -->
| Code | Meaning |
|---|---|
| `NEEDS_SIGN_IN` | the account is not signed in |
| `SCOPE_MISSING` | the call needs a scope the person has not confirmed |
| `ACCOUNT_REQUIRED` | the plugin serves several accounts and the call names none |
| `ACCOUNT_UNKNOWN` | the call names an alias the plugin does not serve |
| `ACCOUNT_MISMATCH` | the item belongs to another account |
| `CURSOR_INVALID` | the cursor is malformed, or belongs to another source, account or scope |
| `CURSOR_EXPIRED` | the provider no longer keeps the history the cursor names |
| `RATE_LIMITED` | the provider asked the plugin to slow down |
| `BUDGET_EXCEEDED` | the read would cost more than the person allows |
| `SOURCE_DISABLED` | the person turned this source or action off |
| `TOO_LARGE` | the answer is larger than the source's maxBytes |
| `INPUT_INVALID` | the input does not match the method's schema |
| `SOURCE_UNKNOWN` | the plugin declares no such source |
| `NOT_FOUND` | the requested item does not exist |
| `SCHEMA_VIOLATION` | an answer does not keep the contract's shape |
| `PERMISSION_DENIED` | the person's grant does not cover the call, or the person declined the change |
| `PLAN_INVALID` | the plan is missing, or belongs to another method |
| `PLAN_USED` | the plan is already in flight or failed after starting |
| `GRANT_INVALID` | the action grant did not verify, or was already spent |
| `HOST_UNTESTED` | OpenCode is outside the plugin's tested range |
| `OPTIONS_INVALID` | the plugin's options do not match their schema |
| `UNAVAILABLE` | the provider could not be reached |
<!-- /generated:errors -->

## Development

```sh
npm ci --ignore-scripts
npm run bundle && git diff --exit-code dist/
npm run check
python3 -m venv .venv && .venv/bin/pip install -r docs/requirements.txt
.venv/bin/mkdocs build --strict
bash scripts/brand-guard.sh
```

`npm run check` runs biome, the type check, the bundle check, vitest, `plugin-kit check` and the packed entry. See
[CONTRIBUTING.md](CONTRIBUTING.md) for the tests and the manifest-first rule.

## Release

A release is an annotated tag `v<version>` on a green commit of `master`. CI's release
workflow checks that the tag names the package's version and publishes the GitHub Release with the tarball,
`SHA256SUMS` and the conformance report. Nothing is published to npm.

## Licence

MIT. See [LICENSE](LICENSE).
