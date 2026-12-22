import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contrast, findJson, formatLine, markSegments, MAX_LINE_CHARS, parseAnsi, readable, toRows } from "../../app/clientarea/deployments/log-format.ts";
import { sanitizeLogForDisplay, stripLogControls } from "../../app/clientarea/deployments/log-text.ts";

const E = "\u001B";
const text = (segments) => segments.map((s) => s.text).join("");
const classOf = (segments, value) => segments.find((s) => s.text === value)?.cls;
const styleOf = (segments, value) => segments.find((s) => s.text === value)?.style;

test("ANSI: 16, bright, 256, truecolor, attributes and reset", () => {
  const { segments, state } = parseAnsi(`${E}[31ma${E}[92mb${E}[38;5;4mc${E}[38;2;10;20;30md${E}[38:2::1:2:3me${E}[0m${E}[1;3;4;2mf${E}[mg`);
  assert.equal(text(segments), "abcdefg");
  assert.equal(styleOf(segments, "a").color, "var(--log-ansi-1)");
  assert.equal(styleOf(segments, "b").color, "var(--log-ansi-10)");
  assert.equal(styleOf(segments, "c").color, "var(--log-ansi-4)");
  assert.match(styleOf(segments, "d").color, /^light-dark\(rgb\(10, 20, 30\), rgb\(/);
  assert.match(styleOf(segments, "e").color, /^light-dark\(/);
  assert.equal(classOf(segments, "f"), "font-bold italic underline font-light log-debug");
  assert.equal(styleOf(segments, "g"), undefined);
  assert.deepEqual(state, {});
});

test("ANSI: out of range colour values never reach a style", () => {
  const { segments } = parseAnsi(`${E}[38;2;999;0;0mx${E}[38;5;300my`);
  assert.ok(segments.every((s) => !s.style));
});

test("ANSI: background pairs stay readable", () => {
  const { segments } = parseAnsi(`${E}[30;40mx${E}[0m${E}[7my`);
  const rgb = (v) => v.match(/\d+/g).map(Number);
  const x = styleOf(segments, "x");
  assert.ok(contrast(rgb(x.color), rgb(x.backgroundColor)) >= 4.5);
  assert.equal(classOf(segments, "y"), "log-inverse");
  for (const bg of [[0, 0, 0], [120, 120, 120], [255, 255, 255]]) assert.ok(contrast(readable(bg, bg), bg) >= 4.5);
});

test("colour state carries to following lines until reset", () => {
  const rows = toRows(`${E}[31mfirst\nsecond${E}[0m\nthird`);
  assert.equal(styleOf(formatLine(rows[1].raw, "auto", JSON.parse(rows[1].state)), "second").color, "var(--log-ansi-1)");
  assert.equal(rows[2].state, "");
  assert.deepEqual(rows.map((r) => r.plain), ["first", "second", "third"]);
});

test("other, split and unterminated escape sequences are removed", () => {
  const raw = `a${E}[2K${E}[1;1Hb${E}]0;title\u0007c${E}]8;;https://x.invalid${E}\\d${E}]8;;${E}\\e${E}(Bf${E}[3`;
  assert.equal(sanitizeLogForDisplay(raw), "abcdef");
  assert.equal(sanitizeLogForDisplay(`ok ${E}]0;never ends\nnext`), "ok \nnext");
  assert.equal(sanitizeLogForDisplay(`x${E}`), "x");
});

test("copy and download text is plain while the display keeps colours", () => {
  const raw = `${E}[31mred${E}[0m {"a":1}`;
  assert.equal(stripLogControls(raw), 'red {"a":1}');
  assert.equal(sanitizeLogForDisplay(raw), raw);
});

test("JSON with a timestamp prefix and nesting", () => {
  const line = '2026-12-22T10:00:00Z ERROR [api] {"msg":"x \\" y","n":-1.5e3,"ok":true,"deep":{"list":[null]}}';
  const segments = formatLine(line, "auto");
  assert.equal(text(segments), line);
  assert.match(classOf(segments, "ERROR"), /log-error/);
  assert.equal(classOf(segments, '"msg"'), "log-key");
  assert.equal(classOf(segments, '"x \\" y"'), "log-str");
  assert.equal(classOf(segments, "-1.5e3"), "log-num");
  assert.equal(classOf(segments, "true"), "log-bool");
  assert.equal(classOf(segments, "null"), "log-bool");
});

test("malformed JSON is not treated as JSON automatically, but the JSON option colours it", () => {
  const line = '{"a": 1, oops';
  assert.equal(findJson(line), -1);
  assert.ok(formatLine(line, "auto").every((s) => !s.cls));
  assert.equal(classOf(formatLine(line, "json"), '"a"'), "log-key");
});

test("XML tags and attributes; script tags stay text", () => {
  const segments = formatLine('<user id="7" active>Ada</user>', "auto");
  assert.equal(classOf(segments, "user"), "log-tag");
  assert.equal(classOf(segments, "id"), "log-attr");
  assert.equal(classOf(segments, '"7"'), "log-str");
  assert.equal(classOf(segments, "active"), "log-attr");
  const script = "<script>alert(1)</script>";
  assert.equal(text(formatLine(script, "auto")), script);
  assert.ok(formatLine("const x: Promise<void> = run();", "auto").every((s) => !s.cls));
});

test("logfmt, levels and HTTP status", () => {
  const fmt = formatLine('level=warn msg="slow query" took=120ms cached=false', "auto");
  assert.equal(classOf(fmt, "level"), "log-key");
  assert.match(classOf(fmt, "warn"), /log-warn/);
  assert.equal(classOf(fmt, '"slow query"'), "log-str");
  assert.equal(classOf(fmt, "120ms"), "log-num");
  assert.equal(classOf(fmt, "false"), "log-bool");
  assert.equal(classOf(formatLine('"GET / HTTP/1.1" 500 12', "auto"), "500"), "log-error");
  assert.equal(classOf(formatLine("GET /health 200 3ms", "auto"), "200"), "log-ok");
  assert.match(classOf(formatLine("[error] upstream timed out", "auto"), "error"), /log-error/);
});

test("off and original-only modes add no detection", () => {
  assert.deepEqual(formatLine('ERROR {"a":1}', "ansi"), [{ text: 'ERROR {"a":1}' }]);
  assert.deepEqual(formatLine(`${E}[31mERROR`, "off"), [{ text: "ERROR" }]);
});

test("very long and hostile lines are cheap", () => {
  const long = `{"a":"${"x".repeat(MAX_LINE_CHARS)}"}`;
  assert.deepEqual(formatLine(long, "auto"), [{ text: long }]);
  const started = performance.now();
  for (const unit of ['"\\', "<a ", "a=", "{", "[", `${E}]`, "GET ", "<a b"]) {
    const line = unit.repeat(MAX_LINE_CHARS).slice(0, MAX_LINE_CHARS - 1) + ">";
    for (const mode of ["auto", "json", "xml"]) formatLine(line, mode);
    sanitizeLogForDisplay(unit.repeat(20_000));
  }
  assert.ok(performance.now() - started < 3_000);
});

test("search marks split coloured segments without changing the text", () => {
  const marked = markSegments(formatLine('{"name":"ada"}', "auto"), 'e":"ad');
  assert.equal(text(marked), '{"name":"ada"}');
  assert.equal(marked.filter((s) => s.match).map((s) => s.text).join(""), 'e":"ad');
});

test("every colour token in app.css has 4.5:1 on light and dark surfaces", () => {
  const css = readFileSync(new URL("../../app/app.css", import.meta.url), "utf8");
  const pairs = [...css.matchAll(/--log-ansi-\d+: light-dark\((#\w{6}), (#\w{6})\)/g)];
  assert.equal(pairs.length, 16);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (const [name, light, dark] of pairs) {
    for (const surface of ["#eceee8", "#ffffff"]) assert.ok(contrast(rgb(light), rgb(surface)) >= 4.5, `${name} on ${surface}`);
    for (const surface of ["#06080b", "#0e1217"]) assert.ok(contrast(rgb(dark), rgb(surface)) >= 4.5, `${name} on ${surface}`);
  }
});
