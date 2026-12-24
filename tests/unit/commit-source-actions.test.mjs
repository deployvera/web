import assert from "node:assert/strict";
import test from "node:test";
import { sourceActionText } from "../../app/clientarea/deployments/commit-source-notice.ts";

test("refresh and change-link actions have text in all five languages", () => {
  for (const key of ["refresh", "changeLink"]) {
    const text = sourceActionText(key);
    for (const lang of ["tr", "en", "de", "fr", "zh"]) assert.ok(text[lang] && text[lang].length > 1, `${key}.${lang}`);
  }
  assert.equal(sourceActionText("refresh").tr, "Yenile");
  assert.equal(sourceActionText("changeLink").tr, "Bağlantıyı değiştir");
});
