/**
 * The workspace credential and the person a call acts as (`contract §5`): one Ashby API key per alias, read from the
 * hosted setup or a named environment variable, and the Ashby user id every write is attributed to.
 *
 * Two values matter here and nothing else stores them:
 *
 * - **The key.** Ashby's public API accepts only HTTP Basic auth with a workspace API key, so the plugin must hold one
 *   per alias to read a feedback form or submit a scorecard. It comes from `accounts.<alias>.apiKey`, which a host may
 *   fill from its own setup, or from `accounts.<alias>.apiKeyEnv`, which names an environment variable and never holds
 *   a value. A key is never written to a log, a status line, an answer, an error or a fixture: `maskSecret` removes it
 *   from any line that carries one, and this module is the only place the value is read.
 * - **The person.** Ashby attributes a write to the API key's service user unless the request carries
 *   `X-On-Behalf-Of: <userId>` and a `userId`. The address is `accounts.<alias>.userEmail` when set, else the email that
 *   OpenCode's sign-in for the alias's MCP server reports; the id is resolved with `user.search` and cached in memory
 *   for the process, never on disk.
 *
 * This module is the seam for `plugin-contract#172`: once the contract declares an alias's organisation credential and
 * the person on `MethodCall`, `readWorkspaceKey` and `actingAddress` read those instead, and every other module keeps
 * its shape.
 */
import type { AccountProfile } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { resolveCredential } from "@we-the-rebel-alliance/plugin-contract/credentials"

/** Ashby's own id for a person, as `user.search` returns it. */
export type AshbyUserId = string

/** A resolved workspace key: the alias it belongs to, its value, and where it came from. */
export interface WorkspaceKey {
  readonly alias: string
  /** Never part of a status line, an answer, a log or an error. */
  readonly secret: string
  /** `pasted` when the host supplied it, or `env` alongside the variable's name. */
  readonly source: "pasted" | "env"
  /** The variable's name for an `env` source, never its value. */
  readonly variable?: string
}

/** A resolved person: Ashby's id, the address that found it, and a label a status line may show. */
export interface Person {
  readonly id: AshbyUserId
  readonly email: string
  readonly name?: string
}

/** The profile fields this module reads, from `accounts.<alias>`. */
interface WorkspaceProfile {
  readonly apiKey?: string
  readonly apiKeyEnv?: string
  readonly userEmail?: string
}

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)

/** An email address, as Ashby's own `user.search` pattern allows it. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** True when `value` looks like an email address this module may send to `user.search`. */
export function isEmail(value: unknown): value is string {
  return typeof value === "string" && value.length <= 320 && EMAIL.test(value)
}

/** The profile's own fields, read from the contract's `AccountProfile`. */
export function workspaceProfile(profile: AccountProfile | undefined): WorkspaceProfile {
  const value = profile?.profile
  if (!record(value)) return {}
  return {
    ...(typeof value["apiKey"] === "string" ? { apiKey: value["apiKey"] } : {}),
    ...(typeof value["apiKeyEnv"] === "string" ? { apiKeyEnv: value["apiKeyEnv"] } : {}),
    ...(typeof value["userEmail"] === "string" ? { userEmail: value["userEmail"] } : {}),
  }
}

/**
 * A key's value, or one of the reasons it cannot be used. `env` names a variable and is read from the environment at
 * call time; a blank value, a value with surrounding spaces, or a variable that is not set is a problem with a next step.
 * The message never repeats the value.
 */
export type KeyProblem = { readonly problem: string; readonly next: string }

