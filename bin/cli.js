#!/usr/bin/env node
import { createInterface } from "node:readline";
import { readFileSync } from "node:fs";

const ENDPOINT = "https://electricpeace.xyz/mcp";
const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("electric-peace-mcp\n\nStdio MCP server that forwards requests to " + ENDPOINT + ".\nNo API key is required. Docs: https://electricpeace.xyz/agents\n\nUsage:\n  npx -y github:electricpeace/electric-peace-mcp\n\nOptions:\n  -h, --help     Show this help\n  -v, --version  Show the version");
  process.exit(0);
}
if (args.includes("--version") || args.includes("-v")) {
  console.log(version);
  process.exit(0);
}
if (args.length) {
  console.error("Unknown argument. Run electric-peace-mcp --help for usage.");
  process.exit(1);
}

let sessionId;
let protocolVersion;

function write(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}

function requests(message) {
  return (Array.isArray(message) ? message : [message]).filter(
    (m) => m && typeof m === "object" && !Array.isArray(m) && "method" in m && "id" in m
  );
}

function fail(message, text, code = -32603) {
  for (const req of requests(message)) {
    write({ jsonrpc: "2.0", id: req.id ?? null, error: { code, message: text } });
  }
}

function parseSSE(text) {
  const out = [];
  for (const event of text.replace(/\r\n/g, "\n").split(/\n\n/)) {
    const data = event
      .split("\n")
      .filter((line) => line === "data" || line.startsWith("data:"))
      .map((line) => line.slice(5).replace(/^ /, ""))
      .join("\n");
    if (data) out.push(JSON.parse(data));
  }
  return out;
}

async function forward(message) {
  if (message === null || typeof message !== "object" || (Array.isArray(message) && message.length === 0)) {
    write({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } });
    return;
  }
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "User-Agent": "electric-peace-mcp/" + version
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;
  if (protocolVersion) headers["MCP-Protocol-Version"] = protocolVersion;

  try {
    // Never retry automatically: a repeated create_order request could create another order.
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify(message),
      redirect: "error",
      signal: AbortSignal.timeout(60000)
    });
    const newSession = response.headers.get("mcp-session-id");
    if (newSession) sessionId = newSession;
    const text = await response.text();

    let replies = [];
    if (text.trim()) {
      try {
        const type = response.headers.get("content-type") || "";
        const parsed = type.includes("text/event-stream") ? parseSSE(text) : [JSON.parse(text)];
        replies = parsed.flat();
      } catch {
        if (response.ok) {
          fail(message, "Electric Peace returned an unreadable response. Check any order before retrying.");
          return;
        }
      }
    }

    for (const reply of replies) {
      if (message.method === "initialize" && reply?.result?.protocolVersion) {
        protocolVersion = reply.result.protocolVersion;
      }
      write(reply);
    }

    if (!response.ok && replies.length === 0) {
      fail(message, "Electric Peace returned HTTP " + response.status + ".");
      console.error("Electric Peace returned HTTP " + response.status + ".");
    } else if (response.ok && replies.length === 0 && requests(message).length) {
      fail(message, "Electric Peace returned no response. Check any order before retrying.");
    }
  } catch (error) {
    const detail = error?.name === "TimeoutError" ? "request timed out" : "could not reach the server";
    const ordering = (Array.isArray(message) ? message : [message]).some(
      (m) => m?.method === "tools/call" && m?.params?.name === "create_order"
    );
    const text = "Electric Peace: " + detail + "." +
      (ordering ? " An order may have been created; check before retrying." : "");
    fail(message, text);
    if (!requests(message).length) console.error(text);
  }
}

// Preserve message order by forwarding one message at a time.
let queue = Promise.resolve();
const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    queue = queue.then(() => write({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }));
    return;
  }
  queue = queue.then(() => forward(message));
});

process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));
