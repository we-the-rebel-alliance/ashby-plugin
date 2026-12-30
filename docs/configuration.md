# Configuration

Every option is optional. `v0.0.13` is a release for OpenCode 2.6.7; pin `#v0.0.13`, never `master`.

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.13" }]
}
```

To set options, use the object form:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.13",
      "options": { "access": "ask-changes", "accounts": { "work": {}, "personal": {} } }
    }
  ]
}
```

## Options

<!-- generated:configuration -->
| Option | Type | Default | Description |
|---|---|---|---|
| `access` | `all` \| `ask-changes` \| `read-only` | `"all"` | Reads always run. This decides the rest: under all, every method not denied runs by default; ask-changes asks at each mutating method; read-only turns them off; explicit OpenCode permission rules and effect deny always apply. |
| `accounts` | object | none | One profile per account alias. Each alias is its own Ashby MCP server, such as ashby-work, and may also name the workspace API key that submits a scorecard as you. |
| `allowUntestedHost` | boolean | `false` | Reserved for host upgrades. The plugin supports OpenCode 2.6.7; another release starts and reports untested status, and only a missing required API refuses. |
| `oauth` | object | none |  |
<!-- /generated:configuration -->

### `access`

Permissions are allow-by-default under `options.access: "all"`: every method the manifest does not deny runs without a
forced prompt. `ask-changes` asks at each mutating method, and `read-only` denies every mutating method; reads always run. A
manifest `effect: "deny"` and the person's own OpenCode permission rules (ask or deny) always apply. A pass-through MCP
tool is one rule per alias, so `work` and `personal` are decided separately. The plugin never widens a person's rule.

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

The key needs `candidatesRead`, `candidatesWrite`, `jobsRead`, `feedbackFormDefinitionsRead` and `organizationRead`,
and the **Allow acting on behalf of a user** setting in Ashby's admin. The three scorecard methods and the three API
directory snapshots (`candidates_read`, `jobs_read`, `feedback_forms_list`) use it; every MCP method uses the alias's
sign-in alone. `X-On-Behalf-Of` and `userId` name the person, so a submission credits the person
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

One account, asking at each change:

```json
{
  "plugins": [{ "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.13", "options": { "access": "ask-changes" } }]
}
```

Two accounts, reads only:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.13",
      "options": { "access": "read-only", "accounts": { "work": {}, "personal": {} } }
    }
  ]
}
```
