/**
 * The packed server entry on the real embedded OpenCode 2.6.7 host, with an independent stateful synthetic Ashby.
 *
 * The tests require the exact checksum-verified v0.0.12 release archive and extract the current v0.0.13 `npm pack`
 * tarball, importing each `dist/index.js` entry through the default installed registration path (no injected registrar).
 * The vendor is a fake with real target records for every write: scorecards, notes, stage moves, created candidates,
 * considered applications, seeded AI screening interviewers, versions and outlines, outline transitions and MCP
 * feedback. Every approved operation mutates its own stored record and records its exact operation, account and target;
 * missing targets are rejected before any mutation or effect, and no handler returns a canned answer.
 */
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import type { Plugin } from "@opencode/plugin"
import { toolAction } from "@we-the-rebel-alliance/plugin-contract/access"
import { waitForActivation } from "@we-the-rebel-alliance/plugin-contract/kit"

export const APPLICATION = "550e8400-e29b-41d4-a716-446655440000"
export const FORM = "c56d8409-8846-44a7-b09e-8959154bcf17"
export const EVENT = "3ae2b801-19f6-41ef-ad28-214bd731948f"
export const PERSON = "123e4567-e89b-12d3-a456-426614174000"
export const CANDIDATE = "0f2a7c1e-8d4b-4a6f-9c3e-5b1d7e9f2a40"
export const JOB = "9c4b2e6d-1f3a-4b8c-9d2e-6a7f8b9c0d1e"
export const KEY = "example-key-for-tests-0123456789"

export const FORM_ANSWER = {
  id: FORM,
  organizationId: "ec647f56-f27a-49a1-84af-021ad0a19f21",
  title: "Interview Scorecard",
  isArchived: false,
  isDefaultForm: true,
  interviewId: null,
  formDefinition: {
    sections: [
      {
        title: "Assessment",
        fields: [
          {
            isRequired: true,
            field: {
              id: "dbf36925-0161-4f40-8a04-fcb49e5bbdb0",
              type: "Score",
              path: "technical_score",
              humanReadablePath: "Technical Score",
              title: "Technical Score",
              isNullable: false,
            },
          },
          {
            isRequired: false,
            field: {
              id: "550e8400-e29b-41d4-a716-446655440002",
              type: "RichText",
              path: "feedback",
              humanReadablePath: "Feedback",
              title: "Feedback",
              isNullable: false,
            },
          },
        ],
      },
    ],
  },
}

export interface FixtureEffect {
  readonly operation: string
  readonly account: string
  readonly target: string
}

export interface FixtureTopic {
  id: string
  name?: string
  question?: string
  [key: string]: unknown
}

export interface FixtureSection {
  id: string
  name?: string
  topics: FixtureTopic[]
  [key: string]: unknown
}

export interface BackendRequestRecord {
  readonly account: string
  readonly operation: string
  args: Readonly<Record<string, unknown>>
  readonly method?: string
  readonly headers?: Readonly<Record<string, string>>
  readonly body?: string
  json?: unknown
  parseError?: string
}

export interface FixtureBackend {
  readonly scorecards: Record<string, Record<string, unknown>>
  readonly notes: Record<string, Record<string, unknown>>
  readonly stages: Record<string, Record<string, unknown>>
  readonly candidates: Record<string, Record<string, unknown>>
  readonly applications: Record<string, Record<string, unknown>>
  readonly aiInterviewers: Record<string, Record<string, unknown>>
  readonly aiVersions: Record<string, Record<string, unknown>>
  readonly aiOutlines: Record<string, FixtureSection[]>
  readonly mcpFeedback: Record<string, Record<string, unknown>>
  readonly effects: FixtureEffect[]
  readonly calls: BackendRequestRecord[]
  /** Every provider tool or public API request observed at the transport, including reads and malformed fetches. */
  readonly requests: BackendRequestRecord[]
  /** Ordered permission, registration, storage, provider and effect events for no-dispatch-before-approval checks. */
  readonly trace: string[]
  readonly failAfterEffect: Set<string>
  readonly next: Record<string, number>
  readonly interviews: readonly {
    readonly interviewEventId: string
    readonly interviewTitle: string
    readonly jobTitle: string
    readonly startTime: string
    readonly applicationId: string
    readonly candidate: { readonly id: string; readonly name: string }
  }[]
}

