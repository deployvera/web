import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../../app/api/assistant-stream.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const stream = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

const wire = (event) => (event?.type === "text" ? { ...event, type: "text_delta" } : event);
const frame = (event) => `data: ${JSON.stringify(wire(event))}\n\n`;
const SAMPLE = frame({ type: "text", text: "Merhaba" }) + frame({ type: "tool_start", id: "1", name: "list_projects", projectName: "Mağaza" }) + frame({ type: "text", text: " dünya" }) + frame({ type: "done" });
const SAMPLE_EVENTS = [
  { type: "text", text: "Merhaba" },
  { type: "tool", active: true },
  { type: "text", text: " dünya" },
  { type: "done" },
];

function parseAll(chunks) {
  const parser = stream.createSseParser();
  return [...chunks.flatMap((chunk) => parser.push(chunk)), ...parser.end()];
}

test("single and multiple events in one chunk", () => {
  assert.deepEqual(parseAll([SAMPLE]), SAMPLE_EVENTS);
});

test("every possible chunk boundary yields the same events", () => {
  for (let cut = 0; cut <= SAMPLE.length; cut += 1) {
    assert.deepEqual(parseAll([SAMPLE.slice(0, cut), SAMPLE.slice(cut)]), SAMPLE_EVENTS, `cut at ${cut}`);
  }
  assert.deepEqual(parseAll([...SAMPLE]), SAMPLE_EVENTS, "one character at a time");
});

test("CRLF and lone CR line endings, including a CR at the end of a chunk", () => {
  const crlf = SAMPLE.replaceAll("\n", "\r\n");
  assert.deepEqual(parseAll([crlf]), SAMPLE_EVENTS);
  for (let cut = 0; cut <= crlf.length; cut += 1) {
    assert.deepEqual(parseAll([crlf.slice(0, cut), crlf.slice(cut)]), SAMPLE_EVENTS, `crlf cut at ${cut}`);
  }
  assert.deepEqual(parseAll([SAMPLE.replaceAll("\n", "\r")]), SAMPLE_EVENTS);
});

test("data without a space, comments, other fields and multi-line data", () => {
  const events = parseAll([
    ': ping\n\n',
    'event: message\nid: 7\nretry: 1000\ndata:{"type":"text_delta","text":"a"}\n\n',
    'data: {"type":"text_delta",\ndata: "text":"b"}\n\n',
  ]);
  assert.deepEqual(events, [{ type: "text", text: "a" }, { type: "text", text: "b" }]);
});

test("unknown event types and shapes are ignored", () => {
  const events = parseAll([
    frame({ type: "action_proposed", action: { id: "x" } }),
    frame({ type: "done", stopReason: "end_turn", turnId: "t-1" }),
    'data: {"type":"text","text":"yanlış ad"}\n\n',
    frame({ type: "tool_status" }),
    frame({ type: "mystery" }),
    frame({ nope: true }),
    frame([1, 2]),
    frame("text"),
    frame(null),
    frame({ type: "text_delta", text: 5 }),
    frame({ type: "text_delta", text: "" }),
    frame({ type: "notice" }),
  ]);
  assert.deepEqual(events, [{ type: "done" }]);
});

test("Veyra's own event names map to client events; tool details are dropped", () => {
  assert.deepEqual(parseAll([frame({ type: "text_delta", text: "hi" })]), [{ type: "text", text: "hi" }]);
  const events = parseAll([
    `data: ${JSON.stringify({ type: "tool_start", id: "1", name: "get_logs", projectName: "gizli-proje" })}\n\n`,
    `data: ${JSON.stringify({ type: "tool_end", id: "1", name: "get_logs", ok: false })}\n\n`,
    `data: ${JSON.stringify({ type: "notice", code: "history_reset" })}\n\n`,
  ]);
  assert.deepEqual(events, [{ type: "tool", active: true }, { type: "tool", active: false }, { type: "notice", code: "history_reset" }]);
  assert.doesNotMatch(JSON.stringify(events), /get_logs|gizli-proje/);
});

test("error events keep only a short code", () => {
  assert.deepEqual(parseAll([frame({ type: "error", code: "rate_limited" })]), [{ type: "error", code: "rate_limited" }]);
  assert.deepEqual(parseAll([frame({ type: "error" })]), [{ type: "error", code: "" }]);
  const long = parseAll([frame({ type: "error", code: "x".repeat(500) })]);
  assert.equal(long[0].code.length, 64);
});

test("malformed JSON is skipped and later events still arrive", () => {
  const events = parseAll([
    "data: {not json\n\n",
    frame({ type: "text", text: "ok" }),
    "data: \n\n",
    "data: {\"type\":\"text\",\"text\":\"cut\n\n",
    frame({ type: "done" }),
  ]);
  assert.deepEqual(events, [{ type: "text", text: "ok" }, { type: "done" }]);
});

