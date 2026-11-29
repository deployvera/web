import assert from "node:assert/strict";
import test from "node:test";
import { AI_ASSISTANT_SOURCES, aiAssistantFor } from "../../app/marketing/ai-referrers.ts";

test("assistant hosts map to a stable source slug and display label", () => {
  const cases = [
    ["chatgpt.com", "chatgpt", "ChatGPT"],
    ["chat.openai.com", "chatgpt", "ChatGPT"],
    ["www.perplexity.ai", "perplexity", "Perplexity"],
    ["claude.ai", "claude", "Claude"],
    ["l.meta.ai", "meta-ai", "Meta AI"],
    ["www.meta.ai", "meta-ai", "Meta AI"],
    ["grok.com", "grok", "Grok"],
    ["x.ai", "grok", "Grok"],
    ["gemini.google.com", "gemini", "Gemini"],
    ["copilot.microsoft.com", "copilot", "Copilot"],
    ["chat.deepseek.com", "deepseek", "DeepSeek"],
  ];
  for (const [host, source, label] of cases) {
    assert.deepEqual(aiAssistantFor(host), { source, label }, host);
  }
});

test("already stored values resolve too: slugs, raw hosts, any casing", () => {
  assert.deepEqual(aiAssistantFor("meta-ai"), { source: "meta-ai", label: "Meta AI" });
  assert.deepEqual(aiAssistantFor(" L.META.AI "), { source: "meta-ai", label: "Meta AI" });
  assert.deepEqual(aiAssistantFor("claude"), { source: "claude", label: "Claude" });
  assert.deepEqual(aiAssistantFor("grok"), { source: "grok", label: "Grok" });
});

test("look-alikes and ordinary sites are not assistants", () => {
  for (const value of ["ngrok.io", "notmeta.ai", "meta.ai.example.com", "google.com", "www.google.com", "x.com", "microsoft.com", "openai.com.evil.test", "", null, undefined, "direct"]) {
    assert.equal(aiAssistantFor(value), null, String(value));
  }
});

test("every slug has exactly one label", () => {
  const labels = new Map();
  for (const { source, label } of AI_ASSISTANT_SOURCES) {
    assert.ok(/^[a-z0-9-]+$/.test(source));
    assert.equal(labels.get(source) ?? label, label);
    labels.set(source, label);
  }
});

test("free-text self-reported source finds the assistant by whole word", async () => {
  const { aiAssistantInText } = await import("../../app/marketing/ai-referrers.ts");
  assert.equal(aiAssistantInText("Claude")?.label, "Claude");
  assert.equal(aiAssistantInText("claude'dan buldum")?.label, "Claude");
  assert.equal(aiAssistantInText("Meta AI önerdi")?.label, "Meta AI");
  assert.equal(aiAssistantInText("l.meta.ai")?.label, "Meta AI");
  assert.equal(aiAssistantInText("Grok tavsiye etti")?.label, "Grok");
  for (const text of ["claudette", "bir arkadaş", "", null, undefined]) assert.equal(aiAssistantInText(text), null, String(text));
});
