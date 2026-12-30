/**
 * Routes for the raw Ashby write tools that duplicate declared actions.
 *
 * Each raw tool name maps to its declared action id. The shared allowance resolves that id to the action's preview and
 * commit through the manifest, so a direct raw write names the matching plan and commit.
 */
import type { McpActionRouteInput } from "@we-the-rebel-alliance/plugin-contract/register"

/** Every raw Ashby write a declared action also makes, mapped to that action's id. */
export const RAW_WRITE_ROUTES: Readonly<Record<string, McpActionRouteInput>> = {
  add_note_to_candidate: "ashby.note",
  change_application_stage: "ashby.stage-change",
  create_candidate: "ashby.candidate-create",
  consider_candidate_for_job: "ashby.candidate-consider",
  create_ai_interviewer: "ashby.ai-screening-create",
  create_ai_interviewer_version: "ashby.ai-screening-version",
  update_ai_interviewer_outline: "ashby.ai-screening-update",
  submit_mcp_feedback: "ashby.mcp-feedback",
}

/** The raw tools the declared actions duplicate. */
export const GUARDED_RAW_WRITES: readonly string[] = Object.keys(RAW_WRITE_ROUTES)
