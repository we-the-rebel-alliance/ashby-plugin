# Changelog

## [0.0.13] - 2026-12-30

- **Docs:** aligns `README.md` to the canonical ten-section layout, moves `Submitting a scorecard` into
  `docs/guides/submitting-a-scorecard.md`, links the guide from the README and the MkDocs navigation, and updates the
  install pins to `v0.0.13`.
- **Permissions and coverage:** records plugin-contract v0.8.3 allow-by-default permissions under
  `options.access: "all"`, covers all six personal sources and all ten preview-then-commit actions in the docs and
  skills, and removes stale forced-ask wording.
- **Release:** bumps `package.json` and `package-lock.json` to `0.0.13`, rebuilds `dist/index.js` and refreshes the
  conformance fixture.

## [0.0.12] - 2026-12-30

- **Contract:** updates `@we-the-rebel-alliance/plugin-contract` to `v0.8.3`, commit `cccf84a31421717b335bde9f7d06bf86e5a863ec`, and rebuilds `dist/index.js`. Permissions are allow-by-default under `access: "all"`; `ask-changes` prompts for mutating methods, `read-only` denies them, and `effect: "deny"` plus the person's OpenCode permission rules always apply. Removed the manifest-level `effect: "ask"` declarations and the old `methodRequiresAsk` expectations.
- **Sources:** adds `ashby.candidates` and `ashby.jobs` as personal `table` snapshots through the public API's `candidate.list` and `job.list`, and `ashby.feedback-forms` as a personal `list` snapshot through `feedbackFormDefinition.list`, with real `candidates_read`, `jobs_read` and `feedback_forms_list` handlers, bounded rows, refusal of malformed or oversized answers, and tests. The public API client now exposes list page metadata and documents the added `candidatesRead` and `jobsRead` key permissions.
- **Actions:** adds `ashby.ai-screening-create`, `ashby.ai-screening-version` and `ashby.ai-screening-update` preview-then-commit actions over `create_ai_interviewer`, `create_ai_interviewer_version` and `update_ai_interviewer_outline`, plus `ashby.mcp-feedback` over `submit_mcp_feedback`, each with schemas, handlers, owner binding, raw-tool routing and tests. `ashby.application-archive` remains covered by `ashby.stage-change`, and Ashby's MCP server exposes no task create or complete tool, so no task actions are invented.
- **Docs and skills:** updates the configuration, capabilities, accounts, contract, security, architecture, testing and skill guidance for allow-by-default access and the new sources and actions.

## 0.0.11 (2026-12-28)

- **Contract:** updates `@we-the-rebel-alliance/plugin-contract` to `v0.8.1`, commit `ac7885054679c116c4df5633dfd6a258063fd324`, and rebuilds `dist/index.js`.
- **Added accounts:** declares a closed `capabilities.accounts.dynamicProfile` schema to limit what an added account may set. Static `options.accounts` continues to hold operator workspace API key and `userEmail` settings.
- **OAuth setup:** forwards `redirect_uri` only via `openCodeOAuthConfig` during `setup()` without making network calls at load time.

## 0.0.0-beta.7 (2026-12-28)

- **Contract:** updates `@we-the-rebel-alliance/plugin-contract` to `v0.0.0-beta.7`, commit `3a916c63e9f3696ad9be5793f2ce54d6eda71444`, and rebuilds `dist/index.js`.
- **OAuth client registration:** when `options.oauth.clientId` is set, calls `registerOAuthClientFromMetadata` against Ashby's RFC 7591 registration endpoint using the metadata document's `client_name`, `logo_uri` and `client_uri` (no hardcoded app name and no `client_secret`), persists the issued `client_id` in plugin storage, and passes `{ client_id, redirect_uri }`. When only `redirectUri` is set, passes `{ redirect_uri }` only. Failures propagate cleanly with the contract error rather than silently downgrading.
- **Re-sign-in note:** if you signed in previously with a dynamically registered client, sign in once more so token renewal uses the registered client.
- **Execution timeout:** sets a 120-second `timeout.execution` limit (`EXECUTION_TIMEOUT_MS = 120_000`) on every registered Ashby MCP server.
- **Status owner:** reports each ready account's `owner` in `status` using the host's active sign-in metadata without calling Ashby.