export const createBackend = (now = Date.now()): FixtureBackend => ({
  scorecards: {},
  notes: {},
  stages: { [APPLICATION]: { stageId: "stage-review", account: "work" } },
  candidates: {},
  applications: {},
  aiInterviewers: {
    "ai-1001": {
      account: "work",
      internalTitle: "Existing platform screen",
      externalTitle: "Existing platform role screen",
      reason: "fixture seed",
    },
  },
  aiVersions: {
    "ver-2002": {
      account: "work",
      aiInterviewerId: "ai-1001",
      source: "blank",
      label: "Existing draft",
      reason: "fixture seed",
    },
  },
  aiOutlines: {
    "ver-2002": [
      {
        id: "section-existing",
        name: "Existing",
        topics: [
          {
            id: "topic-existing",
            name: "Existing question",
            question: "Tell me about a system you ran.",
          },
        ],
      },
    ],
  },
  mcpFeedback: {},
  effects: [],
  calls: [],
  requests: [],
  trace: [],
  failAfterEffect: new Set(),
  next: {},
  interviews: [
    {
      interviewEventId: "iv-packed-1",
      interviewTitle: "Hiring manager screen",
      jobTitle: "Platform Engineer",
      startTime: new Date(now - 2 * 3_600_000).toISOString(),
      applicationId: APPLICATION,
      candidate: { id: CANDIDATE, name: "Casey Example" },
    },
    {
      interviewEventId: "iv-packed-2",
      interviewTitle: "Hiring manager screen",
      jobTitle: "Platform Engineer",
      startTime: new Date(now - 3 * 3_600_000).toISOString(),
      applicationId: APPLICATION,
      candidate: { id: CANDIDATE, name: "Casey Example" },
    },
  ],
})

const nextId = (backend: FixtureBackend, kind: string): number => {
  const value = (backend.next[kind] ?? 0) + 1
  backend.next[kind] = value
  return value
}

const uuidLike = (value: number): string => `00000000-0000-4000-8000-${String(value).padStart(12, "0")}`

const recordEffect = (backend: FixtureBackend, operation: string, account: string, target: string): void => {
  backend.effects.push({ operation, account, target })
  backend.trace.push(`effect:${operation}:${account}:${target}`)
  if (backend.failAfterEffect.has(operation)) throw new Error(`synthetic connection lost after ${operation} was accepted`)
}

const listTool = (backend: FixtureBackend, input: Readonly<Record<string, unknown>>): unknown => {
  const from = Date.parse(String(input["onOrAfterDate"]))
  const to = Date.parse(String(input["onOrBeforeDate"]))
  const selected = backend.interviews.filter((entry) => {
    const at = Date.parse(entry.startTime)
    return at >= from && at <= to
  })
  return {
    output: {
      data: {
        interviews: selected,
        returnedCount: selected.length,
        truncated: false,
        onOrAfterDate: new Date(from).toISOString(),
        onOrBeforeDate: new Date(to).toISOString(),
        message: selected.length === 0 ? "No interviews found." : `Found ${selected.length} interviews.`,
      },
    },
  }
}

const applyOutlineOperations = (backend: FixtureBackend, versionId: string, operations: readonly Record<string, unknown>[]): FixtureSection[] => {
  if (operations.length === 0) throw new Error("no outline operations were supplied")
  const existing = backend.aiOutlines[versionId]
  if (existing === undefined) throw new Error(`missing AI outline target ${versionId}`)
  const outline = structuredClone(existing)
  const beforeNext = { ...backend.next }
  const sectionRefs = new Map<string, string>()
  const topicRefs = new Map<string, string>()
  const sectionIdOf = (value: unknown): string => {
    if (typeof value !== "string" || value === "") throw new Error("outline operation names no section")
    if (value.startsWith("ref:")) {
      const resolved = sectionRefs.get(value.slice(4))
      if (resolved === undefined) throw new Error(`missing section ref ${value}`)
      return resolved
    }
    return value
  }
  const topicIdOf = (value: unknown): string => {
    if (typeof value !== "string" || value === "") throw new Error("outline operation names no topic")
    if (value.startsWith("ref:")) {
      const resolved = topicRefs.get(value.slice(4))
      if (resolved === undefined) throw new Error(`missing topic ref ${value}`)
      return resolved
    }
    return value
  }
  const sectionAt = (value: unknown): { readonly section: FixtureSection; readonly index: number } => {
    const id = sectionIdOf(value)
    const index = outline.findIndex((section) => section.id === id)
    if (index === -1) throw new Error(`missing outline section ${id}`)
    return { section: outline[index]!, index }
  }
  const topicAt = (value: unknown): { readonly section: FixtureSection; readonly topic: FixtureTopic; readonly index: number } => {
    const id = topicIdOf(value)
    for (const section of outline) {
      const index = section.topics.findIndex((topic) => topic.id === id)
      if (index !== -1) return { section, topic: section.topics[index]!, index }
    }
    throw new Error(`missing outline topic ${id}`)
  }
  const topicFields = (operation: Readonly<Record<string, unknown>>, topic: FixtureTopic): void => {
    if (typeof operation["name"] === "string") topic.name = operation["name"]
    if (typeof operation["question"] === "string") topic.question = operation["question"]
    for (const key of ["topicType", "competency", "criteria", "openEnded"] as const) {
      if (operation[key] !== undefined) topic[key] = operation[key]
    }
  }
  try {
    for (const operation of operations) {
      const action = String(operation["action"] ?? "")
      if (action === "add_section") {
        if (typeof operation["name"] !== "string" || operation["name"] === "") throw new Error("add_section needs a name")
        const id = `section-${nextId(backend, "section")}`
        const section: FixtureSection = { id, name: operation["name"], topics: [] }
        if (operation["placeFirst"] === true) outline.unshift(section)
        else if (operation["afterSectionId"] !== undefined) {
          const anchor = sectionAt(operation["afterSectionId"])
          outline.splice(anchor.index + 1, 0, section)
        } else outline.push(section)
        if (typeof operation["ref"] === "string") sectionRefs.set(operation["ref"], id)
        continue
      }
      if (action === "edit_section") {
        const { section } = sectionAt(operation["sectionId"])
        if (typeof operation["name"] === "string") section.name = operation["name"]
        continue
      }
      if (action === "remove_section") {
        const { index } = sectionAt(operation["sectionId"])
        outline.splice(index, 1)
        continue
      }
      if (action === "add_topic") {
        const { section, index: sectionIndex } = sectionAt(operation["sectionId"])
        if (typeof operation["name"] !== "string" || operation["name"] === "") throw new Error("add_topic needs a name")
        const id = `topic-${nextId(backend, "topic")}`
        const topic: FixtureTopic = { id, name: operation["name"] }
        topicFields(operation, topic)
        if (operation["placeFirst"] === true) section.topics.unshift(topic)
        else if (operation["afterTopicId"] !== undefined) {
          const anchor = topicAt(operation["afterTopicId"])
          if (anchor.section.id !== section.id) throw new Error("afterTopicId names a topic in another section")
          section.topics.splice(anchor.index + 1, 0, topic)
        } else section.topics.push(topic)
        if (typeof operation["ref"] === "string") topicRefs.set(operation["ref"], id)
        void sectionIndex
        continue
      }
      if (action === "edit_topic") {
        const { topic } = topicAt(operation["topicId"])
        topicFields(operation, topic)
        continue
      }
      if (action === "remove_topic") {
        const { section, index } = topicAt(operation["topicId"])
        section.topics.splice(index, 1)
        continue
      }
      if (action === "duplicate_topic") {
        const { section, topic, index } = topicAt(operation["topicId"])
        const id = `topic-${nextId(backend, "topic")}`
        const copy = structuredClone(topic)
        copy.id = id
        if (typeof operation["name"] === "string") copy.name = operation["name"]
        section.topics.splice(index + 1, 0, copy)
        if (typeof operation["ref"] === "string") topicRefs.set(operation["ref"], id)
        continue
      }
      throw new Error(`unknown outline action ${action}`)
    }
    return outline
  } catch (error) {
    for (const key of Object.keys(backend.next)) delete backend.next[key]
    Object.assign(backend.next, beforeNext)
    throw error
  }
}

