import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import ts from "typescript";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const compile = (path, jsx = false) =>
  ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: jsx ? ts.JsxEmit.ReactJSX : undefined },
  }).outputText;
const load = (path) => import(`data:text/javascript;base64,${Buffer.from(compile(path)).toString("base64")}`);

const model = await load("app/clientarea/veyra/model.ts");
const copyModule = await load("app/clientarea/veyra/copy.ts");

const run = (actions, state = model.initialChatState) => actions.reduce(model.chatReducer, state);
const last = (state) => state.messages[state.messages.length - 1];

// ------------------------------------------------------------------ reducer ---

test("a reply streams into the last assistant message and finishes", () => {
  const state = run([{ type: "send", text: "Durum ne?" }, { type: "text", text: "Hepsi " }, { type: "tool", active: true }, { type: "text", text: "yolunda." }, { type: "done" }]);
  assert.deepEqual(state.messages.map((m) => [m.role, m.text]), [["user", "Durum ne?"], ["assistant", "Hepsi yolunda."]]);
  assert.equal(state.phase, "done");
  assert.equal(state.toolActive, false);
  assert.equal(new Set(state.messages.map((m) => m.id)).size, 2);
});

test("the tool indicator shows while working and clears on the next text", () => {
  let state = run([{ type: "send", text: "x" }, { type: "tool", active: true }]);
  assert.equal(state.toolActive, true);
  assert.equal(state.phase, "waiting");
  state = run([{ type: "text", text: "a" }], state);
  assert.equal(state.toolActive, false);
  assert.equal(state.phase, "streaming");
});

test("tool end turns the indicator off; notices show only when known", () => {
  let state = run([{ type: "send", text: "x" }, { type: "tool", active: true }, { type: "tool", active: false }]);
  assert.equal(state.toolActive, false);
  state = run([{ type: "notice", code: "history_reset" }], state);
  assert.equal(last(state).notice, "history_reset");
  assert.equal(run([{ type: "notice", code: "unknown_code" }], state), state);
  assert.equal(run([{ type: "notice", code: "history_reset" }], model.initialChatState), model.initialChatState);
});

test("reducer never mutates previous states", () => {
  const frozen = (state) => Object.freeze({ ...state, messages: Object.freeze(state.messages.map((m) => Object.freeze({ ...m }))) });
  let state = frozen(run([{ type: "send", text: "a" }]));
  for (const action of [{ type: "text", text: "b" }, { type: "fail", kind: "network" }]) {
    const before = JSON.stringify(state);
    const next = model.chatReducer(state, action);
    assert.equal(JSON.stringify(state), before);
    assert.notEqual(next, state);
    state = frozen(next);
  }
});

test("errors attach to the reply and keep the text received so far", () => {
  const state = run([{ type: "send", text: "x" }, { type: "text", text: "yarım" }, { type: "fail", kind: "rateLimited", retryAfterSeconds: 20 }]);
  assert.deepEqual({ text: last(state).text, error: last(state).error, wait: last(state).retryAfterSeconds }, { text: "yarım", error: "rateLimited", wait: 20 });
  assert.equal(state.phase, "error");
  // Sonradan gelen done/text durumu bozmaz.
  assert.equal(run([{ type: "done" }, { type: "text", text: "geç" }], state), state);
});

test("stop marks the reply and ignores late events", () => {
  const state = run([{ type: "send", text: "x" }, { type: "text", text: "a" }, { type: "stop" }]);
  assert.equal(last(state).stopped, true);
  assert.equal(state.phase, "stopped");
  assert.equal(run([{ type: "text", text: "b" }, { type: "fail", kind: "network" }], state), state);
});

test("sending is blocked while busy and allowed again afterwards", () => {
  const busy = run([{ type: "send", text: "a" }]);
  assert.equal(model.isBusy(busy), true);
  assert.equal(model.chatReducer(busy, { type: "send", text: "b" }), busy);
  const again = run([{ type: "done" }, { type: "send", text: "b" }], busy);
  assert.equal(again.messages.length, 4);
  assert.equal(new Set(again.messages.map((m) => m.id)).size, 4);
});

test("history is bounded and reset clears everything", () => {
  let state = model.initialChatState;
  for (let i = 0; i < model.MAX_KEPT_MESSAGES; i += 1) state = run([{ type: "send", text: `q${i}` }, { type: "done" }], state);
  assert.equal(state.messages.length, model.MAX_KEPT_MESSAGES);
  assert.equal(state.messages.at(-2).text, `q${model.MAX_KEPT_MESSAGES - 1}`);
  assert.deepEqual(run([{ type: "reset" }], state), model.initialChatState);
});