## 0.0.0-beta.6 (2026-12-27)

- **Contract:** updates `@we-the-rebel-alliance/plugin-contract` to `v0.0.0-beta.5`, commit `3081bcae078bbaa07cdee097e6dc96427004bce5`, and rebuilds `dist/index.js`.

## 0.0.0-beta.5 (2026-12-27)

- **Contract:** pins `@we-the-rebel-alliance/plugin-contract` `v0.0.0-beta.4`, commit `df67af905f984eb7d88ec2eae63bedfa25e61bc2`.
- **OAuth client options:** accepts `options.oauth` (`OAUTH_CLIENT_OPTIONS_SCHEMA`) and passes only `{ redirectUri }` to `openCodeOAuthConfig(...)` for dynamic client registration.
- **Quiet skills:** gates bundled skill registration with `createQuietSurface` and `hasConnectedAccount`, updating registration as account connection states change and disposing on teardown.
- **Dynamic accounts:** adds `accounts_add` and `accounts_remove` (`class: "admin"`, `effect: "ask"`, `accounts: "none"`) backed by `createDynamicAccountsManager`, keeping `accounts_list`, `status`, action allowance and revoke cleanup in sync across runtime aliases.
- **Multi-account conformance:** records `ownerSwap` and `isolation` cases in `fixtures/conformance.json`.
- **Owner and key binding:** binds action and scorecard plans to the signed-in owner digest and re-verifies before committing; keys the in-memory person cache by alias, workspace API key digest and email.
- **Revoke and status handling:** routes `ashby.revoke` through `accounts.revoke` before updating host connection status, and reports unknown MCP server states as `error` with an unknown-state reason.

## 0.0.0-beta.4 (2026-12-27)

- **Action event bindings:** `ashby.stage-change` and `ashby.candidate-consider` now include `ashby.interviews` in
  `appliesTo.sources` and bind to `meeting` events via `applicationId: "ids.applicationId"` and
  `candidateId: "ids.candidateId"` respectively.
- **Cancelled interview removals:** on lookback, a previously listed interview that comes back cancelled is emitted once
  in `removals[]` with `reason: "deleted"` and `at` set to the page's `asOf`, carrying only the interview id and never
  re-emitted as a live event or repeated on later pages. Interviews cancelled before initial listing stay omitted.
- **MCP auth errors:** HTTP `401` and unauthorized MCP tool errors now map to `NEEDS_SIGN_IN` with the server's sign-in
  next step, and non-`events_list` `RATE_LIMITED` refusals return a generic retry next step.

## 0.0.0-beta.3 (2026-12-27)

- **Contract:** moves to `plugin-contract` v0.0.0-beta.3, commit `adf52f959f68bab604d8a28c457f7d60a1517986`.
- **Release workflow:** pins the shared release workflow to `we-the-rebel-alliance/.github` commit `676c58ee37ae4d3661ffca68150f37bfe84adabc`.

## 0.0.0-beta.2 (2026-12-27)

- **Sign-in instructions:** name `/mcps` and `opencode mcp auth <server>` for MCP server sign-in.
- **`status`:** reports a `pending` server as `error` ("the server is still connecting") instead of `ready`, and writes no account event for it.

## 0.0.0-beta.1 (2026-12-27)

- **Contract:** moves to `plugin-contract` v0.0.0-beta.2, commit `e6eb2d0715665d27fbe5f921171c5de224d2c3bd`.
- **Storage of previews:** the content of a preview is deleted from the local file when its commit ends, or at the next
  preview or start after its 15 minutes if nobody commits it. The answer of a successful commit stays for at least seven
  days, so a repeated commit gets the same answer and nothing runs twice.

## 0.0.0-beta (2026-12-27)