/** The alias's workspace key, from contract `resolveCredential` first, then `apiKey` / `apiKeyEnv`. */
export function readWorkspaceKey(
  alias: string,
  profile: AccountProfile | undefined,
  env: Readonly<Record<string, string | undefined>> = process.env,
): WorkspaceKey | KeyProblem | undefined {
  if (profile !== undefined) {
    const resolved = resolveCredential(profile, env)
    if (!resolved.ok) {
      const msg = resolved.problems[0] ?? `accounts.${alias}.credential is invalid`
      const stripped = msg.replace(/^NEEDS_SIGN_IN:\s*/, "")
      const nextIdx = stripped.indexOf(". Next step:")
      if (nextIdx >= 0) {
        return { problem: stripped.slice(0, nextIdx), next: stripped.slice(nextIdx + ". Next step:".length).trim() }
      }
      return {
        problem: stripped,
        next: `Set accounts.${alias}.credential to { kind: "env", name } or { kind: "pasted", value }.`,
      }
    }
    if (resolved.value !== undefined) {
      return resolved.value.source.kind === "env"
        ? { alias, secret: resolved.value.secret, source: "env", variable: resolved.value.source.name }
        : { alias, secret: resolved.value.secret, source: "pasted" }
    }
  }
  const fields = workspaceProfile(profile)
  if (fields.apiKey !== undefined) {
    const secret = fields.apiKey.trim()
    if (secret === "")
      return {
        problem: `accounts.${alias}.apiKey is blank`,
        next: `Set accounts.${alias}.apiKey to the workspace API key, or use accounts.${alias}.apiKeyEnv and set that variable.`,
      }
    return { alias, secret, source: "pasted" }
  }
  if (fields.apiKeyEnv === undefined) return undefined
  const variable = fields.apiKeyEnv.trim()
  if (!/^[A-Z_][A-Z0-9_]*$/.test(variable)) {
    return {
      problem: `accounts.${alias}.apiKeyEnv is not an environment variable name`,
      next: `Set accounts.${alias}.apiKeyEnv to a name such as ASHBY_API_KEY, never to the key itself.`,
    }
  }
  const value = env[variable]
  if (value === undefined || value.trim() === "") {
    return { problem: `the environment variable ${variable} is not set`, next: `Set ${variable} to this alias's Ashby workspace API key and restart OpenCode.` }
  }
  return { alias, secret: value.trim(), source: "env", variable }
}

/** True when `value` is a problem rather than a key. */
export function isKeyProblem(value: WorkspaceKey | KeyProblem | undefined): value is KeyProblem {
  return value !== undefined && "problem" in value
}

/**
 * `line` with `secret` and every token-shaped stretch removed, so an error or a log line never carries a key. A value
 * shorter than eight characters is not replaced on its own, because it would match ordinary words; it is replaced only
 * inside the `Basic` header this module builds, which never reaches a line anyway.
 */
export function maskSecret(line: string, secret: string | undefined): string {
  let text = line
  if (secret !== undefined && secret.length >= 8) text = text.split(secret).join("…")
  return text.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9+/=_-]+/gi, "$1 …").replace(/\b[A-Za-z0-9_-]{40,}\b/g, "…")
}

/** The address a call acts as: host-asserted `on_behalf_of`, else the profile's `userEmail`, else OpenCode's sign-in. */
export function actingAddress(profile: AccountProfile | undefined, signInEmail: string | undefined, principalEmail?: string | undefined): string | undefined {
  const asserted = principalEmail?.trim()
  if (asserted !== undefined && asserted !== "" && isEmail(asserted)) return asserted
  const configured = workspaceProfile(profile).userEmail?.trim()
  if (configured !== undefined && configured !== "") return isEmail(configured) ? configured : undefined
  return isEmail(signInEmail) ? signInEmail.trim() : undefined
}

/**
 * A cache of resolved people, one per alias and address, in memory only. `user.search` is a read that costs a call, and
 * an alias's person does not change inside a process; a failed lookup is not cached, so a fixed address is asked again.
 */
export interface PersonCache {
  get(alias: string, email: string): Person | undefined
  set(alias: string, person: Person): void
  delete(alias: string): void
  clear(): void
}

export function personCache(): PersonCache {
  const held = new Map<string, Person>()
  const key = (alias: string, email: string) => `${alias}\u0000${email.toLowerCase()}`
  return {
    get: (alias, email) => held.get(key(alias, email)),
    set: (alias, person) => {
      held.set(key(alias, person.email), person)
    },
    delete: (alias) => {
      const prefix = `${alias}\u0000`
      for (const entry of held.keys()) {
        if (entry.startsWith(prefix)) held.delete(entry)
      }
    },
    clear: () => held.clear(),
  }
}

/** The person's name from a `user.search` result, when it carries one. */
export function personFrom(entry: Record<string, unknown>): Person | undefined {
  const id = typeof entry["id"] === "string" ? entry["id"].trim() : ""
  const email = typeof entry["email"] === "string" ? entry["email"].trim() : ""
  if (id === "" || !isEmail(email)) return undefined
  const first = typeof entry["firstName"] === "string" ? entry["firstName"].trim() : ""
  const last = typeof entry["lastName"] === "string" ? entry["lastName"].trim() : ""
  const name = [first, last].filter((part) => part !== "").join(" ")
  return { id, email, ...(name === "" ? {} : { name }) }
}
