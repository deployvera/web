import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { platformOffer } from "../../app/data/offer-copy.ts";

const LANGS = ["tr", "en", "de", "fr", "zh"];
const PUBLIC_ROOTS = ["app/marketing", "app/company", "app/catalog", "app/landing", "app/tools", "app/docs", "app/publication/llms-live.txt", "app/i18n/meta.ts"];

function files(entry) {
  const stat = fs.statSync(entry);
  if (!stat.isDirectory()) return [entry];
  return fs.readdirSync(entry).flatMap((name) => files(path.join(entry, name)));
}

test("public pages no longer advertise the retired trial or pilot offer", () => {
  const offenders = [];
  for (const file of PUBLIC_ROOTS.flatMap(files).filter((f) => /\.(tsx?|txt)$/.test(f))) {
    const text = fs.readFileSync(file, "utf8");
    text.split("\n").forEach((line, index) => {
    });
  }
  assert.deepEqual(offenders, []);
});

test("every locale has the shared offer sentences", () => {
  for (const lang of LANGS) {
    const copy = platformOffer(lang);
    }
    assert.match(copy.databases, /Redis/);
    assert.match(copy.databases, /MySQL/);
  }
});

test("llms.txt repeats the shared English offer sentences and hard-codes no price", () => {
  const llms = fs.readFileSync("app/publication/llms-live.txt", "utf8");
  const en = platformOffer("en");
    assert.ok(llms.includes(en[key]), `llms-live.txt is missing the shared sentence: ${key}`);
  }
  // Plan prices come from the live catalog; only the one-time setup-package section may carry amounts.
  const withoutSetup = llms.replace(/## Setup packages[\s\S]*?(?=\n## )/, "");
  assert.ok(withoutSetup.length < llms.length, "setup packages section missing from llms-live.txt");
  assert.doesNotMatch(withoutSetup, /[$€₺]\s?\d|\d\s?(USD|EUR|TRY)\b/);
});
