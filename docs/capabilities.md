# Capabilities

The plugin declares 54 methods: 32 of its own and 22 pass-through Ashby MCP tools. Its own are `status`,
`accounts_list`, `accounts_add` and `accounts_remove`, which manage or read host state; `events_list`, which reads the
alias's Ashby MCP server, and `probe`, which reads the host's sign-in record; `feedback_form`, which reads one feedback
form through Ashby's public API; five snapshots, `tasks_list`, `pipeline_read`, `candidates_read`, `jobs_read` and
`feedback_forms_list`; and ten preview-then-commit pairs, `plan_scorecard`/`submit_scorecard`, `plan_note`/`commit_note`,
`plan_stage_change`/`commit_stage_change`, `plan_candidate_create`/`commit_candidate_create`,
`plan_candidate_consider`/`commit_candidate_consider`, `plan_ai_screening_create`/`commit_ai_screening_create`,
`plan_ai_screening_version`/`commit_ai_screening_version`, `plan_ai_screening_update`/`commit_ai_screening_update`,
`plan_mcp_feedback`/`commit_mcp_feedback` and `plan_revoke`/`revoke`.

Six sources (`ashby.interviews`, a personal `meeting` events feed; `ashby.tasks`, a personal `work` list snapshot;
`ashby.pipeline`, a personal `work` table snapshot; and the API directory snapshots `ashby.candidates` and `ashby.jobs`
as `work` tables and `ashby.feedback-forms` as a `work` list), one bus event (`changed`, emitted by the scorecard and
note commits for `ashby.interviews` and by the stage-change, candidate-create and candidate-consider commits for
`ashby.pipeline`; AI screening, feedback and the local revoke emit no nudge), and ten actions, one for each pair. All
six sources are `private: true`: interviews carry candidate names, tasks can name candidates and applications, and the directory and
pipeline snapshots are account-scoped, so any mixed or unknown content stays personal. No source declares an
`identityService` because Ashby provides no verified issuer evidence. The 22 pass-through rows stay exactly as they
were: the vendor's server owns each tool, run under the person's permission, and the register refuses a handler for an
`mcp:` method.

<!-- generated:capabilities -->
### Methods

| Method | Class | Accounts | Operations |
|---|---|---|---|
| `status` | read | none | none |
| `accounts_list` | read | none | none |
| `accounts_add` | admin | none | none |
| `accounts_remove` | admin | none | none |
| `events_list` | read | optional | `list_interviews` |
| `probe` | read | optional | none |
| `feedback_form` | read | optional | `feedbackFormDefinition.info` |
| `plan_scorecard` | read | optional | `feedbackFormDefinition.info`, `user.search` |
| `submit_scorecard` | write | none | `user.search`, `applicationFeedback.submit` |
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
| `candidates_read` | read | optional | `candidate.list` |
| `jobs_read` | read | optional | `job.list` |
| `feedback_forms_list` | read | optional | `feedbackFormDefinition.list` |
| `plan_ai_screening_create` | read | optional | `create_ai_interviewer` |
| `commit_ai_screening_create` | write | none | `create_ai_interviewer` |
| `plan_ai_screening_version` | read | optional | `create_ai_interviewer_version` |
| `commit_ai_screening_version` | write | none | `create_ai_interviewer_version` |
| `plan_ai_screening_update` | read | optional | `update_ai_interviewer_outline` |
| `commit_ai_screening_update` | write | none | `update_ai_interviewer_outline` |
| `plan_mcp_feedback` | read | optional | `submit_mcp_feedback` |
| `commit_mcp_feedback` | send | none | `submit_mcp_feedback` |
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

