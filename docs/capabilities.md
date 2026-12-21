# Capabilities

The plugin declares 41 methods: nineteen of its own and 22 pass-through Ashby MCP tools. Its own are `status` and
`accounts_list`, which read the host; `events_list` and `probe`, which read the alias's Ashby MCP server; `feedback_form`,
which reads one feedback form through Ashby's public API; two snapshots, `tasks_list` and `pipeline_read`; and six
preview-then-commit pairs, `plan_scorecard`/`submit_scorecard`, `plan_note`/`commit_note`,
`plan_stage_change`/`commit_stage_change`, `plan_candidate_create`/`commit_candidate_create`,
`plan_candidate_consider`/`commit_candidate_consider` and `plan_revoke`/`revoke`.

Three sources (`ashby.interviews`, an events feed; `ashby.tasks`, a list snapshot; `ashby.pipeline`, a table snapshot),
one bus event (`changed`, emitted after each commit that writes to Ashby), and six actions, one for each pair. The 22
pass-through rows stay exactly as they were: the vendor's server owns each tool, run under the person's permission, and
the register refuses a handler for an `mcp:` method.

<!-- generated:capabilities -->
### Methods

| Method | Class | Accounts | Operations |
|---|---|---|---|
| `status` | read | none | none |
| `accounts_list` | read | none | none |
| `events_list` | read | optional | `list_interviews` |
| `probe` | read | optional | none |
| `feedback_form` | read | optional | `feedbackFormDefinition.info` |
| `plan_scorecard` | read | optional | `feedbackFormDefinition.info`, `user.search` |
| `submit_scorecard` | write | none | `applicationFeedback.submit` |
| `tasks_list` | read | optional | `get_pending_tasks` |
| `pipeline_read` | read | optional | `get_job_pipeline`, `filter_records` |
| `plan_note` | read | optional | `add_note_to_candidate` |
| `commit_note` | write | none | `add_note_to_candidate` |
| `plan_stage_change` | read | optional | `change_application_stage` |
| `commit_stage_change` | send | none | `change_application_stage` |
| `plan_candidate_create` | read | optional | `create_candidate` |
| `commit_candidate_create` | write | none | `create_candidate` |
| `plan_candidate_consider` | read | optional | `consider_candidate_for_job` |
| `commit_candidate_consider` | send | none | `consider_candidate_for_job` |
| `plan_revoke` | read | optional | none |
| `revoke` | write | none | none |
| `mcp:add_note_to_candidate` | write | none | `add_note_to_candidate` |
| `mcp:change_application_stage` | send | none | `change_application_stage` |
| `mcp:consider_candidate_for_job` | send | none | `consider_candidate_for_job` |
| `mcp:create_ai_interviewer` | write | none | `create_ai_interviewer` |
| `mcp:create_ai_interviewer_version` | write | none | `create_ai_interviewer_version` |
| `mcp:create_candidate` | write | none | `create_candidate` |
| `mcp:describe_object_fields` | read | none | `describe_object_fields` |
| `mcp:filter_records` | read | none | `filter_records` |
| `mcp:get_ai_interviewer_details` | read | none | `get_ai_interviewer_details` |
| `mcp:get_ai_screening_interview_analytics` | read | none | `get_ai_screening_interview_analytics` |
| `mcp:get_ai_screening_interview_results` | read | none | `get_ai_screening_interview_results` |
| `mcp:get_candidate` | read | none | `get_candidate` |
| `mcp:get_interview_details` | read | none | `get_interview_details` |
| `mcp:get_interview_plan` | read | none | `get_interview_plan` |
| `mcp:get_job_pipeline` | read | none | `get_job_pipeline` |
| `mcp:get_pending_tasks` | read | none | `get_pending_tasks` |
| `mcp:get_record_details` | read | none | `get_record_details` |
| `mcp:get_submitted_feedback` | read | none | `get_submitted_feedback` |
| `mcp:list_interviews` | read | none | `list_interviews` |
| `mcp:search_records_by_name` | read | none | `search_records_by_name` |
| `mcp:submit_mcp_feedback` | send | none | `submit_mcp_feedback` |
| `mcp:update_ai_interviewer_outline` | write | none | `update_ai_interviewer_outline` |

### Sources

