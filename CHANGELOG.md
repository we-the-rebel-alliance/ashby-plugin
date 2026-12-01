# Changelog

## 0.0.2 (2026-12-01)

- An account that signs in, signs out or newly needs a sign-in writes one event into the local log, through
  plugin-contract v0.1.1.
- Each release's `SHA256SUMS` names its files by bare name, so `sha256sum -c SHA256SUMS` passes in a download folder.
- The lockfile resolves `cross-spawn` 7.1.2, past GHSA-ghv9-86vm-4v8m, through the manifest's `overrides`; the OpenCode
  2.4.x packages pin 7.0.6 exactly and no release in that line carries the fix.

## 0.0.1 (2026-12-01)

- The README reads to the repository style, with the standard sections and a 30-second start.
- The README states the repository's contract: what the plugin is for and is not for, what each release publishes and
  consumes, and who runs it today.

## 0.0.0 (2026-11-25)

- One manifest: 25 methods — 3 own (`status`, `events_list`, `probe`) and 22 pass-through `mcp:<tool>` rows (14 read,
  5 write, 3 send) — one events source `ashby.interviews`, no actions and no bus event.
- Accounts through the contract's `accounts` module: one Ashby MCP server per alias (`ashby`, `ashby-work`, …), each
  with its own OAuth, permission rules and cursor; `account` on `events_list` and `probe`; `ACCOUNT_REQUIRED` and
  `ACCOUNT_UNKNOWN`.
- `events_list` and `probe` as agent tools, Code Mode entries and methods of the one RPC id `ashby`.
- The interviews source: metadata-only meeting events, a 30-minute settle window, 7-day windows with a 13-window cap, a
  7-day lookback with a 40-entry seen list, a total-order `(start, id)` cursor, cancelled interviews never listed, and a
  page read whole or `UNAVAILABLE`.
- `status` from the host's MCP server state through `statusAnswer`; `probe` reads OpenCode's sign-in and calls Ashby for
  nothing.
- The two skills, `ashby` and `ashby-write`, are read from `skills/<id>/SKILL.md` at setup and registered through
  `ctx.skill.transform`, so OpenCode loads them. Their frontmatter is parsed as YAML with `yaml`, so `description: >`,
  `|`, `>-` and `|-` register the folded or literal text instead of the marker; a malformed file fails setup with
  `SCHEMA_VIOLATION`. The parser is bundled into `dist/`, so the package still has no runtime dependency.
- Generated docs, two skills, `AGENTS.md`, and the conformance, unit, host and pack tests.
- The release `NOTICE` carries the licence text of every package bundled into `dist/`: plugin-contract, yaml and zod.