- **Contract:** moves to `plugin-contract` v0.0.0-beta.1, commit `db6f0b6c3d407022e0ec8527df9063589a33fc10`.
- Bumped the beta host baseline from OpenCode `2.6.6` to `2.6.7`, with `tested` still empty pending stock binary
  evidence, and refreshed `@opencode/client`, `@opencode/plugin` and `@opencode/sdk` dev pins and lockfile to `2.6.7`.
- `ashby.pipeline` now publishes the v2 read declaration: an exact static `job_ids` scope of one to ten ids
  (`independent: true`, `dynamic: false`) and a `jobIds` param bound to the host-verified `ashby.pipeline.jobIds`
  capability. Whole-source omission keeps active-job discovery; a restricted `scope.job_ids` read inherits the granted
  set, refuses ids outside it, and never widens to all active jobs. The handler accepts the restricted scope, docs and
  skills state the host authority requirements and that no production grant route is installed here, and read-policy
  tests cover the installed manifest, selection, params and handler input.
- Every own commit and every non-read pass-through MCP row now declares an explicit `effect: "ask"`, so non-local
  changes and pass-through mutations ask for confirmation under `access: "all"` as well as `ask-changes`. The scorecard
  commit declares its underlying `user.search` operation.
- The task and pipeline snapshots refuse answers over their item caps (fifty tasks, five hundred rows, ten discovered
  active jobs), marked incomplete or marked malformed instead of silently truncating; more than ten discovered jobs
  directs the caller to pass `jobIds` in batches of up to ten. Pipeline `total`, `totalCount`, `matchedCount` and
  `returnedCount` fields are compared with meaningful measured facts for the shape: rows and distinct jobs for flat
  rows (rows sharing a job count once), and rows, distinct jobs and groups for grouped rows, with each group's own
  flags, cursors and counts checked against its own returned facts. Truncated totals, impossible zeros and inconsistent
  counts are refused while complete yields and true candidate totals still answer.
- Corrected the write skill to describe the four pass-through pairs, typed-only scorecard, alias and person binding,
  and the explicit asks.
- Removed dead helpers and unused exports, tightened every own tool description to 300 characters or fewer with explicit
  inputs and boundaries, and refreshed docs and skills for credential precedence, account-taking methods, every own
  commit asking, local account telemetry storage and the error reason limit.
- Set the package version to `0.0.0-beta`, capabilities wire version 2, exact OpenCode host `2.6.6` with `tested` empty
  pending stock binary evidence, and `@opencode/client`, `@opencode/plugin` and `@opencode/sdk` to `2.6.6`. The
  contract is `@we-the-rebel-alliance/plugin-contract` v0.0.0-beta, at commit `06404083bb6a9f201e05c95410afefcbee0ca570`.
- Actions now declare combined `effects` with complete titles, descriptions and explicit `reversible: false` (no
  untested undo claim). `ashby.note` is `notify`; `ashby.revoke` is `local`.
- Sources declare `category` (`meeting` for interviews, `work` for the snapshots), stay `private: true`, take
  whole-source consent with no invented scope key, and advertise `signals: ["bus"]` only for `ashby.interviews` and
  `ashby.pipeline`, which have real `changed` emitters after own writes. `ashby.tasks` and pass-through tools are pull
  only.
- Presentation sidecar v1 stays neutral and records the admin registration prerequisite; sign-in fixtures cover neutral
  and two alternate synthetic brands, requested versus granted scopes, callback verification, cancellation, expiry,
  revocation, wrong account and wrong workspace.
- Tests add the synthetic interview/review/scorecard scenario, declined stage change, wrong-account refusal, pipeline
  snapshot bounds, interview overlap, signal emitters, host gate and uncertain/duplicate outcome checks.
- Refresh skills, architecture, security, troubleshooting, generated docs and the CI caller host version for 2.6.6.

## 0.0.10 (2026-12-21)

Wave 4 (`#74`): the `ashby.scorecard` action, five typed writes and two snapshot sources.