| Source | Kind | Reads or output | Method | Cost |
|---|---|---|---|---|
| `ashby.interviews` | events | `meeting` | `events_list` | free |
| `ashby.tasks` | snapshot | `list` | `tasks_list` | free |
| `ashby.pipeline` | snapshot | `table` | `pipeline_read` | free |

### Actions

| Action | Effect | Preview | Commit |
|---|---|---|---|
| `ashby.scorecard` | notify | `plan_scorecard` | `submit_scorecard` |
| `ashby.note` | local | `plan_note` | `commit_note` |
| `ashby.stage-change` | notify | `plan_stage_change` | `commit_stage_change` |
| `ashby.candidate-create` | local | `plan_candidate_create` | `commit_candidate_create` |
| `ashby.candidate-consider` | notify | `plan_candidate_consider` | `commit_candidate_consider` |
| `ashby.revoke` | local | `plan_revoke` | `revoke` |

### Bus events

`rpc.ashby.changed`
<!-- /generated:capabilities -->

## The interviews source

`ashby.interviews` reads `list_interviews` for one alias and answers meetings. It is for automations and collectors,
not for answering questions: `events_list` returns a page with a cursor, and every event is untrusted data.

- **Metadata only.** An event carries the interview's own id, its start, its title and job, the candidate and the
  interviewers by Ashby's ids and names, and a link into Ashby without its query or fragment. It never carries an email
  address, a phone number, feedback, a scorecard, a note or a transcript; `text` is always empty. A title or job that
  contains an email address or a phone number is masked, and the event's hash is recomputed over what it shows.
- **A week at a time.** `list_interviews` has no paging, so the source reads a fixed window per call (both bounds
  inclusive, as UTC times): at most 13 windows and 26 calls per page. A window Ashby marks cut short is read again in
  halves, down to one hour; that narrow window that is still cut short is `UNAVAILABLE`, never a shorter week.
- **Settled.** An interview is listed once it started at least 30 minutes ago, so one moved or cancelled at the last
  minute is not; a cancelled interview is never listed.
- **Late arrivals.** With a cursor, the 7 days behind its position are read again, newest part first, for an interview
  that became visible late. The cursor carries a digest of up to 40 interviews already listed inside that lookback, so
  nothing is listed twice. An interview that becomes visible later than the lookback is not listed.
- **A total order.** The cursor's position is `(start, interview id)`, compared by start and then by Ashby's id, and a
  read resumes strictly after that pair. Two interviews that start at the same instant are therefore neither skipped nor
  repeated; a page that read a whole window carries the window's end, and an interview at that instant still follows
  the empty id.
- **Read whole or not at all.** An answer with one entry the plugin cannot read is `UNAVAILABLE`, and the page lists
  nothing: a shorter or empty week is never invented.
- **Free.** The source declares `cost: { class: "free" }` and is private: everything it reads is personal.

## The scorecard

`feedback_form`, `plan_scorecard` and `submit_scorecard` reach Ashby's public API at `api.ashbyhq.com` with the alias's
workspace API key, because Ashby's MCP server has no tool for a feedback form or a scorecard.

- **`feedback_form`** reads `feedbackFormDefinition.info` and answers the form's title and every field's path, type,
  title, whether it is required, and a select field's options. It also names the two fields a scorecard writes: the first
  `Score` for the rating, and the first `RichText` for the text.
- **`plan_scorecard`** is a `read` that writes nothing. It reads the form, resolves the Ashby user OpenCode's sign-in
  belongs to with `user.search`, and answers the application, the form, the interview event when one is named, the
  rating, the text and the person it will be credited to. It answers the `planId` that `submit_scorecard` commits.
- **`submit_scorecard`** is a `write` that commits the plan. It takes only the `planId`, resolves the person again, and
  calls `applicationFeedback.submit` with the person's id in `userId` and `X-On-Behalf-Of`, so Ashby credits that person
  and never the workspace. A plan made by one person cannot be committed as another: the commit refuses with
  `PLAN_INVALID` when the person it resolves is not the one the plan named. It emits `changed` for `ashby.interviews`.

With `interviewEventId` and the person's id, Ashby updates that interviewer's scorecard if one exists and creates one
otherwise. Every answer is untrusted data: a form's title is shown, never followed.

## The two snapshots

`ashby.tasks` and `ashby.pipeline` are snapshots: the latest state, read on demand, in an envelope of `{ account, data,
asOf, trust }`. An answer over the source's `maxBytes` is `TOO_LARGE`, never a quietly shortened table.

