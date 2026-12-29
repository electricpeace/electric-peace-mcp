import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const cli = fileURLToPath(new URL("../bin/cli.js", import.meta.url));

function run(lines, mock) {
  const dir = mkdtempSync(join(tmpdir(), "ep-mcp-"));
  try {
    const preload = join(dir, "mock.mjs");
    writeFileSync(preload, `
      const scenario = ${JSON.stringify(mock)};
      globalThis.fetch = async (url, options) => {
        if (url !== "https://electricpeace.xyz/mcp") throw new Error("Unexpected URL");
        const m = JSON.parse(options.body);
        if (scenario === "network") throw new Error("offline");
        if (scenario === "http") return new Response("unavailable", { status: 503 });
        if (!("id" in m)) return new Response(null, { status: 202 });
        const reply = { jsonrpc: "2.0", id: m.id, result: m.method === "initialize"
          ? { protocolVersion: "2025-06-18" }
          : { received: m, session: options.headers["Mcp-Session-Id"], protocol: options.headers["MCP-Protocol-Version"] } };
        if (scenario === "sse") {
          return new Response(["event: message", "data: " + JSON.stringify(reply), "", ""].join(String.fromCharCode(13, 10)), {
            headers: { "content-type": "text/event-stream", "mcp-session-id": "test-session" }
          });
        }
        return new Response(JSON.stringify(reply), {
          headers: { "content-type": "application/json", "mcp-session-id": "test-session" }
        });
      };
    `);
    const input = lines.map((l) => typeof l === "string" ? l : JSON.stringify(l)).join("\n") + "\n";
    const result = spawnSync(process.execPath, ["--import", pathToFileURL(preload).href, cli], {
      input, encoding: "utf8", timeout: 10000
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const init = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } };
const call = { jsonrpc: "2.0", id: 2, method: "tools/call", params: {
  name: "create_order", arguments: { product_id: "gif", customer_email: "buyer@example.com", prompt: "a neon fox DJ" }
} };

for (const mode of ["json", "sse"]) {
  test("forwards " + mode + " responses and preserves session and tool arguments", () => {
    const out = run([init, { jsonrpc: "2.0", method: "notifications/initialized" }, call], mode);
    assert.equal(out.length, 2);
    assert.equal(out[0].result.protocolVersion, "2025-06-18");
    assert.deepEqual(out[1].result.received, call);
    assert.equal(out[1].result.session, "test-session");
    assert.equal(out[1].result.protocol, "2025-06-18");
  });
}

test("returns JSON-RPC errors for invalid input and upstream failures", () => {
  const out = run(["not json", "null", call], "network");
  assert.deepEqual(out.map((m) => m.error.code), [-32700, -32600, -32603]);
  assert.match(run([call], "http")[0].error.message, /503/);
});

test("help and version work", () => {
  const help = spawnSync(process.execPath, [cli, "--help"], { encoding: "utf8" });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /electricpeace.xyz/);
  const ver = spawnSync(process.execPath, [cli, "--version"], { encoding: "utf8" });
  assert.equal(ver.stdout.trim(), "1.0.0");
});
