# Configuration

Every option is optional. `v0.0.0-beta.5` is a beta release for OpenCode 2.6.7; pin `#v0.0.0-beta.5`, never `master`.

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.0-beta.5" }]
}
```

To set options, use the object form:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.0-beta.5",
      "options": { "access": "ask-changes", "accounts": { "work": {}, "personal": {} } }
    }
  ]
}
```

## Options

<!-- generated:configuration -->
| Option | Type | Default | Description |
|---|---|---|---|
| `access` | `all` \| `ask-changes` \| `read-only` | `"all"` | Reads always run. This decides the rest: ask-changes asks before each change and read-only turns them off; changes that narrow themselves to ask still ask under all. |
| `accounts` | object | none | One profile per account alias. Each alias is its own Ashby MCP server, such as ashby-work, and may also name the workspace API key that submits a scorecard as you. |
| `allowUntestedHost` | boolean | `false` | Reserved for host upgrades. The plugin supports OpenCode 2.6.7; another release starts and reports untested status, and only a missing required API refuses. |
| `oauth` | object | none |  |
<!-- /generated:configuration -->

### `access`

The ceiling for the default rules the plugin generates into every agent. Reads always run. Every own commit (including
the local revoke) and every pass-through MCP mutation declares an explicit ask, so it asks before running under both
`all` and `ask-changes`; `read-only` turns changes off. A pass-through MCP tool is one rule per alias, so `work` and
`personal` are decided separately. A person's own narrower rule still wins; the plugin never widens it.

### `accounts`

A map of alias to profile. Each alias adds one Ashby MCP server (`ashby` for `default`, `ashby-<alias>` for another)
with its own OAuth. With no `accounts` option there is one account, `default`, and the server is `ashby`. A profile may
be empty, and every alias that never submits a scorecard can stay empty.

A profile may name the organisation's Ashby workspace API key and the person a scorecard is submitted as:

| Field | Type | Meaning |
|---|---|---|
| `credential` | credential descriptor | `{ kind: "env", name }` or `{ kind: "pasted", value }`. When present it takes precedence over `apiKey` and `apiKeyEnv`; an invalid descriptor refuses rather than falls back. |
| `apiKey` | string | A workspace API key a host supplies. Leave it out and set `credential` or `apiKeyEnv` instead, so the value stays out of the file. |
| `apiKeyEnv` | environment variable name | The variable that holds this alias's workspace API key, such as `ASHBY_WORK_API_KEY`. Its value is read from the environment at call time and never written to config, a log or a status line. |
| `userEmail` | email | The Ashby user this alias acts as, when it differs from the email OpenCode's sign-in for the alias's server reports. Used after a host-asserted principal email and before the sign-in email. |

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

The beta supports OpenCode `2.6.7`. Any other release starts and reports untested status; setup refuses only when a
required API is missing, leaving nothing half-wired. This option is reserved; leave it `false`.

## Examples

One account, asking before every change:

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.0-beta.5", "options": { "access": "ask-changes" } }]
}
```

Two accounts, reads only:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.0-beta.5",
      "options": { "access": "read-only", "accounts": { "work": {}, "personal": {} } }
    }
  ]
}
```
