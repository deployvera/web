import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { PanelErrorShell, panelErrorTarget } from "../../app/components/panel-error-shell.ts";
import { isChunkLoadError, reloadOnceForChunkError, RELOAD_COOLDOWN_MS } from "../../app/stale-asset-reload.ts";

const FORBIDDEN = ["Hakkımızda", "Vercel alternatifi", "Mesafeli Satış", "Docker hosting", "n8n sunucu", "Blog", "Dokümanlar", "Yapay zekâ", "Kullanıcı Sözleşmesi", "Yönetilen Docker", "İletişim", "Siz ürününüze bakın"];
const render = (props) => renderToStaticMarkup(createElement(PanelErrorShell, { brand: "Internal Workspace", lang: "tr", ...props }));

test("Internal error and not-found shell has no public marketing or legal chrome", () => {
  for (const props of [{ notFound: false, signedIn: true }, { notFound: true, signedIn: true }, { notFound: true, signedIn: false }, { notFound: false, signedIn: false, detail: "x", stack: "y" }]) {
    const html = render(props);
    for (const word of FORBIDDEN) assert.ok(!html.includes(word), `${word} in ${JSON.stringify(props)}`);
    assert.ok(!html.includes("<nav") && !html.includes("<footer"));
    assert.ok(html.includes("Internal Workspace"));
  }
});

test("shell links only back to the panel, or to login when signed out", () => {
  assert.equal(panelErrorTarget(true), "/clientarea");
  assert.equal(panelErrorTarget(false), "/login");
  assert.match(render({ notFound: true, signedIn: true }), /href="\/clientarea"/);
  assert.match(render({ notFound: false, signedIn: false }), /href="\/login"/);
  assert.equal((render({ notFound: true, signedIn: true }).match(/<a /g) ?? []).length, 1);
});

test("shell source never imports the public chrome", async () => {
  const { readFile } = await import("node:fs/promises");
  const src = await readFile(new URL("../../app/components/panel-error-shell.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /site-nav|site-footer|page-shell/);
  const root = await readFile(new URL("../../app/root.tsx", import.meta.url), "utf8");
  assert.match(root, /if \(internalMode\) \{\s*return \(\s*<>\s*<title>[\s\S]*?<PanelErrorShell/);
});

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };

test("chunk-load errors are recognised, others are not", () => {
  assert.equal(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: http://x/assets/adopt-1.js")), true);
  assert.equal(isChunkLoadError({ name: "ChunkLoadError", message: "Loading chunk 5 failed" }), true);
  assert.equal(isChunkLoadError(new Error("Cannot read properties of undefined")), false);
  assert.equal(isChunkLoadError(undefined), false);
});

test("reload-once guard: a chunk error reloads once, a repeat does not loop", () => {
  const store = memory();
  let reloads = 0;
  const err = new TypeError("Failed to fetch dynamically imported module");
  assert.equal(reloadOnceForChunkError(err, store, 1000, () => reloads++), true);
  assert.equal(reloadOnceForChunkError(err, store, 2000, () => reloads++), false);
  assert.equal(reloads, 1);
  assert.equal(reloadOnceForChunkError(err, store, 1000 + RELOAD_COOLDOWN_MS, () => reloads++), true);
  assert.equal(reloadOnceForChunkError(new Error("boom"), memory(), 1, () => reloads++), false);
  assert.equal(reloadOnceForChunkError(err, undefined, 1, () => reloads++), false);
  assert.equal(reloads, 2);
});