| Source | Kind | Reads or output | Method | Category | Private | Operations | Cost |
|---|---|---|---|---|---|---|---|
| `ashby.interviews` | events | `meeting` | `events_list` | meeting | true | `list_interviews` | free |
| `ashby.tasks` | snapshot | `list` | `tasks_list` | work | true | `get_pending_tasks` | free |
| `ashby.pipeline` | snapshot | `table` | `pipeline_read` | work | true | `get_job_pipeline`, `filter_records` | free |
| `ashby.candidates` | snapshot | `table` | `candidates_read` | work | true | `candidate.list` | free |
| `ashby.jobs` | snapshot | `table` | `jobs_read` | work | true | `job.list` | free |
| `ashby.feedback-forms` | snapshot | `list` | `feedback_forms_list` | work | true | `feedbackFormDefinition.list` | free |

### Actions

| Action | Effects | Preview | Commit |
|---|---|---|---|
| `ashby.scorecard` | notify | `plan_scorecard` | `submit_scorecard` |
| `ashby.note` | notify | `plan_note` | `commit_note` |
| `ashby.stage-change` | notify | `plan_stage_change` | `commit_stage_change` |
| `ashby.candidate-create` | local | `plan_candidate_create` | `commit_candidate_create` |
| `ashby.candidate-consider` | notify | `plan_candidate_consider` | `commit_candidate_consider` |
| `ashby.revoke` | local | `plan_revoke` | `revoke` |
| `ashby.ai-screening-create` | local | `plan_ai_screening_create` | `commit_ai_screening_create` |
| `ashby.ai-screening-version` | local | `plan_ai_screening_version` | `commit_ai_screening_version` |
| `ashby.ai-screening-update` | irreversible | `plan_ai_screening_update` | `commit_ai_screening_update` |
| `ashby.mcp-feedback` | notify | `plan_mcp_feedback` | `commit_mcp_feedback` |

### Bus events

`rpc.ashby.changed`
<!-- /generated:capabilities -->

## Scope, consent and signals

- **Consent and read scope.** All six sources are personal. `ashby.interviews`, `ashby.tasks`, `ashby.candidates`,
  `ashby.jobs` and `ashby.feedback-forms` declare no `scope` and offer only explicit whole-source consent within their
  declared operations and limits. `ashby.pipeline` publishes
  one scope key, `job_ids`: `kind: "set"`, `independent: true`, `dynamic: false`, cardinality 1..10 and an accurate
  `describe`. Its values are exact Ashby job ids; a restricted read may narrow the granted set to fewer ids and never
  widen it. No `suggest` method is invented and there is no static default: omitting a request selection inherits the
  grant selection. The active-job list is not published as a dynamic scope key because its membership changes and has
  no finite static grant; it stays optional whole-source discovery only.
- **The pipeline param and host authority.** `ashby.pipeline` declares `jobIds` as one to ten exact Ashby job ids
  (`minItems` 1, `maxItems` 10, item length 1..128 and the Ashby id pattern) with
  `binding: { kind: "authority", capability: "ashby.pipeline.jobIds" }`. An empty, blank, malformed or over-ten list is
  `INPUT_INVALID` before any provider call. Under an explicit whole-source grant, omitting `jobIds` is the legitimate
  active-job discovery: it calls `filter_records` and refuses more than ten active jobs. With a restricted `job_ids`
  selection, omitting `jobIds` inherits the granted ids and never calls `filter_records`; an explicit `jobIds` must
  stay within the granted set or the handler refuses with `PERMISSION_DENIED` before any provider call. Naming `jobIds`
  on a host-authorised read also requires the host-verified capability. The plugin neither issues that capability nor
  installs a host grant route: the trusted host must verify the exact resolved `jobIds` value, the selected account,
  the resolved scope selection, the authenticated principal and tenant, and the destination against current
  authority, and must refuse the read when that proof is unavailable. Ordinary tool calls remain under OpenCode's
  method permission and access rules, as elsewhere in this plugin.
- **Personal and mixed content.** Every source is `private: true` and every answer is `trust: "untrusted"`. Events are
  metadata only and mask contact details; snapshots keep only their registry output shapes and refuse an answer over
  `maxBytes` with `TOO_LARGE` rather than shortening it. The candidate, job and feedback form snapshots read Ashby's
  public API with the alias's workspace API key, which the organisation sets in setup.