- **`ashby.tasks`** reads `get_pending_tasks` and answers the contract's `list` output. Each item carries Ashby's task
  id, its text, whether it is done, its due date when Ashby gives one, and a short note. It holds at most fifty items and
  is never editable. The reader accepts the grouped-by-category form Ashby records, and a flat list: a task stays the
  same item either way, and a task Ashby gives no id for gets a stable derived one. An id is at most 128 characters.
- **`ashby.pipeline`** reads `get_job_pipeline` and answers the contract's `table` output, one row per stage of one job:
  the job, the stage and the candidate count. Its columns are `job`, `stage` and `candidates`. Ashby requires the jobs,
  so the source takes a `jobIds` param of one to ten, and when it is omitted it finds up to ten active jobs itself with
  `filter_records` first. It reads the grouped-by-interview-plan form Ashby records, and a flat row list.
- **Read whole or nothing.** An answer with nothing the reader recognises is `UNAVAILABLE`, never an empty list: missing
  data is unknown, never zero. A due date is an ISO date-time with a zone, whose offset carries a colon, or a real
  calendar date: `2026-02-30` is refused, not carried into March.

## The typed writes

Each of the six actions is a preview and its commit. The preview validates the input, writes nothing and calls neither
Ashby nor its MCP server; it answers the values the commit would send, the account, who it reaches and what changes, and
the `planId` the commit takes. Every `changes` line is at most 500 characters, and one cut short ends in `...`. An
optional value given as whitespace alone is refused rather than dropped, and an email is measured after trimming, so a
commit never sends a value its own output schema would refuse.

| Action | What the commit calls | Effect |
| --- | --- | --- |
| `ashby.scorecard` | `applicationFeedback.submit` through Ashby's public API | notify |
| `ashby.note` | `add_note_to_candidate` | local |
| `ashby.stage-change` | `change_application_stage` | notify |
| `ashby.candidate-create` | `create_candidate` | local |
| `ashby.candidate-consider` | `consider_candidate_for_job` | notify |
| `ashby.revoke` | the host's connection status, for one alias | local |

A commit reads the stored plan, refuses a plan whose account or values are not the ones this plugin produced, runs its
one tool, and emits `changed` for the source its action applies to. Every commit takes only `planId`, so the commit's
account is the plan's own, resolved by the register: a plan made for one alias cannot be committed under another.
`ashby.revoke` is the one local action: it clears the alias's cached person and marks that alias's connection as needing
a sign-in again, and it reaches no Ashby record.

## Pass-through tools

Each of Ashby's 22 tools is one `mcp:<tool>` row with its class, so an app knows how risky a call is before it runs,
and one rule per alias. The vendor's server owns the tool and its input; the plugin does not proxy or register it, and
the register refuses a handler for an `mcp:` method. The account is the server name (`ashby`, `ashby-work`, …), which is
why the rows are `accounts: "none"`: the tool takes no `account` argument, and the alias is chosen by the server the
agent calls.

| Class     | Tools                                                                                                                                                                                                                                                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| read (14) | `describe_object_fields`, `filter_records`, `get_ai_interviewer_details`, `get_ai_screening_interview_analytics`, `get_ai_screening_interview_results`, `get_candidate`, `get_interview_details`, `get_interview_plan`, `get_job_pipeline`, `get_pending_tasks`, `get_record_details`, `get_submitted_feedback`, `list_interviews`, `search_records_by_name` |
| write (5) | `add_note_to_candidate`, `create_ai_interviewer`, `create_ai_interviewer_version`, `create_candidate`, `update_ai_interviewer_outline`                                                                                                                                                                                                                       |
| send (3)  | `change_application_stage`, `consider_candidate_for_job`, `submit_mcp_feedback`                                                                                                                                                                                                                                                                              |

`consider_candidate_for_job` and `change_application_stage` are `send` because either can email the candidate through
the stage's own automations; `submit_mcp_feedback` reaches Ashby's team. `add_note_to_candidate` is `write`: it can
notify followers, but it does not email the candidate. `update_ai_interviewer_outline` edits a draft only, so it is
`write` even though Ashby marks the call destructive. No row needs an `effect` override: under `ask-changes` a non-read
asks, and under `read-only` it is denied.
