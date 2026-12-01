// Every test file gets its own data root, so the plugin's event log never reaches the machine's real one.
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterAll } from "vitest"

const data = mkdtempSync(join(tmpdir(), "ashby-plugin-data-"))
process.env["XDG_DATA_HOME"] = data
afterAll(() => rmSync(data, { recursive: true, force: true }))
