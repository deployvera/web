import assert from "node:assert/strict";
import test from "node:test";
import { OSS_APPLICATION_MESSAGE, OSS_APPLICATION_SUBJECT, isOssApplication } from "../../app/clientarea/support/oss-application.ts";
import { OSS_APPLY_PATH } from "../../app/auth/next-path.ts";
import { parseTicketPrefill } from "../../app/clientarea/support/ticket-prefill.ts";

const LANGS = ["tr", "en", "de", "fr", "zh"];

test("the application link opens a new SALES ticket and is recognised only with new=1", () => {
  const url = new URL(OSS_APPLY_PATH, "https://x.test");
  assert.equal(isOssApplication(url.searchParams), true);
  assert.equal(parseTicketPrefill(url.searchParams).department, "SALES");
  assert.equal(isOssApplication(new URLSearchParams("program=open-source")), false);
  assert.equal(isOssApplication(new URLSearchParams("new=1&program=other")), false);
});

test("every language has a subject within the ticket limits and a template with the fields support needs", () => {
  for (const lang of LANGS) {
    const subject = OSS_APPLICATION_SUBJECT[lang];
    const message = OSS_APPLICATION_MESSAGE[lang];
    assert.ok(subject.length >= 3 && subject.length <= 160, lang);
    assert.ok(message.length > 100 && message.length <= 10000, lang);
    assert.match(message, /SPDX/, lang);
    assert.match(message, /30/, lang);
    assert.ok(message.split("\n").filter((line) => /[:：]$/.test(line.trim())).length >= 7, `${lang}: one line per field`);
  }
});
