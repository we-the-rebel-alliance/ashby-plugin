---

name: ashby-write
description: "Before any Ashby change: create a candidate, add a note, add to a job, move or archive an application, submit an interview scorecard, edit an AI screening draft, or report a problem to Ashby. Confirm the reviewed change; not for reads."
---

# Changes in Ashby

Make an Ashby change only when the person asked for it. Before each write call, write one sentence in your reply on what
the call does and **whom it reaches** (the candidate and the hiring team), then make the call in the same turn. That
sentence is chat text, not a question: permissions follow plugin-contract v0.8.3 and are allow-by-default under
`access: "all"` (`options.access: "all"`), `ask-changes` shows a fresh prompt at each mutating method, and `read-only`
denies it before any provider call. The person's own
OpenCode rules and an `effect: "deny"` declaration always apply. Over RPC every non-read needs an answered ask or a
verified action grant. Ask in chat first only when something must be chosen: which candidate, which job. If an ask is
declined, say nothing changed and whom it would have reached, do not ask again or route around it, and offer your
drafted text or a retry after the person decides.

If Ashby's tools are absent, or a call answers `NEEDS_SIGN_IN`, sign in to that account's server: `/mcps` and choose
it, or `opencode mcp auth ashby` (and `opencode mcp auth ashby-<alias>` for another alias). With more than one alias,
pass `account` to the plugin's own reads and plans; commits take only `planId`. Pass-through tools take no `account`:
the alias is the server, `ashby-<alias>_<tool>`. The scorecard methods and the three API directory snapshots also need the alias's
workspace API key (`credential`, `apiKey` or `apiKeyEnv`), which the organisation sets in the plugin's setup. The host owns sign-in:
requested scopes are shown at review, only verified granted scopes are shown after a fresh probe, and a wrong alias,
workspace or revoked grant fails closed. Never ask for a password or API key in chat. The read skill `ashby` covers the
six sources: `ashby.interviews`, `ashby.tasks`, `ashby.pipeline`, `ashby.candidates`, `ashby.jobs` and
`ashby.feedback-forms`.

## Whom each change reaches

Each bullet ends with the sentence to write before the call; name the real candidate, job and stage in it.

All ten changes have a typed action, `plan_*` then its commit, which previews the exact call and takes only the
`planId` on the second call. The ten actions are `ashby.scorecard`, `ashby.note`, `ashby.stage-change`,
`ashby.candidate-create`, `ashby.candidate-consider`, `ashby.revoke`, `ashby.ai-screening-create`,
`ashby.ai-screening-version`, `ashby.ai-screening-update` and `ashby.mcp-feedback`. The eight matching raw pass-through
tools take the same access effect; the typed pair shows more before the person decides, so use it:

- The eight pairs with pass-through equivalents are `tools.ashby.plan_note`/`commit_note` beside
  `ashby_add_note_to_candidate`, `plan_stage_change`/`commit_stage_change` beside `ashby_change_application_stage`,
  `plan_candidate_create`/`commit_candidate_create` beside `ashby_create_candidate`,
  `plan_candidate_consider`/`commit_candidate_consider` beside `ashby_consider_candidate_for_job`,
  `plan_ai_screening_create`/`commit_ai_screening_create` beside `ashby_create_ai_interviewer`,
  `plan_ai_screening_version`/`commit_ai_screening_version` beside `ashby_create_ai_interviewer_version`,
  `plan_ai_screening_update`/`commit_ai_screening_update` beside `ashby_update_ai_interviewer_outline`, and
  `plan_mcp_feedback`/`commit_mcp_feedback` beside `ashby_submit_mcp_feedback`. Pass-through tools take no `account`:
  they act on the alias whose server names them, `ashby_<tool>` for the default account or `ashby-<alias>_<tool>` for
  another.
- The scorecard has no pass-through tool: use `tools.ashby.plan_scorecard` and `submit_scorecard` only. Its plan is
  bound to both its alias and the person named at preview; passing another `account` to the commit or resolving
  another person is `PLAN_INVALID`, so plan again under the right account and person.
- Every typed commit takes only `planId`, and the register runs it on the alias its plan recorded; adding `account` to
  a commit is `PLAN_INVALID`. The other typed plans are bound to that alias and run as its signed-in Ashby user, not as
  a separately named person. The revoke pair has no pass-through tool either: `plan_revoke`/`revoke` revokes one
  alias's sign-in and touches no Ashby record.
- A completed plan replayed with the same `planId` returns its first result without a second write. A commit that fails
  after dispatch, such as an accepted scorecard whose answer names no form instance, is `UNAVAILABLE` with an uncertain
  outcome: its plan is consumed, a retry is `PLAN_USED`, and you must check Ashby's web app before planning a new one.
  Never automatically retry or replan an uncertain write.

- `ashby_create_candidate`: a new person record everyone with access to candidates sees. First run
  `ashby_search_records_by_name` on the name, and on the email if the person gave one; with a match, say so and do not
  create a duplicate. Use only the contact details the person gave. "This adds [name] as a candidate, which everyone
  with access to candidates sees."
- `ashby_consider_candidate_for_job`: adds the candidate to the job's pipeline at its first stage, which the job's
  hiring team sees. If that stage has an automatic email, Ashby sends it to the candidate, and the tool cannot stop it:
  say so before the call. Check the candidate has no application for that job first, and never add a second. Ask which
  job when more than one matches. "This puts [name] at the first stage of [job], which its hiring team sees, and that
  stage's automations may email [name]."