- **Typed writes:** five preview-then-commit actions beside the scorecard: `ashby.note` (`plan_note` to `commit_note`,
  `add_note_to_candidate`), `ashby.stage-change` (`plan_stage_change` to `commit_stage_change`,
  `change_application_stage`), `ashby.candidate-create` (`plan_candidate_create` to `commit_candidate_create`,
  `create_candidate`), `ashby.candidate-consider` (`plan_candidate_consider` to `commit_candidate_consider`,
  `consider_candidate_for_job`) and `ashby.revoke` (`plan_revoke` to `revoke`, a local write that narrows access to an
  ask of its own). Each commit takes only its `planId`, runs the one declared Ashby tool, and emits `changed`.
- **`ashby.scorecard` action:** the existing `plan_scorecard` and `submit_scorecard` pair is now declared as the
  `ashby.scorecard` action, so the empty `actions` array is gone; every action input and output property carries a title.
- **Two snapshots:** `ashby.tasks` reads `get_pending_tasks` as the `list` output, grouped by category as Ashby records
  it, and `ashby.pipeline` reads `get_job_pipeline` as the `table` output, grouped by the interview plan the jobs share.
  `ashby.pipeline` takes a `jobIds` param of one to ten, and finds up to ten active jobs itself with `filter_records`
  when it is given none, which is the read Ashby's own schema requires. Both refuse an answer over the source's
  `maxBytes` as `TOO_LARGE`.
- **`probe` names a source:** it accepts `source: "tasks"` or `source: "pipeline"` beside `ashby`, so each snapshot's
  probe names its own source.
- **Fixtures and grants:** `fixtures/conformance.json` records the two snapshots, six action previews and commits, the
  host key and the five grant cases; `test/unit/grants.test.ts` proves each case, and `test/unit/actions.test.ts` proves
  every typed write, including its `changes` lines and its cross-account refusal.

## 0.0.9 (2026-12-20)

- Export `presentation.v1.json` and the SVG and PNG icons for neutral and branded hosts.
- Pin `plugin-contract` `v0.10.0`, commit `2b82d278d07186852382fba26b51f974f3529466`.
- Check the connection metadata and exported artwork in the packed plugin.

## 0.0.8 (2026-12-19)

- **OpenCode 2.6.4 and contract pin (`v0.9.0`):** upgrades `@opencode/plugin` and `@opencode/sdk` to `2.6.4`, sets `host.opencode` to `>=2.5.1 <2.7.0` (`tested: ["2.6.4", "2.5.1"]`), and pins `@we-the-rebel-alliance/plugin-contract` (`plugin-contract` v0.9.0) at commit `d4a0d0db5b48e06d883555ab9fb39ba94e6c692a` over `git+https://`.

## 0.0.7 (2026-12-14)

First published release carrying preview-then-commit interview scorecard submission (`#59`, `#63`, superseding un-released spent tag `v0.0.6`).

- Multi-account reconciliation & `plugin-contract` `v0.8.0` (`97fdf34a7deb0aebacf364b94174312a9ed41eff`): adds `accounts_list` (`accounts: "none"`) returning every configured alias with non-secret connection details and `active` state without mutating active credentials, wires per-alias `revoke` cleanup and disconnect event watching to clear only the disconnected alias's cached person lookup, and enforces `output.account === call.account` on `submit_scorecard`.
- Adds `feedback_form`, `plan_scorecard`, and `submit_scorecard` using a per-alias Ashby workspace API key (`accounts.<alias>.credential`, `apiKey`, or `apiKeyEnv`) and acting person attribution (`call.principal.onBehalfOf`, `accounts.<alias>.userEmail`, or MCP OAuth sign-in email) sent in both `userId` and `X-On-Behalf-Of`.
- Emits `changed` on `ashby.interviews` after `submit_scorecard`, adds `egress` (`api.ashbyhq.com`, `mcp.ashbyhq.com`), surfaces non-secret workspace key `shortfalls` in `status`, and updates the install pins in `README.md` and `docs/` to `v0.0.7`.

## 0.0.6 (2026-12-14)

Adds preview-then-commit interview scorecard submission (`feedback_form`, `plan_scorecard`, `submit_scorecard`) attributed to the signed-in person via Ashby's public API (`#59`, `#63`).

