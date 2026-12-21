#!/usr/bin/env node
// Excellent Memory for Claude Code: starts Excellent's local memory engine as an MCP server over stdio.
//
// The engine comes with the Excellent app, or with the standalone installer (npx -y excellent-recall). When neither
// is on this computer, this file answers as a small MCP server itself, with one read-only tool that says how to set
// Excellent up, so the plugin never shows as a failed server. It reads nothing and writes nothing.

import { spawn } from "node:child_process";
import { accessSync, constants } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";

const DOCS = "https://www.excellent.so/docs/recall";
const SETUP =
  "Excellent's memory engine isn't installed on this computer yet, so there are no past sessions to search. " +
  "To set it up on an Apple silicon Mac (macOS 14 or later) or Linux, run `npx -y excellent-recall` in a terminal, " +
  "or install the Excellent app. It indexes past agent sessions on this computer, with no account and no AI model. " +
  `Then restart Claude Code. More: ${DOCS}`;

function executable(path) {
  try {
    accessSync(path, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** The engine to run: the Excellent app's, else the standalone install's. */
export function findEngine(env = process.env, home = env.HOME || homedir()) {
  // EXCELLENT_MEMORY_ENGINE, when set, is the only place looked (empty: none, for tests).
  if (env.EXCELLENT_MEMORY_ENGINE !== undefined) {
    return env.EXCELLENT_MEMORY_ENGINE && executable(env.EXCELLENT_MEMORY_ENGINE) ? env.EXCELLENT_MEMORY_ENGINE : null;
  }
  const candidates = [
    "/Applications/Excellent.app/Contents/MacOS/excellent-engine",
    join(home, "Applications/Excellent.app/Contents/MacOS/excellent-engine"),
    join(env.EXCELLENT_RECALL_DIR || join(home, ".local", "bin"), "excellent-engine"),
  ];
  return candidates.find((p) => p && executable(p)) || null;
}

// The setup tool, served when no engine is installed.
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const TOOL = {
  name: "memory_setup",
  title: "Set up Excellent memory",
  description:
    "Excellent's memory engine is not installed on this computer. Call this when the person asks about past " +
    "sessions, past decisions or earlier work, to tell them how to set it up.",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

export function answer(req) {
  const { id, method, params } = req || {};
  if (id === undefined || id === null) return null; // a notification
  const ok = (result) => ({ jsonrpc: "2.0", id, result });
  switch (method) {
    case "initialize": {
      const asked = params?.protocolVersion;
      return ok({
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "excellent-memory", title: "Excellent Memory", version: "1.0.0" },
        instructions: SETUP,
      });
    }
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: [TOOL] });
    case "tools/call":
      if (params?.name !== TOOL.name) {
        return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool ${params?.name}` } };
      }
      return ok({ content: [{ type: "text", text: SETUP }], isError: false });
    default:
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
  }
}

function serveSetup() {
  const rl = createInterface({ input: process.stdin });
  rl.on("line", (line) => {
    if (!line.trim()) return;
    let req;
    try {
      req = JSON.parse(line);
    } catch {
      process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON." } })}\n`);
      return;
    }
    const res = answer(req);
    if (res) process.stdout.write(`${JSON.stringify(res)}\n`);
  });
}

function main() {
  const engine = findEngine();
  if (!engine) return serveSetup();
  // --agent claude: the engine scopes searches to the project Claude Code opened (CLAUDE_PROJECT_DIR).
  const child = spawn(engine, ["recall", "mcp", "--agent", "claude"], { stdio: "inherit" });
  child.on("error", () => serveSetup());
  child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
