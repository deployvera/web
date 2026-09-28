import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";

// Load the existing TS dictionaries, including their extensionless local imports.
function dictionary(file) {
  const code = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  runInNewContext(code, { exports, require: (id) => id.startsWith(".") ? dictionary(resolve(dirname(file), `${id}.ts`)) : createRequire(import.meta.url)(id) });
  return exports;
}
const dictionaries = dictionary(new URL("../../app/i18n/translations.ts", import.meta.url).pathname);

test("German and French regional preferences resolve without URL prefixes", () => {
  assert.equal(languageFromAcceptLanguage("de-CH,de;q=0.9,en;q=0.8"), "de");
  assert.equal(languageFromAcceptLanguage("fr-CA,fr;q=0.9"), "fr");
  assert.equal(languageFromAcceptLanguage("de;q=0,fr;q=0.5"), "fr");
  assert.deepEqual(LANGUAGES, ["tr", "en", "zh", "de", "fr"]);
});

test("German and French dictionaries preserve every interpolation", () => {
  const all = dictionaries.DICTIONARIES;
  assert.ok(all, Object.keys(dictionaries).join(","));
  const vars = (s) => [...s.matchAll(/\{\w+\}/g)].map(x => x[0]).sort();
  for (const lang of ["de", "fr"]) {
    assert.deepEqual(Object.keys(all[lang]).sort(), Object.keys(all.en).sort());
    for (const [key, english] of Object.entries(all.en)) {
      assert.ok(all[lang][key].trim(), `${lang}:${key} is empty`);
      assert.deepEqual(vars(all[lang][key]), vars(english), `${lang}:${key}`);
      assert.doesNotMatch(all[lang][key], /(\b\w+\b)(?:[ ,]+\1){5}/u, `${lang}:${key} repeats`);
    }
  }
});
