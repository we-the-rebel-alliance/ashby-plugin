# Submitting a scorecard

Reading a form and submitting a scorecard use Ashby's public API, which needs a workspace API key per alias. The key
needs `candidatesRead`, `candidatesWrite`, `jobsRead`, `feedbackFormDefinitionsRead` and `organizationRead`, and the
**Allow acting on behalf of a user** setting. Supply it one of two ways, never in the repository:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.13",
      "options": {
        "accounts": {
          "work": { "apiKeyEnv": "ASHBY_WORK_API_KEY", "userEmail": "ana@example.com" }
        }
      }
    }
  ]
}
```

`apiKeyEnv` names an environment variable and never holds the value; `apiKey` pastes a value a host supplies; the
contract `credential` descriptor (`env` or `pasted`) takes precedence over both. The plugin reads the person from the
host-asserted principal email when present, else `userEmail` when set, else OpenCode's sign-in email for the alias's
server, resolves their Ashby user id with `user.search`, and refuses the scorecard rather than credit the workspace.
Read the form with `feedback_form`, preview with `plan_scorecard`, and commit with `submit_scorecard`.

The scorecard is the `ashby.scorecard` action, one of the ten preview-then-commit actions listed in
[Capabilities](../capabilities.md). Its commit follows the plugin's allow-by-default access policy under
`options.access: "all"`, where it runs by default under the person's OpenCode rules; under `ask-changes` a declined ask
writes nothing, and `read-only` denies it. Over RPC a non-read method needs an answered ask or a verified action grant.
A commit whose response is uncertain is never retried automatically.