test("an unterminated final event is delivered on end(), an empty tail is not", () => {
  assert.deepEqual(parseAll(['data: {"type":"done"}']), [{ type: "done" }]);
  assert.deepEqual(parseAll(['data: {"type":"done"}\n']), [{ type: "done" }]);
  assert.deepEqual(parseAll(["\n\n\n"]), []);
});

test("an event larger than the limit aborts the stream instead of growing memory", () => {
  const parser = stream.createSseParser();
  assert.throws(() => parser.push(`data: ${"x".repeat(stream.MAX_EVENT_CHARS + 1)}`), (error) => error.name === "VeyraStreamError");
});

const encoder = new TextEncoder();
function bodyOf(chunks, failure) {
  let index = 0;
  return new ReadableStream({
    pull(controller) {
      if (index < chunks.length) controller.enqueue(chunks[index++]);
      else if (failure) controller.error(failure);
      else controller.close();
    },
  });
}

test("readVeyraStream decodes multi-byte characters split across chunks", () => {
  const bytes = encoder.encode(frame({ type: "text", text: "Şükrü ✓ 日本語 😀" }) + frame({ type: "done" }));
  const chunks = Array.from(bytes, (byte) => Uint8Array.of(byte));
  const seen = [];
  return stream.readVeyraStream(bodyOf(chunks), (event) => seen.push(event)).then((outcome) => {
    assert.deepEqual(seen, [{ type: "text", text: "Şükrü ✓ 日本語 😀" }, { type: "done" }]);
    assert.deepEqual(outcome, { completed: true });
  });
});

test("readVeyraStream stops at done and reports an unfinished stream", async () => {
  const seen = [];
  const finished = await stream.readVeyraStream(bodyOf([encoder.encode(SAMPLE + frame({ type: "text", text: "late" }))]), (e) => seen.push(e));
  assert.deepEqual(seen, SAMPLE_EVENTS);
  assert.equal(finished.completed, true);

  const cutSeen = [];
  const cut = await stream.readVeyraStream(bodyOf([encoder.encode(frame({ type: "text", text: "yarım" }))]), (e) => cutSeen.push(e));
  assert.deepEqual(cutSeen, [{ type: "text", text: "yarım" }]);
  assert.equal(cut.completed, false);
});

test("readVeyraStream propagates a broken connection", async () => {
  await assert.rejects(stream.readVeyraStream(bodyOf([encoder.encode(frame({ type: "text", text: "a" }))], new TypeError("network error")), () => {}), TypeError);
});

test("error code and HTTP status map to user-facing kinds", () => {
  assert.equal(stream.errorKindFromCode("veyra_disabled"), "disabled");
  assert.equal(stream.errorKindFromCode("veyra_unavailable"), "unavailable");
  assert.equal(stream.errorKindFromCode("llm_unavailable"), "unavailable");
  assert.equal(stream.errorKindFromCode("rate_limited"), "rateLimited");
  assert.equal(stream.errorKindFromCode("RATE_LIMITED"), "rateLimited");
  assert.equal(stream.errorKindFromCode("llm_rate_limited"), "rateLimited");
  assert.equal(stream.errorKindFromCode("busy"), "busy");
  assert.equal(stream.errorKindFromCode("conversation_busy"), "busy");
  assert.equal(stream.errorKindFromCode("response_truncated"), "truncated");
  assert.equal(stream.errorKindFromCode("internal"), "generic");
  assert.equal(stream.errorKindFromCode(undefined), "generic");

  assert.equal(stream.errorKindFromHttp(503, "veyra_disabled"), "disabled");
  assert.equal(stream.errorKindFromHttp(429), "rateLimited");
  assert.equal(stream.errorKindFromHttp(502, "veyra_unavailable"), "unavailable");
  assert.equal(stream.errorKindFromHttp(502), "unavailable");
  assert.equal(stream.errorKindFromHttp(504), "unavailable");
  assert.equal(stream.errorKindFromHttp(503), "unavailable");
  assert.equal(stream.errorKindFromHttp(403), "forbidden");
  assert.equal(stream.errorKindFromHttp(409, "conversation_busy"), "busy");
  assert.equal(stream.errorKindFromHttp(409), "busy");
  assert.equal(stream.errorKindFromHttp(401), "session");
  assert.equal(stream.errorKindFromHttp(500), "generic");
  assert.equal(stream.errorKindFromHttp(429, "veyra_disabled"), "disabled");
});

