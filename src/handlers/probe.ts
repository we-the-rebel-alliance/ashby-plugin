/**
 * `probe` (`contract §11`): who is signed in for one account, and nothing Ashby reads.
 *
 * Ashby has no tool that names the signed-in user, so the owner is OpenCode's own sign-in for the alias's MCP server:
 * `ashby:credential:<id>` with the credential's label, and `verified: false`, because Ashby does not confirm it. The
 * probe calls Ashby for nothing, which the manifest says by declaring no operation.
 *
 * One account backs every source, so the probe answers whichever one the caller names, and `ashby` when it names
 * none. A name that is not one of the plugin's sources is `SOURCE_UNKNOWN`: a probe never guesses an account.
 */
import { PROBE_SCHEMA, parseProbeInput, probeResult } from "@we-the-rebel-alliance/plugin-contract/events"
import type { Manifest } from "@we-the-rebel-alliance/plugin-contract/manifest"
import { type MethodHandler, RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import type { Provider } from "../provider/index.ts"
import { SOURCE } from "./events.ts"

/** The handler's own input: the source, which is always `ashby`, and nothing else. The register adds `account`. */
const PROBE_INPUT = {
  type: "object",
  properties: {
    source: { type: "string", description: "The source to name: ashby, candidates, feedback-forms, jobs, pipeline or tasks. Leave it out for ashby." },
  },
  additionalProperties: false,
} as const

/** Every source name the plugin declares, from each source's fixed input, plus the events source's own name. */
function sourceNames(manifest: Manifest): readonly string[] {
  const named = manifest.sources.flatMap((source) => (typeof source.input?.["source"] === "string" ? [source.input["source"] as string] : []))
  return [...new Set([SOURCE, ...named])]
}

export function createProbeHandler(provider: Provider, manifest: Manifest): MethodHandler {
  const names = sourceNames(manifest)
  return {
    description:
      "Report who is signed in to one Ashby account from OpenCode's sign-in for that alias's Ashby MCP server, unconfirmed by Ashby. Inputs: optional account and source (ashby, candidates, feedback-forms, jobs, pipeline or tasks). Reads no Ashby content and calls Ashby for nothing.",
    input: PROBE_INPUT,
    output: PROBE_SCHEMA,
    async run(input, call) {
      const parsed = parseProbeInput(input)
      if (!parsed.ok)
        throw new RegisterError(
          refusal("INPUT_INVALID", `the probe input is invalid: ${parsed.problems.join("; ")}`, "Pass only source, as the method's schema describes."),
        )
      const source = parsed.value.source ?? SOURCE
      if (!names.includes(source)) {
        throw new RegisterError(refusal("SOURCE_UNKNOWN", `${source} is not a source of this plugin`, `Leave source out, or pass one of ${names.join(", ")}.`))
      }
      const owner = await provider.owner(call.account)
      return probeResult({ source, account: call.account, owner })
    },
  }
}
