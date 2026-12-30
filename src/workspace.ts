/**
 * The workspace an alias acts in: its API key, the person a write is attributed to, and the client that sends both.
 *
 * One object is built at setup and shared by the scorecard methods and the three API directory snapshots, so the key
 * is resolved in one place, the person is looked up once per process, and no handler reaches Ashby's public API without
 * the key it needs. An alias that names no key, or
 * whose key cannot be resolved, is `NEEDS_SIGN_IN` with a next step before a call is made; an alias whose person cannot
 * be named is the same, so a scorecard is never submitted as the workspace.
 */
import type { AccountProfile } from "@we-the-rebel-alliance/plugin-contract/accounts"
import { RegisterError, refusal } from "@we-the-rebel-alliance/plugin-contract/register"
import { actingAddress, isKeyProblem, keyDigest, type Person, personCache, readWorkspaceKey, type WorkspaceKey } from "./credential.ts"
import type { ApiCall, ApiClient } from "./provider/api.ts"
import { userIdFrom } from "./provider/scorecard.ts"

/** The alias's sign-in, as the host reports it: the email a person signed in with, when it reports one. */
export type SignInEmail = (account: string) => Promise<string | undefined>

/** What the workspace is built from: the profiles, the client, and the host's sign-in lookup. */
interface WorkspaceParts {
  readonly profiles: readonly AccountProfile[]
  readonly getProfiles?: (() => readonly AccountProfile[]) | undefined
  readonly api: ApiClient
  readonly signInEmail: SignInEmail
  readonly env?: Readonly<Record<string, string | undefined>> | undefined
}

/** One alias's workspace, as the plugin reaches it. */
export interface Workspace {
  /** The alias's key, or `NEEDS_SIGN_IN` naming the field or the variable to set. */
  key(account: string): WorkspaceKey
  /** The alias's client and key, with `onBehalfOf` set when a person is named. */
  call(account: string, signal: AbortSignal, onBehalfOf?: string, resolvedSecret?: string): ApiCall
  /** The client every method shares. */
  readonly api: ApiClient
  /** The person an alias acts as, resolved once and cached in memory; `NEEDS_SIGN_IN` when no person can be named. */
  person(account: string, signal: AbortSignal, principalEmail?: string, resolvedSecret?: string): Promise<Person>
  /** What status says about the alias's key, read without a provider call and without a value. */
  describe(account: string): { readonly key: "set" | "missing"; readonly problem?: string }
  /** Evict cached per-alias identity state when an alias is revoked or disconnected. */
  revoke(account: string): void
}

const message = (problem: string, next: string): RegisterError => new RegisterError(refusal("NEEDS_SIGN_IN", problem, next))

/** The workspace over the plugin's accounts, keys and people. */
export function createWorkspace(parts: WorkspaceParts): Workspace {
  const people = personCache()
  const profileOf = (account: string) => (parts.getProfiles?.() ?? parts.profiles).find((profile) => profile.alias === account)

  const key = (account: string): WorkspaceKey => {
    const found = readWorkspaceKey(account, profileOf(account), parts.env ?? process.env)
    if (found === undefined) {
      throw message(
        `the ${account} account names no Ashby workspace API key`,
        `Set accounts.${account}.credential to { kind: "env", name } or { kind: "pasted", value }, or set accounts.${account}.apiKey, or accounts.${account}.apiKeyEnv to an environment variable name and set that variable.`,
      )
    }
    if (isKeyProblem(found)) throw message(found.problem, found.next)
    return found
  }

  return {
    api: parts.api,
    key,
    call(account, signal, onBehalfOf, resolvedSecret) {
      const secret = resolvedSecret ?? key(account).secret
      return { secret, signal, ...(onBehalfOf === undefined ? {} : { onBehalfOf }) }
    },
    async person(account, signal, principalEmail, resolvedSecret) {
      const address = actingAddress(profileOf(account), await parts.signInEmail(account).catch(() => undefined), principalEmail)
      if (address === undefined) {
        throw message(
          `there is no email to name the ${account} account's Ashby user`,
          `Sign in to the ${account} account's Ashby server so OpenCode holds your email, or set accounts.${account}.userEmail.`,
        )
      }
      const secret = resolvedSecret ?? key(account).secret
      const secretHash = keyDigest(secret)
      const known = people.get(account, secretHash, address)
      if (known !== undefined) return known
      const answer = await parts.api.call("user.search", { email: address }, { secret, signal })
      const id = userIdFrom(answer)
      if (id === undefined) {
        throw message(
          `Ashby has no single active user for ${address}`,
          `Ask an Ashby admin to check that ${address} is an enabled user, or set accounts.${account}.userEmail to the address Ashby knows.`,
        )
      }
      const person: Person = { id, email: address }
      people.set(account, secretHash, person)
      return person
    },
    describe(account) {
      const found = readWorkspaceKey(account, profileOf(account), parts.env ?? process.env)
      if (found === undefined) return { key: "missing", problem: `no Ashby workspace API key is set for ${account}` }
      if (isKeyProblem(found)) return { key: "missing", problem: found.problem }
      return { key: "set" }
    },
    revoke(account) {
      people.delete(account)
    },
  }
}