test("Retry-After accepts positive seconds only", () => {
  assert.equal(stream.parseRetryAfter("30"), 30);
  assert.equal(stream.parseRetryAfter(" 7 "), 7);
  assert.equal(stream.parseRetryAfter("0"), undefined);
  assert.equal(stream.parseRetryAfter("-5"), undefined);
  assert.equal(stream.parseRetryAfter("Wed, 21 Oct 2026 07:28:00 GMT"), undefined);
  assert.equal(stream.parseRetryAfter("99999999999"), undefined);
  assert.equal(stream.parseRetryAfter(null), undefined);
});

test("wait time prefers the header and falls back to the host-api body field", () => {
  assert.equal(stream.retryAfterSeconds("12", 99), 12);
  assert.equal(stream.retryAfterSeconds(null, 37), 37);
  assert.equal(stream.retryAfterSeconds(null, "37"), undefined);
  assert.equal(stream.retryAfterSeconds(null, 0), undefined);
  assert.equal(stream.retryAfterSeconds(null, 1.5), undefined);
  assert.equal(stream.retryAfterSeconds(undefined, undefined), undefined);
});

test("VeyraAskError carries the kind and wait time but no message text", () => {
  const error = new stream.VeyraAskError("rateLimited", 12);
  assert.equal(error.kind, "rateLimited");
  assert.equal(error.retryAfterSeconds, 12);
  assert.equal(error.message, "veyra_rateLimited");
});

// ------------------------------------------------------------ action_proposed ---

const ID_A = "3f0c2d8e-5b1a-4c7e-9d2f-1a2b3c4d5e6f";
const ID_B = "7a1b9c3d-2e4f-4a6b-8c0d-9e8f7a6b5c4d";
const ID_ACTION = "0b9d8c7e-6f5a-4b3c-a2d1-0e9f8a7b6c5d";
const proposal = (overrides = {}) => ({
  type: "action_proposed",
  action: {
    id: ID_ACTION,
    kind: "deploy",
    projects: [{ id: ID_A, name: "atlas-api" }],
    reason: "Son commit yayında değil.",
    expiresAt: "2026-12-01T12:10:00.000Z",
    ...overrides,
  },
});

test("a valid action_proposed event becomes an action event", () => {
  const event = stream.toVeyraEvent(proposal());
  assert.deepEqual(event, {
    type: "action",
    action: { id: ID_ACTION, kind: "deploy", projects: [{ id: ID_A, name: "atlas-api" }], reason: "Son commit yayında değil.", expiresAt: "2026-12-01T12:10:00.000Z" },
  });
  assert.deepEqual(parseAll([frame(proposal())]), [event]);
});

test("action_proposed arrives between text deltas and keeps order", () => {
  const events = parseAll([frame({ type: "text", text: "a" }) + frame(proposal()) + frame({ type: "text", text: "b" }) + frame({ type: "done" })]);
  assert.deepEqual(events.map((e) => e.type), ["text", "action", "text", "done"]);
});

test("ten projects are accepted and duplicate project ids collapse to one", () => {
  const ten = Array.from({ length: 10 }, (_, i) => ({ id: `3f0c2d8e-5b1a-4c7e-9d2f-1a2b3c4d5e${String(i).padStart(2, "0")}`, name: `p${i}` }));
  assert.equal(stream.toVeyraEvent(proposal({ projects: ten })).action.projects.length, 10);
  const dup = stream.toVeyraEvent(proposal({ projects: [{ id: ID_A, name: "a" }, { id: ID_A.toUpperCase(), name: "a2" }, { id: ID_B, name: "b" }] }));
  assert.deepEqual(dup.action.projects.map((p) => p.id), [ID_A, ID_B]);
});

test("malformed action_proposed events are rejected", () => {
  const eleven = Array.from({ length: 11 }, (_, i) => ({ id: `3f0c2d8e-5b1a-4c7e-9d2f-1a2b3c4d5e${String(i).padStart(2, "0")}`, name: `p${i}` }));
  const bad = [
    proposal({ id: "not-a-uuid" }),
    proposal({ projects: [{ id: "123", name: "x" }] }),
    proposal({ projects: [] }),
    proposal({ projects: eleven }),
    proposal({ projects: "atlas" }),
    proposal({ projects: [{ id: ID_A, name: "" }] }),
    proposal({ projects: [{ id: ID_A, name: "x".repeat(121) }] }),
    proposal({ projects: [{ id: ID_A }] }),
    proposal({ kind: "delete" }),
    proposal({ kind: undefined }),
    proposal({ reason: "x".repeat(301) }),
    proposal({ reason: 5 }),
    proposal({ expiresAt: "yarın" }),
    proposal({ expiresAt: undefined }),
    { type: "action_proposed" },
    { type: "action_proposed", action: [] },
    { type: "action_proposed", action: null },
  ];
  for (const event of bad) assert.equal(stream.toVeyraEvent(event), null, JSON.stringify(event).slice(0, 80));
  assert.equal(stream.toVeyraEvent(proposal({ reason: "x".repeat(300) })).type, "action");
});