- **Signals.** `ashby.interviews` and `ashby.pipeline` declare `signals: ["bus"]`, backed by real `changed` emitters:
  `commit_note` and `submit_scorecard` emit for `ashby.interviews`; `commit_stage_change`, `commit_candidate_create`
  and `commit_candidate_consider` emit for `ashby.pipeline`, scoped to the capability and account. Previews, reads and
  declined commits emit nothing. `ashby.tasks`, `ashby.candidates`, `ashby.jobs` and `ashby.feedback-forms` declare no
  signal (pull only). No source advertises `mcp-events` or `webhook`, because Ashby has no such feed and the plugin
  receives no push.
- **Pass-through tools.** The 22 vendor MCP tools are executed by OpenCode's own MCP transport, not by a plugin handler,
  so the plugin cannot observe or emit a nudge for them; no signal claims otherwise. Permissions follow
  plugin-contract v0.8.3 and are allow-by-default under `options.access: "all"`; `ask-changes` asks at each mutating
  pass-through tool and `read-only` denies it per alias; the person's own OpenCode rules and `effect: "deny"` always
  apply. A consumer reconciles by polling.
- **Revocation.** `plan_revoke`/`revoke` marks one alias's connection as needing a sign-in again and clears only that
  alias's cached person; it never touches another alias or an Ashby record. A changed credential also invalidates old
  cursor bindings (`ACCOUNT_MISMATCH`).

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
  minute is not; a cancelled interview is never listed as a live event, and a previously listed interview that comes back
  cancelled during lookback is reported once in `removals[]` with `reason: "deleted"`.
- **Late arrivals.** With a cursor, the 7 days behind its position are read again, newest part first, for an interview
  that became visible late. The cursor carries a digest of up to 40 interviews already listed inside that lookback, so
  nothing is listed twice. An interview that becomes visible later than the lookback is not listed.
- **A total order.** The cursor's position is `(start, interview id)`, compared by start and then by Ashby's id, and a
  read resumes strictly after that pair. Two interviews that start at the same instant are therefore neither skipped nor
  repeated; a page that read a whole window carries the window's end, and an interview at that instant still follows
  the empty id.
- **Read whole or not at all.** An answer with one entry the plugin cannot read is `UNAVAILABLE`, and the page lists
  nothing: a shorter or empty week is never invented.
- **Free and personal.** The source declares `category: "meeting"`, `cost: { class: "free" }` and `private: true`:
  everything it reads is personal. It declares a `bus` signal only for the plugin's own writes; provider-side changes
  are pull only.

## The scorecard

`feedback_form`, `plan_scorecard` and `submit_scorecard` reach Ashby's public API at `api.ashbyhq.com` with the alias's
workspace API key, because Ashby's MCP server has no tool for a feedback form or a scorecard.

- **`feedback_form`** reads `feedbackFormDefinition.info` and answers the form's title and every field's path, type,
  title, whether it is required, and a select field's options. It also names the two fields a scorecard writes: the first
  `Score` for the rating, and the first `RichText` for the text.
- **`plan_scorecard`** is a `read` that writes nothing. It reads the form, resolves the person named by the
  host-asserted principal, `userEmail` or OpenCode's sign-in with `user.search`, and answers the application, the form,
  the interview event when one is named, the rating, the text and the person it will be credited to. It answers the
  `planId` that `submit_scorecard` commits.
- **`submit_scorecard`** is a `write` that commits the plan. It takes only the `planId`, resolves the person again
  through the declared `user.search` operation when no cached person matches, and calls `applicationFeedback.submit`
  with the person's id in `userId` and `X-On-Behalf-Of`, so Ashby credits that person and never the workspace. A plan
  made by one person cannot be committed as another: the commit refuses with `PLAN_INVALID` when the person it resolves
  is not the one the plan named. It emits `changed` for `ashby.interviews`.