// ------------------------------------------------------------------- limits ---

test("draft limit is 2000 characters after trimming", () => {
  assert.deepEqual(model.checkDraft("   \n "), { ok: false, problem: "empty" });
  assert.deepEqual(model.checkDraft("  merhaba \n"), { ok: true, text: "merhaba" });
  assert.equal(model.checkDraft("a".repeat(2000)).ok, true);
  assert.deepEqual(model.checkDraft("a".repeat(2001)), { ok: false, problem: "tooLong" });
  assert.equal(model.checkDraft(` ${"a".repeat(2000)} `).ok, true);
});

test("conversation ids are uuid v4 with and without randomUUID", () => {
  assert.equal(model.isUuid(model.newConversationId()), true);
  const bytes = Uint8Array.from({ length: 16 }, (_, i) => i * 17);
  const insecure = { getRandomValues: (array) => { array.set(bytes); return array; } };
  const id = model.newConversationId(insecure);
  assert.equal(model.isUuid(id), true);
  assert.equal(id, "00112233-4455-4677-8899-aabbccddeeff");
  assert.equal(model.newConversationId({ randomUUID: () => "fixed", getRandomValues: insecure.getRandomValues }), "fixed");
  assert.notEqual(model.newConversationId(), model.newConversationId());
});

// ------------------------------------------------------------- safe text/XSS ---

const text = (lines) => lines.map((line) => line.map((part) => (part.code ? `[${part.value}]` : part.value)).join(""));

test("safe text keeps line breaks and `code` spans only", () => {
  assert.deepEqual(text(model.formatSafeText("a `b` c\r\nikinci `x`\n\nson")), ["a [b] c", "ikinci [x]", "", "son"]);
  assert.deepEqual(text(model.formatSafeText("kapanmamış `kod")), ["kapanmamış `kod"]);
  assert.deepEqual(text(model.formatSafeText("boş `` çift ve `ok`")), ["boş `` çift ve [ok]"]);
  assert.deepEqual(text(model.formatSafeText("")), [""]);
});

const PAYLOADS = [
  `<img src=x onerror="window.__xss=1">`,
  `<script>window.__xss=1</script>`,
  `[x](javascript:alert(1)) **bold** _it_ # h1`,
  `<a href="javascript:alert(1)">tıkla</a>`,
  "`<svg onload=alert(1)>` ve <b>kalın</b>",
];

test("markup in messages stays literal text in the formatter", () => {
  for (const payload of PAYLOADS) {
    const joined = model.formatSafeText(payload).flat().map((part) => part.value).join("");
    assert.equal(joined, payload.replaceAll("`", ""));
  }
});

// Gerçek bileşeni sunucu tarafında çizip HTML'in kaçışlandığını kanıtlar.
const scratch = join(root, "node_modules", ".cache", `veyra-chat-test-${process.pid}`);
after(() => rmSync(scratch, { recursive: true, force: true }));

