# Installation

## Before you start

- OpenCode `2.6.7` exactly. Another release starts and reports untested status; setup refuses only when a required API is missing.
- Node.js 24, which OpenCode runs on.
- An Ashby Org Admin who can turn on Ashby's MCP Server (Admin → `Organization Setup` → Opt-In Features) and give each
  user Elevated Access.

## Install

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.0-beta.1
```

Or add the package to `opencode.json(c)`:

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.0-beta.1" }]
}
```

`v0.0.0-beta.1` is a beta release for OpenCode 2.6.7. There is no `master`
install: the tag carries the committed `dist/index.js` and `@we-the-rebel-alliance/plugin-contract` v0.0.0-beta.2, at commit `e6eb2d0715665d27fbe5f921171c5de224d2c3bd`.

## Sign in

One account is the MCP server `ashby`:

```sh
opencode mcp auth ashby
```

`/connect` lists the same server. The plugin never asks for a password or an API key; OpenCode holds the OAuth
credential and Ashby's server holds the session. An Org Admin must first enable Ashby's MCP Server and give each user
Elevated Access; the presentation sidecar records that administrator prerequisite. The host shows the scopes Ashby's
server requests and, after a fresh probe, the scopes it actually granted. The plugin declares no OAuth scope dictionary
of its own, so unfamiliar scope text stays visible verbatim.

## Check it

`status` reports the plugin and every alias as `ready`, `needs_sign_in` or `error`. It takes no account.

`probe` names the signed-in credential of one alias and takes an optional `account`: the alias is part of the probe's
source and owner binding, and a credential change invalidates the old cursor or scorecard attribution.

```json
{ "account": "default" }
```

With one account, `probe` may leave out `account`. See [Accounts](../accounts.md) for more than one.

## Next

- [Quick start](quickstart.md) reads the first interview.
- [Configuration](../configuration.md) sets access and accounts.
- [Errors](../reference/errors.md) explains a refusal.