With `interviewEventId` and the person's id, Ashby updates that interviewer's scorecard if one exists and creates one
otherwise. Every answer is untrusted data: a form's title is shown, never followed.

## The snapshots

The five snapshots are the latest state, read on demand, in an envelope of `{ account, data, asOf, trust }`: the MCP
snapshots `ashby.tasks` and `ashby.pipeline`, and the public API snapshots `ashby.candidates`, `ashby.jobs` and
`ashby.feedback-forms`. `ashby.interviews` is the one events source above. An answer over the source's `maxBytes` is
`TOO_LARGE`, never a quietly shortened table or list.

- **`ashby.tasks`** reads `get_pending_tasks` and answers the contract's `list` output. Each item carries Ashby's task
  id, its text, whether it is done, its due date when Ashby gives one, and a short note. It holds at most fifty items and
  is never editable. An answer with more than fifty tasks is `TOO_LARGE`. An answer or task group that Ashby marks
  truncated, has more, carries a continuation or a malformed flag or count, or whose `total`, `totalCount`,
  `matchedCount` or `returnedCount` is above its returned tasks or matches none of them, is `UNAVAILABLE`; the snapshot
  has no cursor and never shortens the list. Each grouped category's own flags, cursors and counts are checked against
  its own tasks. The reader accepts the grouped-by-category form Ashby records, and a flat list: a task stays the same
  item either way, and a task Ashby gives no id for gets a stable derived one. An id is at most 128 characters.
- **`ashby.pipeline`** reads `get_job_pipeline` and answers the contract's `table` output, one row per stage of one job:
  the job, the stage and the candidate count. Its columns are `job`, `stage` and `candidates`. Ashby requires the jobs,
  so the source takes a `jobIds` param of one to ten exact ids and publishes the `job_ids` scope described above. An
  explicit `jobIds` list skips discovery; on a host-authorised read it also needs the host-verified `jobIds`
  capability, and when the read carries a restricted `scope.job_ids` every requested id must
  be in that granted set or the read is `PERMISSION_DENIED`. When `jobIds` is omitted under explicit whole-source
  consent, the source finds active jobs with `filter_records` first; under a restricted scope it inherits the granted
  job set and never widens to the active-job list or all jobs. More than ten active jobs is `TOO_LARGE` rather than a
  silent ten-job subset; pass `jobIds` in batches of up to ten to page through them. More than five hundred rows is
  `TOO_LARGE`. An answer with a truncation flag, a continuation, or a malformed flag or count is `UNAVAILABLE`. In
  flat rows `total`, `totalCount`, `matchedCount` and `returnedCount` are compared with returned rows and distinct jobs
  (rows sharing a job count one job); in grouped rows they are compared with returned rows, distinct jobs and groups,
  and each group's own flags, cursors and counts are checked against that group's own returned rows, distinct jobs and
  stage definitions. A count above every relevant amount refuses rather than truncating, an impossible count such as
  zero alongside returned rows is malformed, and complete yields stand. A flat row's own `total` remains its candidate
  count. It reads the grouped-by-interview-plan form Ashby records, and a flat row list.
- **`ashby.candidates`** reads `candidate.list` through Ashby's public API and answers the contract's `table` output:
  each candidate's id, name, primary email, company, position and created time, in pages of one hundred up to five
  hundred rows. The source and its `candidates_read` method declare the operation `candidate.list`. More than five
  hundred rows is `TOO_LARGE`; a malformed continuation, missing cursor or unreadable entry is `UNAVAILABLE`, never a
  partial table.
- **`ashby.jobs`** reads `job.list` through Ashby's public API and answers the contract's `table` output: each job's id,
  title, status, employment type, confidential flag, created and updated times, in pages of one hundred up to five
  hundred rows. The source and its `jobs_read` method declare the operation `job.list`.
- **`ashby.feedback-forms`** reads `feedbackFormDefinition.list` through Ashby's public API and answers the contract's
  `list` output: each feedback form definition's id, title and a short note naming default, archived, shared or
  interview-specific, up to fifty items, never editable. The source and its `feedback_forms_list` method declare the
  operation `feedbackFormDefinition.list`. More than fifty items is `TOO_LARGE`, never a shortened list.
