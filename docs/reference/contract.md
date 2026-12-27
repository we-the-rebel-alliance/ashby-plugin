# Contract

Ashby for OpenCode is a connector plugin: it declares Ashby's MCP server to OpenCode and passes Ashby's own tools
through, and it reaches Ashby's public API for one thing the MCP server does not offer, an interview scorecard.

- **For:** Ashby in OpenCode, for recruiters and hiring teams: one Ashby account per alias, interviews as meeting events, Ashby's own 22 MCP tools for candidates, pipelines and feedback, and an interview scorecard submitted as the signed-in person through Ashby's public API.
- **Not for:** sign-in, credentials, the MCP transport, permission prompts or an agent runtime, which OpenCode holds; or Ashby's own tool inputs, results, form shapes and account data, which Ashby holds.
- **Publishes:** a GitHub Release for each `v<version>` tag: the npm tarball `@we-the-rebel-alliance/ashby-plugin` at the release version, with its capabilities manifest at version 2; `conformance.json`; and `SHA256SUMS` over both. Nothing is published to npm.
- **Consumes:** `@we-the-rebel-alliance/plugin-contract` v0.0.0-beta.4, locked at commit `df67af905f984eb7d88ec2eae63bedfa25e61bc2`, and bundled into `dist/`; OpenCode's plugin API 2.6.7; Ashby's MCP server for `list_interviews`, the task and pipeline reads, the typed writes and its 22 tools; and Ashby's public API at `api.ashbyhq.com` for a feedback form, a user lookup and a scorecard submission.
- **Run by:** today a person's own OpenCode installs it from the release tag. This version installs no host read-grant route; a host-authorised read needs the host's current read-policy authority resolver, not only the installed manifest.

## Where the line holds

- **The contract, not its tools.** The plugin's own methods are `status`, `accounts_list`, `accounts_add`, `accounts_remove`, `events_list`, `probe`,
  `feedback_form`, `plan_scorecard`, `submit_scorecard`, `tasks_list`, `pipeline_read`, and the typed note, stage-change,
  candidate-create, candidate-consider and revoke pairs. The 22 `mcp:<tool>` rows declare a class and access rule only;
  Ashby's server owns the tool inputs, results and account data. The scorecard pair is the plugin's own plan and commit,
  because the vendor's server has no tool for it. All three sources are personal. Interviews and tasks are whole-source
  consent only; `ashby.pipeline` publishes the exact static `job_ids` read scope and binds its optional `jobIds` param
  to the host-verified `jobIds` capability, so a host must check that exact request, account, scope,
  principal, tenant and destination and refuse without proof. Omitting `jobIds` under whole-source consent discovers
  active jobs; under a restricted scope it inherits the granted `job_ids` set and never widens to all jobs. No source
  declares an unverified identity service, and signals are advertised only where a real `changed` emitter exists.
- **OpenCode owns the connection.** The plugin registers one Ashby MCP server per alias and calls Ashby's MCP tools
  through OpenCode's own executor, so OpenCode sends the alias's credential and applies its permission rule. The plugin
  stores no Ashby record.
- **One endpoint per transport.** The MCP endpoint is named once, in `src/provider/index.ts`, and the public API's
  endpoint once, in `src/provider/api.ts`; the rest of the plugin reaches each through its provider.
- **One credential, held narrowly.** The only credential the plugin holds is the alias's Ashby workspace API key, used by
  the three scorecard methods alone. It is read from the contract credential descriptor, the hosted `apiKey` or a named
  environment variable, and never written down, logged or shown by the plugin.
- **No runtime dependencies.** The bundle carries the contract and its parser; only `@opencode/*` stays external.

## The scorecard

Ashby's MCP server has no tool to read a feedback form or submit a scorecard, so the plugin reaches Ashby's public API
for both. The API accepts only HTTP Basic auth with a workspace API key, so the plugin holds one per alias, and it names
the person on every write with `X-On-Behalf-Of` and `userId`. That means a scorecard is submitted as the signed-in
person and never as the workspace. `src/credential.ts` and `src/workspace.ts` read the alias's workspace credential
(`credential` / `apiKey` / `apiKeyEnv`) and acting person (`call.principal.onBehalfOf`, `userEmail`, or OpenCode's sign-in email). The rest of the plugin does not depend on how those two values arrive.

## Reaching people

A beta release follows the shared beta tag/version grammar (`v0.0.N-beta` with package version
`0.0.N-beta`, then `v0.0.N-beta.1` with `0.0.N-beta.1` and so on). `v0.0.0-beta.5`
is a beta release for OpenCode 2.6.7. The
release workflow calls the organisation's reusable plugin release, which checks the tag against `package.json`, packs
the committed `dist/`, writes `conformance.json` and `SHA256SUMS` with bare file names, verifies the sums and creates
the GitHub Release. A consumer installs the tag:

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.0-beta.5
```

A person's own OpenCode installs it from the release tag.
