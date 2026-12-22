/**
 * Log satırı renklendirme. Girdi güvenilmez müşteri çıktısıdır: burası yalnız
 * metin parçaları ve doğrulanmış sayılardan üretilen renkler döndürür, HTML üretmez.
 * Tüm ayrıştırıcılar doğrusal zamanlıdır; uzun satır hiç ayrıştırılmaz.
 */
export const COLOR_MODES = ["auto", "ansi", "json", "xml", "off"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];
export const MAX_LINE_CHARS = 4_000;

export type Segment = { text: string; cls?: string; style?: { color?: string; backgroundColor?: string } };

type Rgb = [number, number, number];
type Color = number | Rgb; // sayı: 16 temel renkten biri
export type Sgr = { fg?: Color; bg?: Color; bold?: boolean; dim?: boolean; italic?: boolean; underline?: boolean; inverse?: boolean };

const SGR = /\u001B\[([0-9;:]*)m/g;

/* ---------- ANSI ---------- */

const BASE: Rgb[] = [
  [0, 0, 0], [170, 0, 0], [0, 130, 0], [170, 110, 0], [0, 60, 170], [150, 0, 150], [0, 130, 140], [204, 204, 204],
  [85, 85, 85], [255, 85, 85], [85, 220, 85], [255, 230, 85], [85, 140, 255], [255, 110, 255], [85, 230, 230], [255, 255, 255],
];
// app.css'teki en zor zeminler: açık temada panel-bg, koyu temada panel-card.
const LIGHT_SURFACE: Rgb = [236, 238, 232];
const DARK_SURFACE: Rgb = [14, 18, 23];

export function contrast(a: Rgb, b: Rgb) {
  const lum = (rgb: Rgb) => {
    const [r, g, b2] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Zeminde 4,5:1 sağlanana kadar rengi siyaha ya da beyaza yaklaştırır. */
export function readable(fg: Rgb, bg: Rgb): Rgb {
  const white: Rgb = [255, 255, 255];
  const black: Rgb = [0, 0, 0];
  const target = contrast(white, bg) > contrast(black, bg) ? white : black;
  let out = fg;
  for (let step = 1; step <= 10 && contrast(out, bg) < 4.5; step++) {
    out = fg.map((v, i) => Math.round(v + ((target[i] - v) * step) / 10)) as Rgb;
  }
  return out;
}

const css = (c: Rgb) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
const isByte = (n: number) => Number.isInteger(n) && n >= 0 && n <= 255;

function color256(n: number): Color | undefined {
  if (!isByte(n)) return undefined;
  if (n < 16) return n;
  if (n >= 232) return [8 + (n - 232) * 10, 8 + (n - 232) * 10, 8 + (n - 232) * 10];
  const level = (v: number) => (v === 0 ? 0 : 55 + v * 40);
  const i = n - 16;
  return [level(Math.floor(i / 36)), level(Math.floor(i / 6) % 6), level(i % 6)];
}

function applySgr(state: Sgr, params: string): Sgr {
  // "38:2::r:g:b" biçimindeki boş renk uzayı alanı atlanır.
  const codes = params.split(";").flatMap((p) => (p.includes(":") ? p.split(":").filter((x) => x !== "") : [p])).map(Number);
  let next: Sgr = { ...state };
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i];
    if (c === 0) next = {};
    else if (c === 1) next.bold = true;
    else if (c === 2) next.dim = true;
    else if (c === 3) next.italic = true;
    else if (c === 4) next.underline = true;
    else if (c === 7) next.inverse = true;
    else if (c === 22) { delete next.bold; delete next.dim; }
    else if (c === 23) delete next.italic;
    else if (c === 24) delete next.underline;
    else if (c === 27) delete next.inverse;
    else if (c >= 30 && c <= 37) next.fg = c - 30;
    else if (c >= 90 && c <= 97) next.fg = c - 82;
    else if (c >= 40 && c <= 47) next.bg = c - 40;
    else if (c >= 100 && c <= 107) next.bg = c - 92;
    else if (c === 39) delete next.fg;
    else if (c === 49) delete next.bg;
    else if (c === 38 || c === 48) {
      let value: Color | undefined;
      if (codes[i + 1] === 5) { value = color256(codes[i + 2]); i += 2; }
      else if (codes[i + 1] === 2) {
        const rgb = codes.slice(i + 2, i + 5);
        if (rgb.length === 3 && rgb.every(isByte)) value = rgb as Rgb;
        i += 4;
      }
      if (value !== undefined) next[c === 38 ? "fg" : "bg"] = value;
    }
  }
  return next;
}

function ansiSegment(text: string, s: Sgr): Segment {
  const cls = [s.bold && "font-bold", s.italic && "italic", s.underline && "underline", s.dim && "font-light"].filter(Boolean) as string[];
  let { fg, bg } = s;
  const rgb = (c: Color) => (typeof c === "number" ? BASE[c] : c);
  if (s.inverse) {
    if (fg === undefined && bg === undefined) cls.push("log-inverse");
    else [fg, bg] = [bg ?? 0, fg ?? 7];
  }
  let style: Segment["style"];
  if (bg !== undefined) {
    // İki renk de logdan: tema bağımsız, kendi zemininde okunur.
    const back = rgb(bg);
    style = { color: css(readable(fg === undefined ? [255, 255, 255] : rgb(fg), back)), backgroundColor: css(back) };
  } else if (typeof fg === "number") style = { color: `var(--log-ansi-${fg})` };
  else if (fg) style = { color: `light-dark(${css(readable(fg, LIGHT_SURFACE))}, ${css(readable(fg, DARK_SURFACE))})` };
  else if (s.dim) cls.push("log-debug");
  return { text, ...(cls.length ? { cls: cls.join(" ") } : {}), ...(style ? { style } : {}) };
}

export const stripSgr = (line: string) => line.replace(SGR, "");

/** Satırı SGR durumuyla boyar; `state` satır sonunda sonraki satıra aktarılacak durumdur. */
export function parseAnsi(line: string, state: Sgr = {}): { segments: Segment[]; state: Sgr } {
  const segments: Segment[] = [];
  let current = state;
  let from = 0;
  const push = (to: number) => { if (to > from) segments.push(ansiSegment(line.slice(from, to), current)); };
  for (const match of line.matchAll(SGR)) {
    push(match.index);
    current = applySgr(current, match[1]);
    from = match.index + match[0].length;
  }
  push(line.length);
  return { segments, state: current };
}

/* ---------- Yapılı biçimler ---------- */

type Mark = [start: number, end: number, cls: string];

function paint(line: string, marks: Mark[]): Segment[] {
  const out: Segment[] = [];
  let from = 0;
  for (const [start, end, cls] of marks) {
    if (start < from) continue;
    if (start > from) out.push({ text: line.slice(from, start) });
    out.push({ text: line.slice(start, end), cls });
    from = end;
  }
  if (from < line.length) out.push({ text: line.slice(from) });
  return out;
}

const LEVEL = /\b(?:FATAL|PANIC|CRITICAL|ERROR|WARNING|WARN|NOTICE|INFO|DEBUG|TRACE)\b|\b(?:[Ff]atal|[Pp]anic|[Ee]rror|[Ww]arning|[Ww]arn|[Ii]nfo|[Dd]ebug)(?=\]|:(?!\d))/g;
const STATUS = /(?:HTTP\/\d(?:\.\d)?"?[ \t]+|\b(?:status|statusCode|status_code)[=:][ \t]*|\b(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS) \S+ (?:-> )?)([1-5]\d\d)\b/g;

function levelClass(word: string) {
  const w = word.toLowerCase();
  if (w === "fatal" || w === "panic" || w === "critical" || w === "error") return "log-error font-bold";
  if (w === "warn" || w === "warning") return "log-warn font-bold";
  if (w === "debug" || w === "trace") return "log-debug";
  return "log-info";
}

function textMarks(line: string): Mark[] {
  const marks: Mark[] = [];
  for (const m of line.matchAll(LEVEL)) marks.push([m.index, m.index + m[0].length, levelClass(m[0])]);
  for (const m of line.matchAll(STATUS)) {
    const end = m.index + m[0].length;
    const cls = ["log-info", "log-ok", "log-info", "log-warn", "log-error"][Number(m[1][0]) - 1];
    marks.push([end - 3, end, cls]);
  }
  return marks.sort((a, b) => a[0] - b[0]);
}

const JSON_TOKEN = /"[^"\\]*(?:\\.[^"\\]*)*"?|(?<![\w.])-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?(?![\w.])|\b(?:true|false|null)\b/g;

function jsonMarks(text: string, offset: number): Mark[] {
  const colon = /\s*:/y;
  const marks: Mark[] = [];
  for (const m of text.matchAll(JSON_TOKEN)) {
    const end = m.index + m[0].length;
    let cls = "log-num";
    if (m[0][0] === '"') {
      colon.lastIndex = end;
      cls = colon.test(text) ? "log-key" : "log-str";
    } else if (m[0] === "true" || m[0] === "false" || m[0] === "null") cls = "log-bool";
    marks.push([offset + m.index, offset + end, cls]);
  }
  return marks;
}

/** Satır sonuna kadar geçerli JSON nesnesi/dizisinin başladığı yer (önek serbest), yoksa -1. */
export function findJson(line: string) {
  const body = line.trimEnd();
  const last = body[body.length - 1];
  if (last !== "}" && last !== "]") return -1;
  const open = /[{[]/g;
  for (let tries = 0, m = open.exec(body); m && tries < 8; tries++, m = open.exec(body)) {
    try {
      JSON.parse(body.slice(m.index));
      return m.index;
    } catch { /* sıradaki ayraç denenir */ }
  }
  return -1;
}

const XML_TAG = /<[/!?]?[A-Za-z][^<>]*>?/g;
const XML_PART = /"[^"]*"?|'[^']*'?|[^\s=/"'<>?]+/g;

function xmlMarks(line: string): Mark[] {
  const marks: Mark[] = [];
  for (const tag of line.matchAll(XML_TAG)) {
    const equals = /\s*=/y;
    let first = true;
    for (const m of tag[0].matchAll(XML_PART)) {
      const end = m.index + m[0].length;
      let cls: string | null = null;
      if (m[0][0] === '"' || m[0][0] === "'") cls = "log-str";
      else if (first) cls = "log-tag";
      else {
        equals.lastIndex = end;
        cls = equals.test(tag[0]) || tag[0][m.index - 1] !== "=" ? "log-attr" : "log-str";
      }
      first = false;
      marks.push([tag.index + m.index, tag.index + end, cls]);
    }
  }
  return marks;
}

function looksXml(line: string) {
  const t = line.trim();
  return t.endsWith(">") && (/^<[/!?]?[A-Za-z]/.test(t) || (t.includes("</") && /<[A-Za-z]/.test(t)));
}

const LOGFMT = /(?<!\S)([A-Za-z_][\w.-]*)=("[^"\\]*(?:\\.[^"\\]*)*"?|\S*)/g;

function logfmtMarks(line: string): Mark[] | null {
  const pairs = [...line.matchAll(LOGFMT)];
  if (pairs.length < 2) return null;
  const marks: Mark[] = [];
  for (const m of pairs) {
    const [, key, value] = m;
    const at = m.index + key.length + 1;
    marks.push([m.index, m.index + key.length, "log-key"]);
    let cls = "";
    if (/^(?:level|lvl|severity)$/i.test(key)) cls = levelClass(value.replaceAll('"', ""));
    else if (value[0] === '"') cls = "log-str";
    else if (/^-?\d+(?:\.\d+)?(?:ms|s)?$/.test(value)) cls = "log-num";
    else if (/^(?:true|false|null)$/.test(value)) cls = "log-bool";
    if (cls) marks.push([at, at + value.length, cls]);
  }
  // Çiftlerin dışında kalan seviye sözcükleri de boyansın.
  return [...marks, ...textMarks(line)].sort((a, b) => a[0] - b[0]);
}

/** ANSI içermeyen satırı seçilen kipe göre boyar. */
export function highlightLine(line: string, mode: ColorMode): Segment[] {
  if (mode === "off" || mode === "ansi" || line.length > MAX_LINE_CHARS) return [{ text: line }];
  if (mode === "json") return paint(line, jsonMarks(line, 0));
  if (mode === "xml") return paint(line, xmlMarks(line));
  const json = findJson(line);
  if (json >= 0) return paint(line, [...textMarks(line.slice(0, json)), ...jsonMarks(line.slice(json), json)]);
  if (looksXml(line)) return paint(line, xmlMarks(line));
  return paint(line, logfmtMarks(line) ?? textMarks(line));
}

/** Tek giriş noktası: satırın kendi renkleri varsa onlar, yoksa biçim algılama. */
export function formatLine(line: string, mode: ColorMode, state: Sgr = {}): Segment[] {
  if (mode === "off" || line.length > MAX_LINE_CHARS) return [{ text: stripSgr(line) }];
  if (line.includes("\u001B") || Object.keys(state).length) return parseAnsi(line, state).segments;
  return highlightLine(line, mode);
}

export type LogRow = { raw: string; plain: string; state: string };

/** Satırlara böler ve her satıra, önceki satırlardan devreden SGR durumunu iliştirir. */
export function toRows(text: string): LogRow[] {
  let state: Sgr = {};
  let key = "";
  return text.split("\n").map((raw) => {
    const row = { raw, plain: stripSgr(raw), state: key };
    if (raw.includes("\u001B")) {
      for (const match of raw.matchAll(SGR)) state = applySgr(state, match[1]);
      key = Object.keys(state).length ? JSON.stringify(state) : "";
    }
    return row;
  });
}

/** Arama eşleşmelerini renk parçalarının üstüne böler. */
export function markSegments(segments: Segment[], query: string): (Segment & { match: boolean })[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return segments.map((s) => ({ ...s, match: false }));
  const lower = segments.map((s) => s.text).join("").toLowerCase();
  const ranges: [number, number][] = [];
  for (let at = lower.indexOf(needle); at !== -1; at = lower.indexOf(needle, at + needle.length)) ranges.push([at, at + needle.length]);
  const out: (Segment & { match: boolean })[] = [];
  let pos = 0;
  let r = 0;
  for (const segment of segments) {
    const end = pos + segment.text.length;
    let from = pos;
    while (from < end) {
      while (r < ranges.length && ranges[r][1] <= from) r++;
      const range = ranges[r];
      const match = Boolean(range && range[0] <= from);
      const to = Math.min(end, range ? (match ? range[1] : range[0]) : end);
      out.push({ ...segment, text: segment.text.slice(from - pos, to - pos), match });
      from = to;
    }
    pos = end;
  }
  return out;
}
