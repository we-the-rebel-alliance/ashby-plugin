/**
 * The plugin's one handler table: one entry per own method, and none for a pass-through MCP tool.
 *
 * `register` validates this table against the manifest's `methods`, so a declared method without a handler, or a handler
 * the manifest does not declare, is refused at setup. The vendor's 22 MCP tools are declared as `mcp:<tool>` rows for
 * their class and access rule; their server owns them, so they have no handler here and are never proxied.
 */

import { EVENTS_LIST_INPUT_SCHEMA, PAGE_SCHEMA } from "@we-the-rebel-alliance/plugin-contract/events"
import { findSource, type Manifest, maxBytesOf } from "@we-the-rebel-alliance/plugin-contract/manifest"
import type { HandlerTable } from "@we-the-rebel-alliance/plugin-contract/register"
import type { AccountListEntry, HostContext } from "../accounts.ts"
import type { Provider } from "../provider/index.ts"
import type { Workspace } from "../workspace.ts"
import { createAccountsListHandler } from "./accounts.ts"
import {
  createCommitCandidateConsiderHandler,
  createCommitCandidateCreateHandler,
  createCommitNoteHandler,
  createCommitStageChangeHandler,
  createPlanCandidateConsiderHandler,
  createPlanCandidateCreateHandler,
  createPlanNoteHandler,
  createPlanRevokeHandler,
  createPlanStageChangeHandler,
  createRevokeHandler,
} from "./actions.ts"
import { listEvents, SOURCE_ID } from "./events.ts"
import { createFeedbackFormHandler, type ScorecardParts } from "./feedback-form.ts"
import { createProbeHandler } from "./probe.ts"
import { createPlanScorecardHandler, createSubmitScorecardHandler } from "./scorecard.ts"
import { createPipelineHandler, createTasksHandler } from "./snapshot.ts"
import { createStatusHandler } from "./status.ts"

/** The source's bound when the manifest somehow omits it: the contract's default `maxBytes` for one answer. */
const FALLBACK_MAX_BYTES = 65_536

const EVENTS_DESCRIPTION =
  "List the interviews Ashby returns for one account since a cursor, oldest first, as meeting events. " +
  "Metadata only: the start, the title and job, the candidate and the interviewers by Ashby id and name, and a link into Ashby; never contact details, feedback, scorecards, notes or transcripts. " +
  "An interview is listed once it started 30 minutes ago, and a cancelled one is never listed. Pass the previous result's cursor with its account to list what came after; without one it starts at since, or 24 hours ago. It only reads."

/** What the handler table was built with: the declaration, its options, and the live host. */
interface HandlerParts {
  readonly manifest: Manifest
  readonly options: Readonly<Record<string, unknown>>
  readonly provider: Provider
  readonly context: HostContext
  readonly version: string
  readonly hostVersion: string
  readonly accountProblems: readonly string[]
  /** The aliases' workspace keys and people, built once at setup. */
  readonly workspace: Workspace
  /** Optional non-secret connection details reader for `accounts_list`. */
  readonly accountDetails?: ((alias: string) => Promise<AccountListEntry>) | undefined
  /** Optional hook that marks one alias's connection as needing a sign-in again. */
  readonly revokeAccount?: ((alias: string, signal: AbortSignal) => Promise<void>) | undefined
  /** The clock the page's windows and `asOf` read; `Date.now` in the plugin, a fixed time in a test. */
  readonly now?: (() => number) | undefined
}

/** One handler per own method, and nothing for a pass-through MCP tool. */
export function createHandlers(parts: HandlerParts): HandlerTable {
  const events = findSource(parts.manifest, SOURCE_ID)
  const maxBytes = events === undefined ? FALLBACK_MAX_BYTES : maxBytesOf(events)
  const tasks = findSource(parts.manifest, "ashby.tasks")
  const pipeline = findSource(parts.manifest, "ashby.pipeline")
  const now = parts.now ?? Date.now
  const scorecard: ScorecardParts = { api: parts.workspace.api, workspace: parts.workspace }
  const tasksSnapshot = { provider: parts.provider, now, maxBytes: tasks === undefined ? FALLBACK_MAX_BYTES : maxBytesOf(tasks) }
  const pipelineSnapshot = { provider: parts.provider, now, maxBytes: pipeline === undefined ? FALLBACK_MAX_BYTES : maxBytesOf(pipeline) }
  const actions = { provider: parts.provider, workspace: parts.workspace, revokeAccount: parts.revokeAccount }
  return {
    status: createStatusHandler({
      manifest: parts.manifest,
      options: parts.options,
      version: parts.version,
      hostVersion: parts.hostVersion,
      accountProblems: parts.accountProblems,
      context: parts.context,
      workspace: parts.workspace,
    }),
    accounts_list: createAccountsListHandler({
      manifest: parts.manifest,
      options: parts.options,
      context: parts.context,
      accountDetails: parts.accountDetails,
    }),
    events_list: {
      description: EVENTS_DESCRIPTION,
      input: EVENTS_LIST_INPUT_SCHEMA,
      output: PAGE_SCHEMA,
      run: (input, call) => listEvents({ provider: parts.provider, maxBytes, now }, call, input),
    },
    probe: createProbeHandler(parts.provider, parts.manifest),
    feedback_form: createFeedbackFormHandler(scorecard),
    plan_scorecard: createPlanScorecardHandler(scorecard),
    submit_scorecard: createSubmitScorecardHandler(scorecard),
    tasks_list: createTasksHandler(tasksSnapshot),
    pipeline_read: createPipelineHandler(pipelineSnapshot),
    plan_note: createPlanNoteHandler(),
    commit_note: createCommitNoteHandler(actions),
    plan_stage_change: createPlanStageChangeHandler(),
    commit_stage_change: createCommitStageChangeHandler(actions),
    plan_candidate_create: createPlanCandidateCreateHandler(),
    commit_candidate_create: createCommitCandidateCreateHandler(actions),
    plan_candidate_consider: createPlanCandidateConsiderHandler(),
    commit_candidate_consider: createCommitCandidateConsiderHandler(actions),
    plan_revoke: createPlanRevokeHandler(),
    revoke: createRevokeHandler(actions),
  }
}