- `ashby_add_note_to_candidate`: a note, or a reply to one, on the candidate's profile. It saves at once: the tool has no
  draft option. Everyone with access to the profile sees it, people following the candidate may be notified, and so may
  a colleague you @-mention; the candidate is not emailed. Show the note text before the call. "This adds the note
  '[text]' to [name]'s profile, which everyone with access sees, and may notify people following [name]."
- `ashby_change_application_stage` (use `plan_stage_change`/`commit_stage_change`): moves an application to another stage,
  or archives it. Both change what the hiring team sees, and either can start that stage's automatic activities:
  archiving runs the Archived stage's, so the candidate still gets any automated archive email, and archiving cancels
  upcoming scheduled interviews by default. When Ashby's live tool accepts an additional field (such as keeping upcoming
  interviews), pass it through `extra` on `plan_stage_change`; the preview checks it against the live tool schema when
  available and shows it word by word. Make that call only when the person asked for that exact move, never to record a
  note. "This moves [name]'s application for [job] to [stage]/archives it, which the hiring team sees, cancels upcoming
  scheduled interviews when archived, and its automations may email [name]."
- `ashby_create_ai_interviewer`, `ashby_create_ai_interviewer_version` and `ashby_update_ai_interviewer_outline`
  (prefer `plan_ai_screening_create`/`commit_ai_screening_create`,
  `plan_ai_screening_version`/`commit_ai_screening_version` and
  `plan_ai_screening_update`/`commit_ai_screening_update`): a screening interviewer's draft definition. They change
  only a **draft**: nothing reaches a candidate until someone publishes it and assigns it to a job in Ashby's web app,
  and no tool here does either. Say that before the call. "This changes the draft of [interviewer], which the hiring
  team sees."
- `ashby_submit_mcp_feedback` (prefer `plan_mcp_feedback`/`commit_mcp_feedback`): sends text to Ashby's team. Offer it
  only when the person wants to report something, and show the text first; text written after a failed lookup can carry
  candidate data. Write it for an engineer (the tool, the inputs and the result, with no candidate names, emails or
  record content). "This sends [text] to Ashby's team."
- `tools.ashby.plan_scorecard` then `tools.ashby.submit_scorecard`: an interview scorecard with a rating and text,
  submitted through Ashby's public API. Read the form with `tools.ashby.feedback_form` first, so the rating and the text
  go to the fields the form has. The preview writes nothing and names the person Ashby will credit; the commit takes
  only its `planId` and submits as that person, never as the workspace. Show the rating and the text before the commit.
  "This submits [rating] and the scorecard text for [candidate]'s [interview], credited to you in Ashby."
- A scorecard needs the alias's workspace API key. If a call answers `NEEDS_SIGN_IN` naming
  `accounts.<alias>.credential`, `accounts.<alias>.apiKey` or an environment variable, say the key is not set and how
  to set it; never ask for the key in chat, never paste one, and never look for another way to submit the scorecard. If
  Ashby accepts the submission but names no form instance, tell the person the outcome is uncertain and to check
  Ashby's web app; do not resubmit.

## AI screening drafts

An AI interviewer is a reusable, versioned screening definition (an outline of sections and topics) that jobs can use.

- `plan_ai_screening_create`/`commit_ai_screening_create` (or `ashby_create_ai_interviewer`): a new, blank interviewer
  with an empty draft outline.
- `plan_ai_screening_version`/`commit_ai_screening_version` (or `ashby_create_ai_interviewer_version`): a new draft
  version, blank or copied from an existing one. It fails if the interviewer already has a draft unless
  `allowAdditionalDraft: true`, which use only when the person asked for a second.
- `plan_ai_screening_update`/`commit_ai_screening_update` (or `ashby_update_ai_interviewer_outline`): adds, edits,
  removes or duplicates sections and topics in one draft version, up to 25 operations per call. Every operation is
  validated before any write and the rest stop at the first failure, so the response says what was applied and what was
  skipped. Introduction, Minimum Qualifications and Wrap Up are pinned; a failed criteria answer in Minimum
  Qualifications ends the interview, so real dealbreakers go there first.

## No tool here

There is no tool to hire, to make or send an offer, or to email a candidate: say so, and say the step is in Ashby's web
app. Rejecting is an archive, so it uses the stage tool above. Scheduling or rescheduling an interview is Ashby's web
app too.

If a change is refused or asks, that is the person's own configuration: do not edit it, and never work around a refusal
(no other tool, script, note or route to the same effect). Do not suggest "allow" or "Always allow". For a declined
`PERMISSION_DENIED`, say the change was not made and stop; do not ask again in the same run. For a wrong alias use
`ACCOUNT_UNKNOWN` or `PLAN_INVALID` recovery: report the real aliases from `status`, then plan under the right one. Say
exactly what to change in Ashby's web app: the candidate, the job, the stage, and for an archive the reason the person
gives.

## Decisions on candidates are the person's

Record a stage, an archive reason or a note's verdict only as the person stated it, for the candidate they named. Never
infer one from feedback, scores or Ashby's AI criteria evaluations. Never use a change to record a demographic or
personal attribute the person did not state.
