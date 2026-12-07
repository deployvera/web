import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/clientarea/settings/agent-access.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const m = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("snippets use the remote MCP endpoint exactly", () => {
  assert.equal(m.claudeCodeSnippet("dvp_X"), "claude mcp add --transport http deployvera 'https://mcp.deployvera.com/mcp' --header 'Authorization: Bearer dvp_X'");
  assert.equal(m.cursorSnippet("dvp_X"), JSON.stringify({ mcpServers: { deployvera: { url: "https://mcp.deployvera.com/mcp", headers: { Authorization: "Bearer dvp_X" } } } }, null, 2));
  assert.equal(m.codexSnippet("dvp_X"), 'export DEPLOYVERA_TOKEN="dvp_X"\n\n# ~/.codex/config.toml\n[mcp_servers.deployvera]\nurl = "https://mcp.deployvera.com/mcp"\nbearer_token_env_var = "DEPLOYVERA_TOKEN"');
  for (const fn of ["claudeCodeSnippet", "cursorSnippet", "codexSnippet"]) assert.ok(!m[fn]("t").includes("@deployvera/mcp"));
});

test("Internal settings default to its MCP host and emit custom connection details", () => {
  const url = "http://mcp.workspace.192.168.1.47.sslip.io/mcp";
  assert.equal(m.mcpUrlForPanel("http://workspace.192.168.1.47.sslip.io", true), url);
  assert.equal(m.mcpUrlForPanel("https://panel.ea.example.com", true), "https://mcp.ea.example.com/mcp");
  assert.equal(m.mcpUrlForPanel("https://panel.ea.example.com:8443", true), "https://mcp.ea.example.com/mcp");
  assert.equal(m.mcpUrlForPanel("https://panel.ea.example.com", true, "https://mcp.custom.example/mcp"), "https://mcp.custom.example/mcp");
  assert.equal(m.mcpUrlForPanel("https://panel.ea.example.com", true, "javascript:alert(1)"), "https://mcp.ea.example.com/mcp");
  assert.equal(m.mcpUrlForPanel("http://localhost:5173", true), "");
  assert.equal(m.mcpUrlForPanel("not a url", true), "");
  assert.notEqual(m.mcpUrlForPanel("https://panel.ea.example.com", true), m.MCP_URL);
  assert.equal(m.mcpUrlForPanel("http://workspace.example.com", false), m.MCP_URL);
  assert.equal(m.claudeCodeSnippet("dvp_X", url, "internal-workspace"), "claude mcp add --transport http internal-workspace 'http://mcp.workspace.192.168.1.47.sslip.io/mcp' --header 'Authorization: Bearer dvp_X'");
  assert.match(m.cursorSnippet("dvp_X", url, "internal-workspace"), /"internal-workspace"/);
  assert.match(m.codexSnippet("dvp_X", url, "internal-workspace"), /\[mcp_servers\.internal-workspace\]/);
  assert.equal(m.normalizeMcpUrl("javascript:alert(1)"), null);
  assert.equal(m.normalizeMcpUrl("https://user:pass@example.com/mcp"), null);
  assert.equal(m.validMcpName("internal-workspace"), true);
  assert.equal(m.validMcpName("internal; rm -rf"), false);
});

test("remote note exists in every locale", () => {
  assert.equal(m.agentCopy.tr.remoteNote, "Uzak sunucu: kurulum gerekmez, anahtar yalnız bu bağlantı başlığında kullanılır.");
  for (const lang of ["tr", "en", "de", "fr", "zh"]) assert.ok(m.agentCopy[lang].remoteNote.length > 10);
});

test("scopes always include read, in API order", () => {
  assert.deepEqual(m.normalizeScopes(["env", "deploy"]), ["read", "deploy", "env"]);
  assert.deepEqual(m.normalizeScopes([]), ["read"]);
});

test("labels and error codes map in every locale", () => {
  for (const lang of ["tr", "en", "de", "fr", "zh"]) {
    const c = m.agentCopy[lang];
    assert.deepEqual(Object.keys(c).sort(), Object.keys(m.agentCopy.tr).sort());
    for (const s of ["read", "deploy", "env"]) assert.notEqual(m.scopeLabel(s, c), s);
    for (const code of ["INVALID_NAME", "INVALID_SCOPES", "INVALID_EXPIRY", "TOKEN_LIMIT", "ADMIN_MFA_REQUIRED"]) assert.equal(m.agentErrorMessage(code, c), c[`err_${code}`]);
    assert.equal(m.agentErrorMessage("RATE_LIMITED", c), c.err_RATE_LIMITED);
    assert.equal(m.agentErrorMessage("WHATEVER", c), c.err_generic);
  }
  assert.equal(m.agentErrorMessage("TOKEN_LIMIT", m.agentCopy.tr), "En fazla 10 etkin anahtar olabilir.");
  assert.equal(m.scopeLabel("env", m.agentCopy.tr), "Ortam değişkenleri");
});

test("name validation", () => {
  assert.equal(m.validTokenName("  "), false);
  assert.equal(m.validTokenName("a".repeat(60)), true);
  assert.equal(m.validTokenName("a".repeat(61)), false);
});
