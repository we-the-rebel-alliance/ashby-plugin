# Quick start

This path starts from nothing and ends with the agent reading one interview and one candidate. It assumes the Org
Admin step in [Installation](installation.md) is done.

## 1. Install and sign in

```sh
opencode plugin add github:we-the-rebel-alliance/ashby-plugin#v0.0.12
opencode mcp auth ashby
```

## 2. See who is signed in

Ask the agent:

```text
Who is signed in to Ashby?
```

`status` answers with every alias and its state, and `probe` names the credential behind the alias. Neither call
reads an Ashby record.

## 3. Read an interview

Ask the agent:

```text
List my Ashby interviews from the last week.
```

The agent calls `events_list` with `{ "account": "default" }`. An interview appears once it started at least 30 minutes
ago; a cancelled interview never appears as a live event, and a previously listed interview that comes back cancelled
during lookback is reported once in `removals[]` with `reason: "deleted"`. Every event is metadata only: the interview's id, start, title and job, the
candidate and interviewers by Ashby's ids and names, and a link into Ashby. `text` is always empty.

The answer has a cursor. Keep it to read on from the same place:

```json
{ "account": "default", "cursor": "<the cursor from the page>" }
```

## 4. Read a candidate

Ask the agent:

```text
Read the Ashby candidate behind the interview that just started.
```

The agent uses `ashby_get_candidate` or `ashby_get_interview_details` from Ashby's own MCP tools. Each tool keeps the
class the plugin declares: a read runs; `all` allows every method the manifest does not deny by default, `ask-changes`
asks before each mutating method, and `read-only` turns changes off. The person's own OpenCode rules and
`effect: "deny"` always apply.

## 5. Add a second account

Add an alias, then sign in to its own server:

```json
{
  "plugins": [
    {
      "package": "github:we-the-rebel-alliance/ashby-plugin#v0.0.12",
      "options": { "accounts": { "work": {}, "personal": {} } }
    }
  ]
}
```

```sh
opencode mcp auth ashby-work
opencode mcp auth ashby-personal
```

Signing in to `ashby-work` again with another credential changes its owner binding: old cursors are refused with
`ACCOUNT_MISMATCH` and an old scorecard plan is refused rather than credited to the wrong person.

Every method that takes an account now needs one; leaving it out is `ACCOUNT_REQUIRED`. See
[Accounts](../accounts.md) and [Configuration](../configuration.md).

## Next

- [Automations](../automations.md) reads interviews on a timer.
- [Capabilities](../capabilities.md) lists every method and class.
- [Troubleshooting](../guides/troubleshooting.md) covers a refusal.
