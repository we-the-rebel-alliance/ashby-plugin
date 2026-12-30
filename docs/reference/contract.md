# Contract

Ashby for OpenCode is a connector plugin: it declares Ashby's MCP server to OpenCode and passes Ashby's own tools
through, and it reaches Ashby's public API for the records MCP does not offer: an interview scorecard and its feedback form, and the candidate, job and feedback form directory snapshots.

- **For:** Ashby in OpenCode, for recruiters and hiring teams: one Ashby account per alias, interviews as meeting events, tasks, pipeline and API directory snapshots, Ashby's own 22 MCP tools for candidates, pipelines and feedback, and ten preview-then-commit actions, a scorecard among them, attributed to the signed-in person.
- **Not for:** sign-in, credentials, the MCP transport, permission prompts or an agent runtime, which OpenCode holds; or Ashby's own tool inputs, results, form shapes and account data, which Ashby holds.
- **Publishes:** a GitHub Release for each `v<version>` tag: the npm tarball `@we-the-rebel-alliance/ashby-plugin` at the release version, with its capabilities manifest at version 2; `conformance.json`; and `SHA256SUMS` over both. Nothing is published to npm.
- **Consumes:** `@we-the-rebel-alliance/plugin-contract` v0.8.3, locked at commit `cccf84a31421717b335bde9f7d06bf86e5a863ec`, and bundled into `dist/`; OpenCode's plugin API 2.6.7; Ashby's MCP server for `list_interviews`, the task and pipeline reads, the typed writes and its 22 tools; and Ashby's public API at `api.ashbyhq.com` for a feedback form, a user lookup, a scorecard submission, candidate and job lists and feedback form definitions.
- **Run by:** today a person's own OpenCode installs it from the release tag. This version installs no host read-grant route; a host-authorised read needs the host's current read-policy authority resolver, not only the installed manifest.

## Where the line holds

- **The contract, not its tools.** The plugin's own methods are `status`, `accounts_list`, `accounts_add`, `accounts_remove`, `events_list`, `probe`,
  `feedback_form`, `plan_scorecard`, `submit_scorecard`, `tasks_list`, `pipeline_read`, `candidates_read`, `jobs_read`,
  `feedback_forms_list`, and the ten typed actions `ashby.scorecard`, `ashby.note`, `ashby.stage-change`,
  `ashby.candidate-create`, `ashby.candidate-consider`, `ashby.revoke`, `ashby.ai-screening-create`,
  `ashby.ai-screening-version`, `ashby.ai-screening-update` and `ashby.mcp-feedback`. The 22 `mcp:<tool>` rows declare a class and access rule only;
  Ashby's server owns the tool inputs, results and account data. The scorecard pair is the plugin's own plan and commit,
  because the vendor's server has no tool for it. All six sources (`ashby.interviews`, `ashby.tasks`, `ashby.pipeline`,
  `ashby.candidates`, `ashby.jobs` and `ashby.feedback-forms`) are personal. Every source except `ashby.pipeline` is
  whole-source consent only; `ashby.pipeline` publishes the exact static `job_ids` read scope and binds its optional
  `jobIds` param to the host-verified `jobIds` capability, so a host must check that exact request, account, scope,
  principal, tenant and destination and refuse without proof. Omitting `jobIds` under whole-source consent discovers
  active jobs; under a restricted scope it inherits the granted `job_ids` set and never widens to all jobs. No source
  declares an unverified identity service, and signals are advertised only where a real `changed` emitter exists.
- **OpenCode owns the connection.** The plugin registers one Ashby MCP server per alias and calls Ashby's MCP tools
  through OpenCode's own executor, so OpenCode sends the alias's credential and applies its permission rule. The plugin
  stores no Ashby record.
- **One endpoint per transport.** The MCP endpoint is named once, in `src/provider/index.ts`, and the public API's
  endpoint once, in `src/provider/api.ts`; the rest of the plugin reaches each through its provider.
- **One credential, held narrowly.** The only credential the plugin holds is the alias's Ashby workspace API key, used by
  the scorecard methods and the three API directory snapshots alone. It is read from the contract credential descriptor,
  the hosted `apiKey` or a named environment variable, and never written down, logged or shown by the plugin.
- **No runtime dependencies.** The bundle carries the contract and its parser; only `@opencode/*` stays external.

## The scorecard

Ashby's MCP server has no tool to read a feedback form or submit a scorecard, so the plugin reaches Ashby's public API
for both. The API accepts only HTTP Basic auth with a workspace API key, so the plugin holds one per alias, and it names
the person on every write with `X-On-Behalf-Of` and `userId`. That means a scorecard is submitted as the signed-in
person and never as the workspace. `src/credential.ts` and `src/workspace.ts` read the alias's workspace credential
(`credential` / `apiKey` / `apiKeyEnv`) and acting person (`call.principal.onBehalfOf`, `userEmail`, or OpenCode's sign-in email). The rest of the plugin does not depend on how those two values arrive.

## Reaching people

Releases use the plain deterministic `vX.Y.Z` line. `v0.0.13` is a release for OpenCode 2.6.7. The
release workflow calls the organisation's reusable plugin release, which checks the tag against `package.json`, packs
the committed `dist/`, writes `conformance.json` and `SHA256SUMS` with bare file names, verifies the sums and creates
the GitHub Release. A consumer installs the tag:

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.13
```

A person's own OpenCode installs it from the release tag.