test("rendered message text escapes every payload and creates no elements besides <code>", async () => {
  mkdirSync(scratch, { recursive: true });
  writeFileSync(join(scratch, "model.mjs"), compile("app/clientarea/veyra/model.ts"));
  writeFileSync(join(scratch, "message-text.mjs"), compile("app/clientarea/veyra/message-text.tsx", true).replace('from "./model"', 'from "./model.mjs"'));
  const { MessageText } = await import(join(scratch, "message-text.mjs"));
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");

  for (const payload of PAYLOADS) {
    const html = renderToStaticMarkup(createElement(MessageText, { text: payload }));
    assert.doesNotMatch(html, /<(img|script|svg|a|b)[\s>]/i, payload);
    // Gerçek etiketlerin tek özniteliği class'tır; kaçışlanmış metin etiket sayılmaz.
    for (const [, , attrs] of html.matchAll(/<(\w+)([^>]*)>/g)) assert.match(attrs, /^(\sclass="[^"]*")?$/, payload);
    assert.match(html, /&lt;|\[x\]\(javascript|# h1/, payload);
    const tags = [...html.matchAll(/<\/?([a-z0-9]+)/gi)].map((match) => match[1]).filter((tag, i, all) => all.indexOf(tag) === i);
    assert.deepEqual(tags.filter((tag) => !["span", "code"].includes(tag)), [], payload);
  }
  assert.match(renderToStaticMarkup(createElement(MessageText, { text: "a `<b>` b\nc" })), /<code[^>]*>&lt;b&gt;<\/code>/);
});

// ---------------------------------------------------------------------- copy ---

const LANGS = ["tr", "en", "de", "fr", "zh"];

test("all five languages carry the same non-empty keys and placeholders", () => {
  const reference = copyModule.veyraChatCopy("tr");
  for (const lang of LANGS) {
    const copy = copyModule.veyraChatCopy(lang);
    assert.deepEqual(Object.keys(copy).sort(), Object.keys(reference).sort(), lang);
    for (const [key, value] of Object.entries(copy)) {
      assert.ok(value.trim() !== "", `${lang}.${key}`);
      assert.deepEqual([...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort(), [...reference[key].matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort(), `${lang}.${key} placeholders`);
    }
  }
  assert.equal(copyModule.veyraChatCopy("tr").privacy, "Sohbetiniz eğitim için saklanmıyor.");
});

test("every error kind has localized text in every language, without raw codes", () => {
  const kinds = ["disabled", "rateLimited", "busy", "unavailable", "network", "forbidden", "session", "tooLong", "truncated", "interrupted", "generic"];
  for (const lang of LANGS) {
    const copy = copyModule.veyraChatCopy(lang);
    const seen = kinds.map((kind) => copyModule.errorText(copy, kind));
    seen.forEach((message) => assert.doesNotMatch(message, /veyra_|rate_limited|llm_|HTTP|\d{3}/, `${lang}: ${message}`));
    assert.ok(new Set(seen).size >= 9, `${lang} messages are distinct enough`);
    assert.match(copyModule.errorText(copy, "rateLimited", 42), /42/, lang);
    assert.equal(copyModule.errorText(copy, "rateLimited"), copy.errRateLimited);
    assert.equal(copyModule.errorText(copy, "network", 42), copy.errNetwork);
  }
});

test("live-region text is one stable sentence while streaming, then the reply", () => {
  const c = copyModule.veyraChatCopy("tr");
  const working = run([{ type: "send", text: "x" }]);
  const streaming = run([{ type: "text", text: "a" }], working);
  assert.equal(copyModule.statusAnnouncement(c, working), c.thinking);
  assert.equal(copyModule.statusAnnouncement(c, streaming), c.thinking);
  assert.equal(copyModule.statusAnnouncement(c, run([{ type: "tool", active: true }], working)), c.working);
  assert.equal(copyModule.statusAnnouncement(c, run([{ type: "text", text: "b" }, { type: "done" }], streaming)), "Veyra yanıtladı: ab");
  assert.equal(copyModule.statusAnnouncement(c, run([{ type: "stop" }], streaming)), c.stopped);
  assert.equal(copyModule.statusAnnouncement(c, run([{ type: "fail", kind: "network" }], streaming)), c.errNetwork);
  assert.equal(copyModule.statusAnnouncement(c, model.initialChatState), "");
  const long = run([{ type: "send", text: "x" }, { type: "text", text: "u".repeat(5000) }, { type: "done" }]);
  assert.ok(copyModule.statusAnnouncement(c, long).length < 700);
});

// ------------------------------------------------------- privacy by source ---

const FEATURE_FILES = readdirSync(join(root, "app/clientarea/veyra")).map((file) => `app/clientarea/veyra/${file}`);
const ASK_SECTION = (() => {
  const client = read("app/api/client.ts");
  const start = client.indexOf("export type AskVeyraInput");
  const end = client.indexOf("export function startAutoRefresh", start);
  assert.ok(start > 0 && end > start, "askVeyra section found");
  return client.slice(start, end);
})();

test("the chat never writes to storage, URLs, cookies or the console, and never injects raw HTML", () => {
  const sources = [...FEATURE_FILES.map((file) => [file, read(file)]), ["app/api/assistant-stream.ts", read("app/api/assistant-stream.ts")], ["askVeyra in client.ts", ASK_SECTION]];
  assert.ok(FEATURE_FILES.length >= 7);
  for (const [name, source] of sources) {
    const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    assert.doesNotMatch(code, /dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/, name);
    assert.doesNotMatch(code, /localStorage|sessionStorage|indexedDB|document\.cookie|caches\.|BroadcastChannel/, name);
    assert.doesNotMatch(code, /console\.|history\.(push|replace)State|location\.(href|search|hash)\s*=|navigate\(|URLSearchParams|searchParams/, name);
  }
});

test("the ask request sends exactly the contract fields", () => {
  assert.match(ASK_SECTION, /JSON\.stringify\(\{ message, conversationId, locale \}\)/);
  assert.match(ASK_SECTION, /`\$\{BASE_URL\}\/assistant\/ask`/);
  assert.doesNotMatch(ASK_SECTION, /focusProjectId|userId|role/);
});