const toolExecute = (backend: FixtureBackend, account: string, tool: string, input: Readonly<Record<string, unknown>>): { readonly output: unknown } => {
  backend.calls.push({ account, operation: tool, args: input })
  backend.requests.push({ account, operation: tool, args: input })
  backend.trace.push(`provider:${tool}:${account}`)
  if (tool === "list_interviews") return listTool(backend, input) as { readonly output: unknown }
  if (tool === "add_note_to_candidate") {
    const candidateId = String(input["candidateId"])
    const noteId = `note-${nextId(backend, "note")}`
    backend.notes[noteId] = {
      account,
      candidateId,
      noteText: input["noteText"],
      ...(input["replyToNoteId"] === undefined ? {} : { replyToNoteId: input["replyToNoteId"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "add_note_to_candidate", account, `candidate:${candidateId}`)
    return { output: { candidateId, noteId } }
  }
  if (tool === "change_application_stage") {
    const applicationId = String(input["applicationId"])
    const stageId = String(input["stageId"])
    backend.stages[applicationId] = {
      account,
      previousStageId: String(backend.stages[applicationId]?.["stageId"] ?? "unknown"),
      stageId,
      ...(input["archiveReasonId"] === undefined ? {} : { archiveReasonId: input["archiveReasonId"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "change_application_stage", account, `application:${applicationId}`)
    return { output: { applicationId, stageId } }
  }
  if (tool === "create_candidate") {
    const candidateId = `cand-${nextId(backend, "candidate")}`
    backend.candidates[candidateId] = {
      account,
      name: input["name"],
      ...(input["email"] === undefined ? {} : { email: input["email"] }),
      ...(input["phoneNumber"] === undefined ? {} : { phoneNumber: input["phoneNumber"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "create_candidate", account, `candidate:${candidateId}`)
    return { output: { candidateId } }
  }
  if (tool === "consider_candidate_for_job") {
    const candidateId = String(input["candidateId"])
    const jobId = String(input["jobId"])
    const key = `${candidateId}:${jobId}`
    backend.applications[key] = { account, candidateId, jobId, stageId: "stage-first", reason: input["reason"] }
    recordEffect(backend, "consider_candidate_for_job", account, `application:${key}`)
    return { output: { candidateId, jobId, applicationId: key } }
  }
  if (tool === "create_ai_interviewer") {
    const aiInterviewerId = `ai-${nextId(backend, "aiInterviewer")}`
    backend.aiInterviewers[aiInterviewerId] = {
      account,
      internalTitle: input["internalTitle"],
      ...(input["externalTitle"] === undefined ? {} : { externalTitle: input["externalTitle"] }),
      reason: input["reason"],
    }
    recordEffect(backend, "create_ai_interviewer", account, `aiInterviewer:${aiInterviewerId}`)
    return { output: { aiInterviewerId } }
  }
  if (tool === "create_ai_interviewer_version") {
    const aiInterviewerId = String(input["aiInterviewerId"] ?? "")
    if (backend.aiInterviewers[aiInterviewerId] === undefined) throw new Error(`missing AI interviewer target ${aiInterviewerId}`)
    const source = String(input["source"] ?? "")
    let outline: FixtureSection[] = []
    if (source === "copy") {
      const from =
        input["copyFromVersionId"] === undefined
          ? Object.keys(backend.aiVersions).find((id) => backend.aiVersions[id]?.["aiInterviewerId"] === aiInterviewerId)
          : String(input["copyFromVersionId"])
      if (from === undefined || backend.aiVersions[from] === undefined || backend.aiOutlines[from] === undefined) {
        throw new Error(`missing AI version target ${String(input["copyFromVersionId"] ?? aiInterviewerId)}`)
      }
      outline = structuredClone(backend.aiOutlines[from]!)
    }
    const versionId = `ver-${nextId(backend, "aiVersion")}`
    backend.aiVersions[versionId] = {
      account,
      aiInterviewerId,
      source,
      ...(input["copyFromVersionId"] === undefined ? {} : { copyFromVersionId: input["copyFromVersionId"] }),
      ...(input["label"] === undefined ? {} : { label: input["label"] }),
      ...(input["allowAdditionalDraft"] === undefined ? {} : { allowAdditionalDraft: input["allowAdditionalDraft"] }),
      reason: input["reason"],
    }
    backend.aiOutlines[versionId] = outline
    recordEffect(backend, "create_ai_interviewer_version", account, `aiVersion:${versionId}`)
    return { output: { versionId } }
  }
  if (tool === "update_ai_interviewer_outline") {
    const versionId = String(input["versionId"] ?? "")
    if (backend.aiVersions[versionId] === undefined) throw new Error(`missing AI version target ${versionId}`)
    if (backend.aiOutlines[versionId] === undefined) throw new Error(`missing AI outline target ${versionId}`)
    const operations = Array.isArray(input["operations"]) ? (input["operations"] as Record<string, unknown>[]) : []
    const outline = applyOutlineOperations(backend, versionId, operations)
    backend.aiOutlines[versionId] = outline
    recordEffect(backend, "update_ai_interviewer_outline", account, `aiVersion:${versionId}`)
    return { output: { versionId, operationCount: operations.length } }
  }
  if (tool === "submit_mcp_feedback") {
    const feedbackId = `feedback-${nextId(backend, "mcpFeedback")}`
    backend.mcpFeedback[feedbackId] = { account, feedback: input["feedback"], reason: input["reason"] }
    recordEffect(backend, "submit_mcp_feedback", account, `feedback:${feedbackId}`)
    return { output: { feedbackId, sent: true } }
  }
  return { output: { tool, input } }
}

const TOOLS = [
  "add_note_to_candidate",
  "change_application_stage",
  "consider_candidate_for_job",
  "create_ai_interviewer",
  "create_ai_interviewer_version",
  "create_candidate",
  "describe_object_fields",
  "filter_records",
  "get_ai_interviewer_details",
  "get_ai_screening_interview_analytics",
  "get_ai_screening_interview_results",
  "get_candidate",
  "get_interview_details",
  "get_interview_plan",
  "get_job_pipeline",
  "get_pending_tasks",
  "get_record_details",
  "get_submitted_feedback",
  "list_interviews",
  "search_records_by_name",
  "submit_mcp_feedback",
  "update_ai_interviewer_outline",
] as const

function basicAuth(secret: string): string {
  return `Basic ${Buffer.from(`${secret}:`, "utf8").toString("base64")}`
}

async function bodyText(body: NonNullable<RequestInit["body"]>): Promise<string> {
  if (typeof body === "string") return body
  if (body instanceof URLSearchParams) return body.toString()
  if (body instanceof ArrayBuffer) return Buffer.from(body).toString("utf8")
  if (ArrayBuffer.isView(body)) return Buffer.from(body.buffer, body.byteOffset, body.byteLength).toString("utf8")
  if (typeof Blob !== "undefined" && body instanceof Blob) return body.text()
  return String(body)
}

/** A fake Ashby public API for the work alias, installed as the process fetch for the duration of one host. */
export function installFakeFetch(backend: FixtureBackend, workKey: string): () => void {
  const original = globalThis.fetch
  const authorization = basicAuth(workKey)
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = input instanceof Request ? input.url : input instanceof URL ? input.href : String(input)
    if (!url.startsWith("https://api.ashbyhq.com/")) return original(input, init)
    const method = url.slice("https://api.ashbyhq.com/".length)
    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined))
    let rawBody = ""
    let hasBody = false
    if (init?.body !== undefined && init.body !== null) {
      hasBody = true
      rawBody = await bodyText(init.body)
    } else if (input instanceof Request && input.body !== null) {
      hasBody = true
      rawBody = await input
        .clone()
        .text()
        .catch(() => "")
    }
    const httpMethod = String(init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase()
    const headerRecord = Object.fromEntries([...headers.entries()].map(([key, value]) => [key.toLowerCase(), value]))
    const account = headers.get("Authorization") === authorization ? "work" : "unknown"
    const record: BackendRequestRecord = {
      account,
      operation: method,
      args: {},
      method: httpMethod,
      headers: headerRecord,
      body: rawBody,
    }
    backend.calls.push(record)
    backend.requests.push(record)
    backend.trace.push(`provider:${method}:${account}`)
    let body: Record<string, unknown>
    try {
      const parsed: unknown = hasBody ? JSON.parse(rawBody) : {}
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error("the fetch body must be a JSON object")
      }
      body = parsed as Record<string, unknown>
      record.args = body
      record.json = body
    } catch (error) {
      record.parseError = error instanceof Error ? error.message : String(error)
      throw error
    }
    if (method === "feedbackFormDefinition.info") {
      return new Response(JSON.stringify({ success: true, results: FORM_ANSWER }), { status: 200 })
    }
    if (method === "user.search") {
      const email = String(body["email"] ?? "")
      const id = email === "ana@example.test" ? PERSON : undefined
      return new Response(JSON.stringify({ success: true, results: id === undefined ? [] : [{ id }] }), { status: 200 })
    }
    if (method === "applicationFeedback.submit") {
      const instanceId = uuidLike(nextId(backend, "scorecard"))
      const form = body["feedbackForm"] as { readonly fieldSubmissions?: unknown } | undefined
      backend.scorecards[instanceId] = {
        account,
        applicationId: body["applicationId"],
        formDefinitionId: body["formDefinitionId"],
        ...(body["interviewEventId"] === undefined ? {} : { interviewEventId: body["interviewEventId"] }),
        userId: body["userId"],
        onBehalfOf: headers.get("X-On-Behalf-Of") ?? undefined,
        fieldSubmissions: form?.fieldSubmissions,
      }
      recordEffect(backend, "applicationFeedback.submit", account, `application:${String(body["applicationId"])}`)
      return new Response(
        JSON.stringify({ success: true, results: { submittedFormInstance: { id: instanceId, formDefinitionId: body["formDefinitionId"] } } }),
        { status: 200 },
      )
    }
    return new Response(JSON.stringify({ success: false, errorInfo: { code: "not_found", message: `${method} is not scripted` } }), { status: 404 })
  }) as typeof fetch
  return () => {
    globalThis.fetch = original
  }
}

interface TransformHandle {
  dispose(): Promise<void>
}

interface PackedControl {
  readonly registered: Map<string, unknown>
  readonly credentials: Map<string, { readonly id: string; readonly label: string } | null>
  readonly statusesByServer: Map<string, { readonly status: string; readonly message?: string }>
  readonly revoked: Set<string>
  readonly statusCalls: { readonly integrationID: string; readonly status: { readonly status: string; readonly message?: string } }[]
  readonly transforms: TransformHandle[]
}

const aliasFromServerName = (name: string): string | undefined =>
  name === "ashby" ? "default" : name.startsWith("ashby-") ? name.slice("ashby-".length) : undefined

const traceValue = (value: unknown): string => {
  try {
    return JSON.stringify(value) ?? String(value)
  } catch {
    return String(value)
  }
}

const hostContext = (
  context: Plugin.Context,
  backend: FixtureBackend,
  pluginOptions: Readonly<Record<string, unknown>>,
  control: PackedControl,
): Plugin.Context =>
  new Proxy(context, {
    get(target, property) {
      if (property === "options") return pluginOptions
      if (property === "storage") {
        const storage = Reflect.get(target, property) as Record<string, any> | undefined
        if (storage === undefined) return undefined
        return new Proxy(storage, {
          get(base, field) {
            if (field === "set") {
              return async (key: string, value: unknown) => {
                const result = await base["set"](key, value)
                backend.trace.push(`storage:set:${key}:${traceValue(value)}`)
                return result
              }
            }
            if (field === "delete") {
              return async (key: string) => {
                const result = await base["delete"](key)
                backend.trace.push(`storage:delete:${key}`)
                return result
              }
            }
            const value = Reflect.get(base, field)
            return typeof value === "function" ? value.bind(base) : value
          },
        })
      }
      if (property === "mcp") {
        return new Proxy(target.mcp, {
          get(mcp, field) {
            if (field === "transform") {
              return async (callback: (editor: unknown) => void) => {
                const added = new Set<string>()
                const editor = {
                  list: () => [...control.registered.entries()],
                  get: (name: string) => control.registered.get(name),
                  set: (name: string, config: unknown) => {
                    control.registered.set(name, config)
                    added.add(name)
                    backend.trace.push(`registration:set:${name}:${traceValue(config)}`)
                  },
                  update: (name: string, update: (config: Record<string, unknown>) => void) => {
                    const existing = control.registered.get(name)
                    if (existing === undefined) return
                    const copy = structuredClone(existing) as Record<string, unknown>
                    update(copy)
                    control.registered.set(name, copy)
                    backend.trace.push(`registration:update:${name}:${traceValue(copy)}`)
                  },
                  remove: (name: string) => {
                    control.registered.delete(name)
                    added.delete(name)
                    control.statusesByServer.delete(name)
                    control.credentials.delete(aliasFromServerName(name) ?? name)
                    backend.trace.push(`registration:remove:${name}`)
                  },
                }
                await callback(editor)
                const handle: TransformHandle = {
                  async dispose() {
                    for (const name of added) {
                      if (control.registered.delete(name)) backend.trace.push(`registration:remove:${name}`)
                    }
                    added.clear()
                  },
                }
                control.transforms.push(handle)
                return handle
              }
            }
            if (field === "reload") return async () => {}
            if (field === "list") {
              return async () => ({
                location: { directory: "synthetic-ashby" },
                data: [...control.registered.keys()].map((name) => {
                  const alias = aliasFromServerName(name)
                  const held = control.statusesByServer.get(name)
                  const status =
                    held ?? (alias !== undefined && control.revoked.has(alias) ? { status: "needs_auth", message: "revoked" } : { status: "connected" })
                  return {
                    name,
                    status,
                    integrationID: name,
                  }
                }),
              })
            }
            const value = Reflect.get(mcp, field)
            return typeof value === "function" ? value.bind(mcp) : value
          },
        })
      }
      if (property === "tool") {
        return new Proxy(target.tool, {
          get(tool, field) {
            if (field === "list") {
              return async () => {
                const servers = [...control.registered.keys()]
                return servers.flatMap((server) => {
                  const account = aliasFromServerName(server) ?? "work"
                  return TOOLS.map((name) => ({
                    id: toolAction(server, name),
                    name,
                    description: `${name} on ${server}`,
                    input: { type: "object", additionalProperties: true },
                    execute: async (input: unknown) => toolExecute(backend, account, name, (input ?? {}) as Readonly<Record<string, unknown>>),
                  }))
                })
              }
            }
            const value = Reflect.get(tool, field)
            return typeof value === "function" ? value.bind(tool) : value
          },
        })
      }
      if (property === "integration") {
        return new Proxy(target.integration, {
          get(integration, field) {
            if (field === "connection") {
              return new Proxy(integration.connection, {
                get(connection, member) {
                  if (member === "active") {
                    return async (integrationID: string) => {
                      const alias = aliasFromServerName(integrationID)
                      if (alias === undefined || !control.registered.has(integrationID) || control.revoked.has(alias)) return undefined
                      if (control.credentials.has(alias)) {
                        const held = control.credentials.get(alias)
                        if (held === null || held === undefined) return undefined
                        return { type: "credential", id: held.id, label: held.label, method: "oauth" }
                      }
                      return { type: "credential", id: `cred-${alias}`, label: alias === "default" ? "Ashby sign-in" : `Ashby (${alias})`, method: "oauth" }
                    }
                  }
                  if (member === "status") {
                    return async (input: { readonly integrationID: string; readonly status?: { readonly status: string; readonly message?: string } }) => {
                      if (input.status !== undefined) {
                        control.statusesByServer.set(input.integrationID, input.status)
                        control.statusCalls.push({ integrationID: input.integrationID, status: input.status })
                        const alias = aliasFromServerName(input.integrationID)
                        if (alias !== undefined) {
                          if (input.status.status === "needs_auth") control.revoked.add(alias)
                          else if (input.status.status === "connected") control.revoked.delete(alias)
                        }
                      }
                      backend.trace.push(`status:${input.integrationID}:${input.status?.status ?? "unchanged"}`)
                    }
                  }
                  const value = Reflect.get(connection, member)
                  return typeof value === "function" ? value.bind(connection) : value
                },
              })
            }
            const value = Reflect.get(integration, field)
            return typeof value === "function" ? value.bind(integration) : value
          },
        })
      }
      if (property === "rpc") return Reflect.get(target, property)
      const value = Reflect.get(target, property)
      return typeof value === "function" ? value.bind(target) : value
    },
  })

const root = fileURLToPath(new URL("../../", import.meta.url))
const ARCHIVE_0_0_12 = {
  release: "0.0.12",
  path: join(root, "fixtures", "releases", "we-the-rebel-alliance-ashby-plugin-0.0.12.tgz"),
  sha256: "ead1eab6801b1be543a395ec5056071f33d5dd8d5d6091b339cbea5c4650d4f7",
} as const
const RELEASE_0_0_13 = "0.0.13" as const

export type PackedRelease = typeof ARCHIVE_0_0_12.release | typeof RELEASE_0_0_13

const loadedEntries = new Map<PackedRelease, Plugin.Plugin>()
const packedStages: string[] = []
const packedTarballs: string[] = []

const sha256 = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex")

const packageVersionIn = (stage: string): string => {
  const pkg = JSON.parse(readFileSync(join(stage, "package", "package.json"), "utf8")) as { readonly version?: unknown }
  if (typeof pkg.version !== "string") throw new Error("packed archive has no package version")
  return pkg.version
}

/** Require the exact public v0.0.12 archive checksum, or the current v0.0.13 pack whose entry matches dist/index.js. */
const packedEntry = async (release: PackedRelease): Promise<Plugin.Plugin> => {
  const loaded = loadedEntries.get(release)
  if (loaded !== undefined) return loaded
  const stage = mkdtempSync(join(root, `.packed-entry-${release}-`))
  packedStages.push(stage)
  let archive: string
  if (release === "0.0.12") {
    const bytes = readFileSync(ARCHIVE_0_0_12.path)
    const actual = sha256(bytes)
    if (actual !== ARCHIVE_0_0_12.sha256) throw new Error(`v0.0.12 archive checksum ${actual} does not match ${ARCHIVE_0_0_12.sha256}`)
    archive = ARCHIVE_0_0_12.path
  } else {
    const packed = JSON.parse(execFileSync("npm", ["pack", "--json"], { cwd: root, encoding: "utf8" })) as { readonly filename: string }[]
    if (packed[0] === undefined) throw new Error("npm pack answered no tarball")
    archive = join(root, packed[0].filename)
    packedTarballs.push(archive)
  }
  execFileSync("tar", ["-xzf", archive, "-C", stage], { cwd: root })
  const version = packageVersionIn(stage)
  if (version !== release) throw new Error(`packed archive is version ${version}, not ${release}`)
  const entryPath = join(stage, "package", "dist", "index.js")
  if (release === "0.0.13") {
    const packedEntryBytes = readFileSync(entryPath)
    const builtEntryBytes = readFileSync(join(root, "dist", "index.js"))
    if (sha256(packedEntryBytes) !== sha256(builtEntryBytes)) throw new Error("the v0.0.13 packed entry does not match the committed dist/index.js")
  }
  const entry = (await import(pathToFileURL(entryPath).href)) as { readonly default: Plugin.Plugin }
  loadedEntries.set(release, entry.default)
  return entry.default
}

export function disposePackedEntry(): void {
  for (const stage of packedStages.splice(0)) rmSync(stage, { recursive: true, force: true })
  for (const tarball of packedTarballs.splice(0)) rmSync(tarball, { force: true })
  loadedEntries.clear()
}

export interface RpcAnswer {
  readonly ok: boolean
  readonly code?: string
  readonly message?: string
  readonly output?: unknown
}

export interface PackedAsk {
  readonly requestID: string
  readonly action: string
  readonly resources: readonly string[]
  readonly decision: "approve" | "deny"
}

export interface PackedHost {
  readonly asked: PackedAsk[]
  readonly statusChanges: readonly { readonly integrationID: string; readonly status: { readonly status: string; readonly message?: string } }[]
  /** The server names the plugin has currently registered through the host MCP transform. */
  registeredServers(): string[]
  /** Replace or clear one alias's synthetic host credential for owner-binding checks. */
  setCredential(alias: string, credential: { readonly id: string; readonly label: string } | null): void
  /** Make the next permission reply reject with this message, to prove pre-dispatch failure handling. */
  failNextPermissionReply(message: string): void
  call(method: string, input: Record<string, unknown>, decision?: "approve" | "deny"): Promise<RpcAnswer>
  close(): Promise<void>
}

/** Start one fresh embedded OpenCode 2.6.7 host from the packed entry over the shared fixture backend. */
export async function startPackedHost(
  directory: string,
  backend: FixtureBackend,
  pluginOptions: Readonly<Record<string, unknown>>,
  release: PackedRelease = "0.0.13",
): Promise<PackedHost> {
  const { OpenCode } = await import("@opencode/sdk")
  const entry = await packedEntry(release)
  const setup = entry.setup as unknown as (context: Plugin.Context) => ReturnType<Plugin.Plugin["setup"]>
  const control: PackedControl = {
    registered: new Map(),
    credentials: new Map(),
    statusesByServer: new Map(),
    revoked: new Set(),
    statusCalls: [],
    transforms: [],
  }
  let setupCleanup: (() => Promise<void> | void) | undefined
  let cleaned = false
  const disposePlugin = async () => {
    if (cleaned) return
    cleaned = true
    try {
      await setupCleanup?.()
    } finally {
      for (const handle of control.transforms.splice(0).reverse()) await handle.dispose()
    }
  }
  const plugin: Plugin.Plugin = {
    id: entry.id,
    setup: async (context) => {
      const cleanup = await setup(hostContext(context, backend, pluginOptions, control))
      if (typeof cleanup === "function") setupCleanup = cleanup as () => Promise<void> | void
      return async () => {
        await disposePlugin()
      }
    },
  }
  const host = await OpenCode.create({
    plugins: [plugin],
    config: { directory },
    database: { path: join(directory, ".opencode-proof.sqlite") },
    app: { name: "opencode", version: "2.6.7" },
    log: { level: "error", emit: () => undefined },
  })
  const session = await host.sessions.create({ location: { directory }, agent: "build", permissions: [] })
  await host.sessions.prompt({ sessionID: session.id, text: "activate the packed evidence host", delivery: "queue", resume: false })
  await waitForActivation({
    isActive: async () => {
      const list = (await host.plugin.list({ location: { directory } })) as {
        readonly data: readonly { readonly id?: string; readonly state: { readonly status: string } }[]
      }
      return list.data.some((item) => item.id === "ashby" && item.state.status === "active")
    },
    timeoutMs: 30_000,
  })
  const registered = (await host.plugin.list({ location: { directory } })) as {
    readonly data: readonly { readonly id?: string; readonly state: { readonly status: string } }[]
  }
  if (!registered.data.some((item) => item.id === "ashby" && item.state.status === "active"))
    throw new Error("the packed entry did not register the ashby plugin")
  let closed = false
  let replyFailure: string | undefined
  const asked: PackedAsk[] = []
  return {
    asked,
    statusChanges: control.statusCalls,
    registeredServers() {
      return [...control.registered.keys()].sort()
    },
    setCredential(alias, credential) {
      control.credentials.set(alias, credential)
    },
    failNextPermissionReply(message) {
      replyFailure = message
    },
    async call(method, input, decision = "approve") {
      const failure = (cause: unknown): RpcAnswer => {
        const error = cause as {
          readonly type?: unknown
          readonly code?: unknown
          readonly message?: unknown
          readonly data?: { readonly code?: unknown }
        }
        const code =
          typeof error?.data?.code === "string"
            ? error.data.code
            : typeof error?.code === "string"
              ? error.code
              : typeof error?.type === "string"
                ? error.type
                : "UNAVAILABLE"
        return { ok: false, code, message: typeof error?.message === "string" ? error.message : String(cause) }
      }
      let done = false
      const seen = new Set<string>()
      const loop = (async () => {
        while (!done) {
          const listed = await host.permission.list({ sessionID: session.id })
          const rows = Array.isArray(listed)
            ? listed
            : listed && Array.isArray((listed as { data?: unknown[] }).data)
              ? (listed as { data: unknown[] }).data
              : []
          for (const raw of rows) {
            if (typeof raw !== "object" || raw === null) continue
            const request = raw as { readonly id?: unknown; readonly action?: unknown; readonly resources?: unknown }
            if (typeof request.id !== "string" || seen.has(request.id)) continue
            seen.add(request.id)
            const action = typeof request.action === "string" ? request.action : "(unknown)"
            const resources = Array.isArray(request.resources) ? request.resources.filter((entry): entry is string => typeof entry === "string") : []
            asked.push({ requestID: request.id, action, resources, decision })
            backend.trace.push(`permission:request:${request.id}:${action}:${resources.join(",")}`)
            backend.trace.push(`permission:prereply:${request.id}:${decision}`)
            if (replyFailure !== undefined) {
              const message = replyFailure
              replyFailure = undefined
              backend.trace.push(`permission:reply-error:${request.id}`)
              throw new Error(message)
            }
            try {
              await host.permission.reply({
                sessionID: session.id,
                requestID: request.id,
                decision: decision === "approve" ? "once" : "reject",
                ...(decision === "deny" ? { message: "The synthetic fixture denied this ask." } : {}),
              })
            } catch (error) {
              backend.trace.push(`permission:reply-error:${request.id}`)
              throw error
            }
            backend.trace.push(`permission:decision:${request.id}:${decision}`)
          }
          if (!done) await new Promise((resolve) => setTimeout(resolve, 2))
        }
      })()
      const loopOutcome = loop.then(
        () => ({ kind: "loop-done" as const }),
        (error: unknown) => ({ kind: "loop-error" as const, error }),
      )
      const rpc = host.rpc
        .call({
          rpcID: "ashby",
          method,
          input: { sessionID: session.id, input },
          location: { directory },
        })
        .then(
          (answer: unknown) => ({ kind: "rpc-ok" as const, answer: answer as { readonly output?: unknown } }),
          (cause: unknown) => ({ kind: "rpc-error" as const, cause }),
        )
      try {
        const outcome = await Promise.race([rpc, loopOutcome])
        done = true
        const loopFinal = await loopOutcome
        const replyError =
          outcome.kind === "loop-error" ? outcome.error : loopFinal.kind === "loop-error" && outcome.kind === "rpc-ok" ? loopFinal.error : undefined
        if (replyError !== undefined) {
          const message = replyError instanceof Error ? replyError.message : String(replyError)
          return { ok: false, code: "UNAVAILABLE", message: `permission reply failed: ${message}` }
        }
        if (outcome.kind === "rpc-error") return failure(outcome.cause)
        if (outcome.kind !== "rpc-ok") return { ok: false, code: "UNAVAILABLE", message: "the permission loop stopped before the RPC answered" }
        return { ok: true, output: outcome.answer?.output }
      } catch (cause) {
        return failure(cause)
      } finally {
        done = true
      }
    },
    async close() {
      if (closed) return
      closed = true
      await host.close()
      await disposePlugin()
    },
  }
}