- **Read whole or nothing.** An answer with nothing the reader recognises is `UNAVAILABLE`, never an empty list: missing
  data is unknown, never zero. A malformed job entry in `filter_records` is unreadable, never skipped. A due date is an
  ISO date-time with a zone, whose offset carries a colon, or a real calendar date: `2026-02-30` is refused, not carried
  into March. The API directory snapshots need the alias's workspace API key: a missing key refuses with
  `NEEDS_SIGN_IN` before any request leaves the machine, and a key lacking the required read permissions refuses with a
  next step naming them.

## The typed writes

Each of the ten actions is a preview and its commit. The preview validates the input and writes nothing; only
`plan_scorecard` reads Ashby, through the public API for the form and person, and every other preview calls neither
Ashby nor its MCP server. A preview answers the values the commit would send, the account, who it reaches and what
changes, and the `planId` the commit takes. Every `changes` line is at most 500 characters, and one cut short ends in
`...`. An optional value given as whitespace alone is refused rather than dropped, and an email is measured after
trimming, so a commit never sends a value its own output schema would refuse.

| Action | What the commit calls | Effects | Reversible |
| --- | --- | --- | --- |
| `ashby.scorecard` | `applicationFeedback.submit` through Ashby's public API | notify | no |
| `ashby.note` | `add_note_to_candidate` | notify | no |
| `ashby.stage-change` | `change_application_stage` | notify | no |
| `ashby.candidate-create` | `create_candidate` | local | no |
| `ashby.candidate-consider` | `consider_candidate_for_job` | notify | no |
| `ashby.ai-screening-create` | `create_ai_interviewer` | local | no |
| `ashby.ai-screening-version` | `create_ai_interviewer_version` | local | no |
| `ashby.ai-screening-update` | `update_ai_interviewer_outline` | irreversible | no |
| `ashby.mcp-feedback` | `submit_mcp_feedback` | notify | no |
| `ashby.revoke` | the host's connection status, for one alias | local | no |

A commit reads the stored plan, refuses a plan whose account or values are not the ones this plugin produced, runs its
one declared provider operation, and emits `changed` when its action applies to a source: scorecard and note for
interviews; stage change, candidate create and candidate consider for the pipeline. AI screening, feedback and the local
`revoke` emit nothing. Every commit takes only `planId`, so the commit's account is the plan's own, resolved by the
register: a plan made for one alias cannot be committed under another.
`ashby.note` is `notify`, not `local`: the note reaches everyone with access and may notify followers. The AI
screening create and version actions are `local` because they touch only a draft definition with no notification;
`ashby.ai-screening-update` is `irreversible` because its outline operations can remove sections and topics whose
content the plugin cannot restore. `ashby.mcp-feedback` is `notify` because it sends text to Ashby's team. `ashby.revoke`
is local: it clears the alias's cached person and marks that alias's connection as needing a sign-in again, and it
reaches no Ashby record. No action sets `reversible: true`, because none has a distinct tested undo action. Access is
allow-by-default under `options.access: "all"`; `ask-changes` asks at each mutating method, `read-only` denies them, and
the person's own OpenCode rules and `effect: "deny"` always apply. Under `ask-changes`, a declined ask leaves the provider untouched. A repeated commit of a completed `planId` replays the
stored result without dispatching again. A commit that fails after dispatch (for example an accepted scorecard with no
form instance) is left as an uncertain `UNAVAILABLE`, consumes its plan, and a retry is `PLAN_USED`; there is no
automatic second dispatch.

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
`write` even though Ashby marks the call destructive. Under `all` every non-denied pass-through row is allowed by
default; `ask-changes` asks at each non-read row, and `read-only` denies it; the fourteen read rows stay allowed
under every level. Each non-read row is paired with a typed action and routes to its preview and commit through the
shared raw-write allowance.
