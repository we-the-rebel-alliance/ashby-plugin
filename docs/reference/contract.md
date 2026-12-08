# Contract

Ashby for OpenCode is a connector plugin: it declares Ashby's MCP server to OpenCode and passes Ashby's own tools
through. It is not a service, and it stores neither credentials nor Ashby's data.

- **For:** Ashby's official MCP server in OpenCode, for recruiters and hiring teams: one Ashby account per alias, interviews as meeting events, and Ashby's own 22 MCP tools for candidates, pipelines and feedback.
- **Not for:** sign-in, credentials, the MCP transport, permission prompts or an agent runtime, which OpenCode holds; or Ashby's own tool inputs, results and account data, which Ashby's MCP server holds.
- **Publishes:** each GitHub Release at tag `v<version>`: the npm tarball `@we-the-rebel-alliance/ashby-plugin` at that version, with its capabilities manifest at version 1; `conformance.json`; and `SHA256SUMS` over both. Nothing is published to npm.
- **Consumes:** `@we-the-rebel-alliance/plugin-contract` v0.4.3, locked at commit `a1c2ddc6f4337d061285081cb70a884ce8891f90`, and bundled into `dist/`; OpenCode's plugin API 2.4.5; and Ashby's MCP server for `list_interviews` and its 22 tools.
- **Run by:** today a person's own OpenCode installs it from the release tag. The managed service's host holds its curated pin until it moves to this repository's v0.0.0 line (app#9088); `deploy` does not run it.

## Where the line holds

- **The contract, not its tools.** The plugin's own methods are `status`, `events_list` and `probe`. The 22
  `mcp:<tool>` rows declare a class and access rule only; Ashby's server owns the tool inputs, results and account
  data. Contract decision D12 holds actions for a plugin whose writes are all pass-through tools.
- **OpenCode owns the connection.** The plugin registers one Ashby MCP server per alias and calls `list_interviews`
  through OpenCode's own executor, so OpenCode sends the alias's credential and applies its permission rule. The plugin
  holds no credential and stores no data.
- **One endpoint.** The Ashby endpoint is named once, in `src/provider/index.ts`; the rest of the plugin reaches it
  through that provider.
- **No runtime dependencies.** The bundle carries the contract and its parser; only `@opencode/*` stays external.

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
