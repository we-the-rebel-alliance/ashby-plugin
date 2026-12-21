# Contract

Ashby for OpenCode is a connector plugin: it declares Ashby's MCP server to OpenCode and passes Ashby's own tools
through, and it reaches Ashby's public API for one thing the MCP server does not offer, an interview scorecard.

- **For:** Ashby in OpenCode, for recruiters and hiring teams: one Ashby account per alias, interviews as meeting events, Ashby's own 22 MCP tools for candidates, pipelines and feedback, and an interview scorecard submitted as the signed-in person through Ashby's public API.
- **Not for:** sign-in, credentials, the MCP transport, permission prompts or an agent runtime, which OpenCode holds; or Ashby's own tool inputs, results, form shapes and account data, which Ashby holds.
- **Publishes:** each GitHub Release at tag `v<version>`: the npm tarball `@we-the-rebel-alliance/ashby-plugin` at that version, with its capabilities manifest at version 1; `conformance.json`; and `SHA256SUMS` over both. Nothing is published to npm.
- **Consumes:** `@we-the-rebel-alliance/plugin-contract` v0.0.0-beta, locked at commit `06404083bb6a9f201e05c95410afefcbee0ca570`, and bundled into `dist/`; OpenCode's plugin API 2.5.1; Ashby's MCP server for `list_interviews` and its 22 tools; and Ashby's public API at `api.ashbyhq.com` for a feedback form, a user lookup and a scorecard submission.
- **Run by:** today a person's own OpenCode installs it from the release tag. The managed service's host holds its curated pin until it moves to this repository's v0.0.0 line (app#9088); `deploy` does not run it.

## Where the line holds

- **The contract, not its tools.** The plugin's own methods are `status`, `accounts_list`, `events_list`, `probe`, `feedback_form`,
  `plan_scorecard` and `submit_scorecard`. The 22 `mcp:<tool>` rows declare a class and access rule only; Ashby's server
  owns the tool inputs, results and account data. The scorecard pair is the plugin's own plan and commit, because the
  vendor's server has no tool for it.
- **OpenCode owns the connection.** The plugin registers one Ashby MCP server per alias and calls `list_interviews`
  through OpenCode's own executor, so OpenCode sends the alias's credential and applies its permission rule. The plugin
  stores no Ashby record.
- **One endpoint per transport.** The MCP endpoint is named once, in `src/provider/index.ts`, and the public API's
  endpoint once, in `src/provider/api.ts`; the rest of the plugin reaches each through its provider.
- **One credential, held narrowly.** The only credential the plugin holds is the alias's Ashby workspace API key, used by
  the three scorecard methods alone. It is read from the hosted setup or a named environment variable, and never
  written down, logged or shown.
- **No runtime dependencies.** The bundle carries the contract and its parser; only `@opencode/*` stays external.

## The scorecard

Ashby's MCP server has no tool to read a feedback form or submit a scorecard, so the plugin reaches Ashby's public API
for both. The API accepts only HTTP Basic auth with a workspace API key, so the plugin holds one per alias, and it names
the person on every write with `X-On-Behalf-Of` and `userId`. That means a scorecard is submitted as the signed-in
person and never as the workspace. `src/credential.ts` and `src/workspace.ts` read the alias's workspace credential
(`credential` / `apiKey` / `apiKeyEnv`) and acting person (`call.principal.onBehalfOf`, `userEmail`, or OpenCode's sign-in email). The rest of the plugin does not depend on how those two values arrive.

## Reaching people

A release is an annotated tag `v<version>` on `master`, cut by the owner with `npx plugin-kit release <version>`. The
release workflow calls the organisation's reusable plugin release, which checks the tag against `package.json`, packs
the committed `dist/`, writes `conformance.json` and `SHA256SUMS` with bare file names, verifies the sums and creates
the GitHub Release. A consumer installs the tag:

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v<version>
```

`deploy` does not install or run this plugin. Today a person's own OpenCode installs it from the release tag. The
managed service's host holds its curated pin until it moves to this repository's v0.0.0 line (app#9088).
