import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { ossCopy, ossCaseLabels } from "../../app/company/open-source-copy.ts";
import { OSS_CASE_STUDIES, OSS_HOSTED, visibleCaseStudy } from "../../app/company/open-source-cases.ts";
import { OSS_BADGE, OSS_PATHS, ossBadgeLink, ossCasePath } from "../../app/company/open-source-paths.ts";

const LANGS = ["tr", "en", "de", "fr", "zh"];
// Only the 2026-12-16 verified facts may appear; build-speed work is still in progress.
const UNVERIFIED = /always|her zaman|immer|toujours|总是|under a minute|dakikanın altında|unter einer Minute|moins d'une minute|一分钟内|uptime|%99|99[.,]9|Reicon/i;

test("open-source copy exists for every locale and makes no unverified claims", () => {
  for (const lang of LANGS) {
    const c = ossCopy[lang];
    assert.equal(c.offer.length, 3, lang);
    assert.equal(c.steps.length, 3, lang);
    assert.match(c.factBody, /39\D{1,3}52/, lang);
    assert.doesNotMatch(JSON.stringify(c) + JSON.stringify(ossCaseLabels[lang]), UNVERIFIED, lang);
    assert.ok(OSS_PATHS[lang].startsWith(`/${lang}/`), lang);
  }
});

test("draft case studies are visible only in development", () => {
  const draft = OSS_CASE_STUDIES.find((study) => study.draft);
  assert.ok(draft, "the template entry is a draft");
  assert.equal(visibleCaseStudy(draft.slug, false), undefined);
  assert.equal(visibleCaseStudy(draft.slug, true)?.slug, draft.slug);
  assert.equal(visibleCaseStudy("missing", true), undefined);
  assert.equal(ossCasePath("tr", draft.slug), `/tr/acik-kaynak/${draft.slug}`);
});

test("no project is listed or named before the maintainer agrees", () => {
  assert.deepEqual(OSS_HOSTED, []);
  assert.ok(OSS_CASE_STUDIES.every((study) => study.draft), "publish a case study only after approval");
});

test("badge files exist and the link uses the UTM fields the tracker records", () => {
  for (const file of Object.values(OSS_BADGE)) assert.ok(fs.existsSync(`public${file}`), file);
  const url = new URL(ossBadgeLink("my-icons", "footer"));
  assert.equal(url.searchParams.get("utm_medium"), "footer");
  // The signup page reads ?ref= as a referral code; the badge must not fill it with a project name.
  assert.equal(url.searchParams.get("ref"), null);
});
