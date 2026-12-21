# Configuration

Every option is optional. Install from a release tag (`#v0.0.10` is the current release on plugin-contract v0); there is no
`master` install.

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.10" }]
}
```

To set options, use the object form:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.10",
      "options": { "access": "ask-changes", "accounts": { "work": {}, "personal": {} } }
    }
  ]
}
```

## Options

<!-- generated:configuration -->
| Option | Type | Default | Description |
|---|---|---|---|
| `access` | `all` \| `ask-changes` \| `read-only` | `"all"` | Reads always run. This decides the rest: all runs every change, ask-changes asks before each one, read-only turns them off. |
| `accounts` | object | none | One profile per account alias. Each alias is its own Ashby MCP server, such as ashby-work, and may also name the workspace API key that submits a scorecard as you. |
| `allowUntestedHost` | boolean | `false` | Start outside the tested OpenCode range. |
<!-- /generated:configuration -->

### `access`

The ceiling for the default rules the plugin generates into every agent. `all` runs every read and every change;
`ask-changes` runs reads and asks before each change; `read-only` runs reads and turns changes off. A pass-through
MCP tool is one rule per alias, so `work` and `personal` are decided separately. A person's own narrower rule still
wins; the plugin never widens it.

### `accounts`

A map of alias to profile. Each alias adds one Ashby MCP server (`ashby` for `default`, `ashby-<alias>` for another)
with its own OAuth. With no `accounts` option there is one account, `default`, and the server is `ashby`. A profile may
be empty, and every alias that never submits a scorecard can stay empty.

A profile may name the organisation's Ashby workspace API key and the person a scorecard is submitted as:

| Field | Type | Meaning |
|---|---|---|
| `apiKey` | string | A workspace API key a host supplies. Leave it out and set `apiKeyEnv` instead, so the value stays out of the file. |
| `apiKeyEnv` | environment variable name | The variable that holds this alias's workspace API key, such as `ASHBY_WORK_API_KEY`. The name is read, never the value. |
| `userEmail` | email | The Ashby user this alias acts as, when it differs from the email OpenCode's sign-in for the alias's server reports. |

The key needs `candidatesWrite`, `feedbackFormDefinitionsRead` and `organizationRead`, and the **Allow acting on behalf
of a user** setting in Ashby's admin. `X-On-Behalf-Of` and `userId` name the person, so a submission credits the person
and never the workspace. The plugin never writes the key to config, a log, a status line, an answer, an error or
a fixture, and `status` reports only whether it is set.

```json
{
  "options": {
    "accounts": {
      "work": { "apiKeyEnv": "ASHBY_WORK_API_KEY", "userEmail": "ana@example.com" },
      "personal": { "apiKey": "<value the host supplies>" }
    }
  }
}
```

### `allowUntestedHost`

The plugin supports OpenCode `>=2.5.1 <2.7.0` and is tested on 2.6.4. Outside that range setup refuses with
`HOST_UNTESTED` and a next step, leaving nothing half-wired. Setting this to `true` starts the plugin anyway; use it for
one migration, then remove it.

## Examples

One account, asking before every change:

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.10", "options": { "access": "ask-changes" } }]
}
```

Two accounts, reads only:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.10",
      "options": { "access": "read-only", "accounts": { "work": {}, "personal": {} } }
    }
  ]
}
```
