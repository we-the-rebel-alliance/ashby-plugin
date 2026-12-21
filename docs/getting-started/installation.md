# Installation

## Before you start

- OpenCode `>=2.5.1 <2.7.0`. The plugin is tested on 2.6.4; another release is refused with `HOST_UNTESTED`.
- Node.js 24, which OpenCode runs on.
- An Ashby Org Admin who can turn on Ashby's MCP Server (Admin → `Organization Setup` → Opt-In Features) and give each
  user Elevated Access.

## Install

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.10
```

Or add the package to `opencode.json(c)`:

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.10" }]
}
```

Install from a release tag. There is no `master` install: the tag carries the committed `dist/index.js` and the
`v0.0.0-beta` contract.

## Sign in

One account is the MCP server `ashby`:

```sh
opencode mcp auth ashby
```

`/connect` lists the same server. The plugin never asks for a password or an API key; OpenCode holds the OAuth
credential and Ashby's server holds the session.

## Check it

`status` reports the plugin and every alias as `ready`, `needs_sign_in` or `error`. It takes no account.

`probe` names the signed-in credential of one alias and takes an optional `account`:

```json
{ "account": "default" }
```

With one account, `probe` may leave out `account`. See [Accounts](../accounts.md) for more than one.

## Next

- [Quick start](quickstart.md) reads the first interview.
- [Configuration](../configuration.md) sets access and accounts.
- [Errors](../reference/errors.md) explains a refusal.
