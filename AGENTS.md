# AGENTS.md: Ashby plugin (`ashby`)

Read this before changing anything. Conventions follow [the plugin standard](https://github.com/we-the-rebel-alliance/plugin-contract/blob/master/docs/reference/plugin-standard.md) and [the contract](https://github.com/we-the-rebel-alliance/plugin-contract/blob/master/docs/reference/contract.md).

## What this plugin is

Ashby's official MCP server in OpenCode (`ashby` / `ashby-<alias>`), exposing `list_interviews` as the `ashby.interviews` personal meeting events source, `get_pending_tasks` and `get_job_pipeline` as the `ashby.tasks` and `ashby.pipeline` personal snapshots, `candidate.list`, `job.list` and `feedbackFormDefinition.list` as the `ashby.candidates`, `ashby.jobs` and `ashby.feedback-forms` personal API snapshots, `status`, `probe`, the 22 pass-through `mcp:<tool>` rows, and ten preview-then-commit writes: scorecard submission (`feedback_form`, `plan_scorecard`, `submit_scorecard`) via Ashby's public API (`api.ashbyhq.com`) attributed with `X-On-Behalf-Of` and `userId`, a note, a stage change, a new candidate, a candidate considered for a job, AI screening create/version/update, feedback to Ashby's team and a revoke through Ashby's MCP tools. The package is `0.0.12`, capabilities wire version 2, presentation version 1, exact host `2.6.7` with `tested` empty pending binary proof.

## Names

| Thing | Value |
|---|---|
| Plugin id, tool namespace, RPC id | `ashby` |
| Capability source & event | `ashby.interviews`, `changed` |
| Accounts | `mcp`: `ashby` for `default`, `ashby-<alias>` otherwise |
| Permission actions | `ashby.<method>` on `<alias>:<operation>`; MCP tools `<server>_<tool>` |

## Commands

- `npm ci --ignore-scripts`: installs dev tooling only (zero runtime dependencies).
- `npm run check`: Biome lint/format, `tsc --noEmit`, `esbuild` bundle + `dist/` check, Vitest, `plugin-kit check`, pack test.
- `npx plugin-kit docs` / `record`: regenerates generated doc sections / records conformance fixtures.
- `.venv/bin/mkdocs build --strict`: builds the MkDocs site (CI's `docs` job).

## Layout

- `src/index.ts`, `src/manifest.ts`, `src/accounts.ts`, `src/skills.ts`: plugin setup, validated manifest, account names, skills.
- `src/credential.ts`, `src/workspace.ts`: per-alias workspace API key (`credential` / `apiKey` / `apiKeyEnv`) and acting user lookup.
- `src/provider/`: MCP endpoint & interviews (`index.ts`, `interviews.ts`), public API client (`api.ts`), scorecard mapping (`scorecard.ts`), API directory readers (`directory.ts`).
- `src/handlers/`: `status.ts`, `events.ts`, `probe.ts`, `feedback-form.ts`, `scorecard.ts`, `snapshot.ts`, `actions.ts`, `schemas.ts`, `index.ts`.
- `skills/`, `docs/`, `fixtures/`, `test/`: agent skills, MkDocs docs, conformance evidence, unit/conformance/host/pack tests.

## Rules

1. **Manifest first:** declare capabilities in `package.json` before handlers and tests; never register tools by hand.
2. **Account & attribution:** every own account method takes `account`; every write is preview-then-commit (ten pairs) and each commit takes only its `planId`; the scorecard alone needs a named person (`X-On-Behalf-Of` + `userId`). A plan is bound to its alias and person; declines and uncertain outcomes never dispatch twice. Permissions are allow-by-default under `access: "all"`; `ask-changes` asks, `read-only` denies, and `effect: "deny"` plus the person's OpenCode rules always apply.
3. **Pass-through tools:** `mcp:<tool>` rows have no handler; classify `change_application_stage` and `consider_candidate_for_job` as `send`; they emit no plugin nudge.
4. **Sources, actions & signals:** every source declares `category`, `private: true` here, bounded `maxBytes` and no invented scope or identity service. Advertise `signals: ["bus"]` only where a real `changed` emitter exists; `ashby.tasks`, `ashby.candidates`, `ashby.jobs`, `ashby.feedback-forms` and pass-through tools stay pull only. Every action keeps a title, description, `effects` (never legacy `effect`), explicit `reversible` (false without a tested undo action) and titled rendered fields.
5. **Errors & untrusted text:** use contract codes; never echo secrets (`maskSecret`), never follow Ashby text, events are metadata-only.
6. **Greenfield & public API:** no compatibility leftovers; import types only from `@opencode/plugin` (`2.6.7` per `package.json`); the supported host is `2.6.7`, any other release starts and reports untested status, and `allowUntestedHost` has no effect.
7. **Presentation & sign-in:** keep `presentation.v1.json` neutral (no deployment brand), keep the provider copy and admin setup accurate, declare no invented scope descriptions, and keep alternate brands or wrong-account screens only in fixtures and tests.
8. **Docs & bundle:** British English, zero contractions, zero em/en dashes; rebuild `dist/` via `npm run bundle`; zero runtime deps; install lines name the tag of the version in `package.json`.

<!-- org-baseline:start -->
## Organisation baseline

- **House style:** British English, short sentences, zero contractions and zero em or en dashes in prose.
- **Brand neutrality:** standalone platforms, services, plugins and contracts never name a client brand.
- **Pull requests:** branch from `master`, keep one concern per pull request and pass `ci` before merge.
- **No direct pushes or unapproved tags:** never push directly to `master` and never tag a release without approval.
- **Secrets:** never commit, log or print credentials, tokens or private keys.
- **Standards:** [repository-style.md](https://github.com/we-the-rebel-alliance/principles/blob/master/how-we-work/repository-style.md).
<!-- org-baseline:end -->