- Adds `feedback_form`, `plan_scorecard`, and `submit_scorecard` using a per-alias Ashby workspace API key (`accounts.<alias>.credential`, `apiKey`, or `apiKeyEnv`) and acting person attribution (`call.principal.onBehalfOf`, `accounts.<alias>.userEmail`, or MCP OAuth sign-in email) sent in both `userId` and `X-On-Behalf-Of`.
- Emits `changed` on `ashby.interviews` after `submit_scorecard`, adds `egress` (`api.ashbyhq.com`, `mcp.ashbyhq.com`), surfaces non-secret workspace key `shortfalls` in `status`, and updates the install pins in `README.md` and `docs/` to `v0.0.6`.

## 0.0.5 (2026-12-14)

The move to OpenCode 2.5.1 and plugin-contract v0.6.0, and the repository standards the whole organisation now shares.

- The tested OpenCode release moves to 2.5.1: `@opencode/plugin`, `@opencode/sdk` and `@opencode/client` are `2.5.1`,
  and the manifest's tested list is `["2.5.1"]`. The supported range becomes `>=2.4.5 <2.6.0`, so `assertHost` still
  refuses 2.6.0 and later, and the host tests, the pack test and the docs name the release they ran on.
- The contract pin moves to `plugin-contract` v0.6.0, commit `b3af392c48abf670a85706b13230af0db119d63e`, over
  `git+https://`. `package.json`, the lockfile, `NOTICE`, the conformance fixture, the generated docs and `dist/` are
  rebuilt from it, and the lockfile resolves nothing over `git+ssh://`.
- Telemetry: `register(...)` takes `{ telemetry: { version } }`, and the account recorder receives the answering
  call's `{ traceparent, tracestate }`, so an account event joins the trace of the call that produced it.
- Decision 0058, the shared repository standards: the MIT copyright is `Copyright (c) 2026 we-the-rebel-alliance`, and
  `AGENTS.md` carries the organisation baseline inside its 120-line budget and names no 2.4.x release.
- `ci.yml` calls `reusable-plugin-ci.yml@master` with `opencode-version: "2.5.1"` and adds `repo-check` over
  `reusable-repository-check.yml@master` to the required `ci` job; `release.yml` pins
  `reusable-plugin-release.yml@df619fa03ec7fcd69cf0c415170edc204c6418b9`.
- The install pins in the README and the docs move to `v0.0.5`.

## 0.0.4 (2026-12-08)

The OpenCode 2.4.5 baseline: the host API, the contract and the reusable workflows move up together, and no method,
schema or behaviour changes.

- Contract: pinned to `plugin-contract` v0.4.3, commit `a1c2ddc6f4337d061285081cb70a884ce8891f90`, over
  `git+https://`. This release is built and tested against OpenCode 2.4.5 and adds `AutomationApi.run` and the
  `share_preview` read class; the manifest stays as it was.
- Host: tested on OpenCode 2.4.5, inside the unchanged `>=2.4.1 <2.5.0` range. The dev dependencies
  `@opencode/plugin`, `@opencode/sdk` and `@opencode/client` pin 2.4.5, and the host tests boot that release.
- CI: the reusable `ci` and `release` workflows of `we-the-rebel-alliance/.github` are pinned at commit
  `9845d9676dc7424f09171cec82ebefa97e77b88a`, which installs 2.4.5 in the smoke test and hands the runner's CA
  bundle to Node, so a job that fetches over TLS no longer fails with a chain error.

## 0.0.3 (2026-12-07)

The first release above the `v0.0.0` wave, cut from the merged wave work.

- The package resets to `0.0.3`, so the release tag sits above the `v0.0.2` line while the wave work, which landed
  on `0.0.0`, publishes for the first time.
- Contract: pinned to `plugin-contract` v0.4.1, commit `ae5b758c92cc6652d8738ce130b766026cfbbabd`, over
  `git+https://`. This is the wave release that attaches the Standard Schema validator to an RPC method's output
  schema, so `events_list` answers its page over RPC on OpenCode 2.4.1, and that writes `none` instead of a dash in
  generated tables.
- One manifest: 25 methods. Three are the plugin's own (`status`, `events_list`, `probe`) and 22 are pass-through
  `mcp:<tool>` rows (14 read, 5 write, 3 send). One events source, `ashby.interviews`, no actions and no bus event.
- Accounts through the contract's `accounts` module: one Ashby MCP server per alias (`ashby`, `ashby-work`, and so
  on), each with its own OAuth, permission rules and cursor; `account` on `events_list` and `probe`.
- `status` from the host's MCP server state through `statusAnswer`; `probe` reads OpenCode's sign-in and calls Ashby
  for nothing.
- The two skills, `ashby` and `ashby-write`, are read from `skills/<id>/SKILL.md` at setup and registered through
  `ctx.skill.transform`. A malformed file fails setup with `SCHEMA_VIOLATION`. The YAML parser is bundled into
  `dist/`, so the package still has no runtime dependency.
- The release workflow calls the organisation's reusable plugin release. `SHA256SUMS` names each file by its bare
  name, and the release verifies the sums before it publishes. Nothing is published to npm.
- The docs site sets code in OpenMono 1.001 and text in Inter 4.1, both self-hosted in `docs/fonts/` with their
  licences and SHA-256 pins. The theme's font loader is off, so no page asks a font host.
- Each release's `SHA256SUMS` names its files by bare name, so `sha256sum -c SHA256SUMS` passes in a download folder.
- The lockfile resolves `cross-spawn` 7.1.2, past GHSA-ghv9-86vm-4v8m, through the manifest's `overrides`; the OpenCode
  2.4.x packages pin 7.0.6 exactly and no release in that line carries the fix.

## 0.0.0 (2026-12-06)

The clean first release on `plugin-contract` v0.4.1.

- One manifest: 25 methods. Three are the plugin's own (`status`, `events_list`, `probe`) and 22 are pass-through
  `mcp:<tool>` rows (14 read, 5 write, 3 send). One events source, `ashby.interviews`, no actions and no bus event.
  Contract decision D12 holds actions for a plugin whose writes are all pass-through tools of a vendor's MCP server.
- Accounts through the contract's `accounts` module: one Ashby MCP server per alias (`ashby`, `ashby-work`, and so
  on), each with its own OAuth, permission rules and cursor; `account` on `events_list` and `probe`.
- `events_list` and `probe` as agent tools, Code Mode entries and methods of the one RPC id `ashby`.
- The interviews source: metadata-only meeting events, a 30-minute settle window, 7-day windows with a 13-window cap, a
  7-day lookback with a 40-entry seen list, a total-order `(start, id)` cursor, cancelled interviews never listed, and a
  page read whole or `UNAVAILABLE`.
- `status` from the host's MCP server state through `statusAnswer`; `probe` reads OpenCode's sign-in and calls Ashby for
  nothing.
- The two skills, `ashby` and `ashby-write`, are read from `skills/<id>/SKILL.md` at setup and registered through
  `ctx.skill.transform`. A malformed file fails setup with `SCHEMA_VIOLATION`. The YAML parser is bundled into `dist/`,
  so the package still has no runtime dependency.
- The release workflow calls the organisation's reusable plugin release. `SHA256SUMS` names each file by its bare name,
  and the release verifies the sums before it publishes. Nothing is published to npm.
- The docs site sets code in OpenMono 1.001 and text in Inter 4.1, both self-hosted in `docs/fonts/` with their
  licences and SHA-256 pins. The theme's font loader is off, so no page asks a font host.
- Contract: pinned to `plugin-contract` v0.4.1, commit `ae5b758c92cc6652d8738ce130b766026cfbbabd`, over
  `git+https://`. This is the wave release with the action metadata, event schemas and package rules, which also
  attaches the Standard Schema validator to an RPC method's output schema, so `events_list` answers its page over RPC
  on OpenCode 2.4.1. The manifest stays as it was: the plugin declares no action, so it needs no new action field.
- Generated docs, two skills, `AGENTS.md`, and the conformance, unit, host and pack tests.
- The release `NOTICE` carries the licence text of every package bundled into `dist/`: plugin-contract, yaml and zod.
