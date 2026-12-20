import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { platformOffer } from "../../app/data/offer-copy.ts";

const LANGS = ["tr", "en", "de", "fr", "zh"];
const PUBLIC_ROOTS = ["app/marketing", "app/company", "app/catalog", "app/landing", "app/tools", "app/docs", "app/publication/llms-live.txt", "app/i18n/meta.ts"];
// The pre-2026-11 offer: 30-day pilot for the first three verified projects.
// 2026-12: the 14-day Studio trial is gone; the free plan needs no card and Studio is paid from day one.
const RETIRED_OFFER = /14[- ]?(günlük|-day|-Tage|[- ]jours? d.essai|天试用)|14 (days|gün|Tage|jours|天)[^.]{0,30}(trial|deneme|test|essai|试用)|free trial|ücretsiz deneme|essai gratuit|kostenlose Testphase|免费试用|30[- ]?(gün|day|tage|jours)|30 天|\bpilot|first three|ilk üç|doğrulanmış gerçek|admin approval|\bEko\b|EinsatzVera|DéploiementVéra|\$7\b/i;
const BACKUP_RETENTION = /30 (days of history|günlük geçmiş|Tage Verlauf|jours d[’']historique|天的?历史)/gi;
// Retired in 2026-11: the permanent free plan, the founder promise, the old plan names and the "no self-service backup" claims.
const RETIRED_V2 = new RegExp([
  "permanent free", "permanently free", "free forever", "no automatic conversion", "never converts",
  "süresiz ücretsiz", "kalıcı ücretsiz", "dauerhaft kostenlos", "gratuit permanent", "gratuit sans limite", "永久免费",
  "0[.,]5 ?vCPU", "512 ?(MB|Mo)\\b", "Starter, Standard", "Starter ve üzeri", "Starter and higher",
  "first 10 customers", "ilk 10 müşteri", "10 premiers clients", "ersten 10 Kunden", "前 ?10 位客户",
  "permanent 50", "kalıcı %50", "no self-service", "kendi kendine (yedek )?indir", "without self-service",
  "Self-Service-Download", "sans téléchargement ni restauration en libre-service", "不提供自助", "self-service backup download or restore",
].join("|"), "i");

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
      // The 30-day off-host backup history (2026-12) is not the retired 30-day pilot.
      const withoutBackupRetention = line.replace(BACKUP_RETENTION, "");
      if (RETIRED_OFFER.test(withoutBackupRetention)) offenders.push(`${file}:${index + 1}`);
    });
  }
  assert.deepEqual(offenders, []);
});

test("public pages no longer promise the free plan, the founder discount, the old plan names or missing backups", () => {
  const offenders = [];
  for (const file of PUBLIC_ROOTS.flatMap(files).filter((f) => /\.(tsx?|txt)$/.test(f))) {
    fs.readFileSync(file, "utf8").split("\n").forEach((line, index) => {
      if (RETIRED_V2.test(line)) offenders.push(`${file}:${index + 1}`);
    });
  }
  assert.deepEqual(offenders, []);
});

test("every locale has the shared offer sentences", () => {
  for (const lang of LANGS) {
    const copy = platformOffer(lang);
    for (const key of ["trial", "trialNote", "paidPlans", "founderShort", "sources", "databases", "backups", "compose", "honestLimits"]) {
      assert.ok(copy[key]?.length > 9, `${lang}.${key}`);
    }
    assert.doesNotMatch(copy.trial, /14/);
    assert.match(copy.trial, /Studio/);
    assert.match(copy.paidPlans, /Studio/);
    assert.match(copy.paidPlans, /Agency/);
    assert.match(copy.backups, /256/);
    assert.doesNotMatch(copy.backups + copy.honestLimits, RETIRED_V2);
    assert.match(copy.databases, /Redis/);
    assert.match(copy.databases, /MySQL/);
  }
});

test("llms.txt repeats the shared English offer sentences and hard-codes no price", () => {
  const llms = fs.readFileSync("app/publication/llms-live.txt", "utf8");
  const en = platformOffer("en");
  for (const key of ["trial", "paidPlans", "backups", "compose"]) {
    assert.ok(llms.includes(en[key]), `llms-live.txt is missing the shared sentence: ${key}`);
  }
  // Plan prices come from the live catalog; only the one-time setup-package section may carry amounts.
  const withoutSetup = llms.replace(/## Setup packages[\s\S]*?(?=\n## )/, "");
  assert.ok(withoutSetup.length < llms.length, "setup packages section missing from llms-live.txt");
  assert.doesNotMatch(withoutSetup, /[$€₺]\s?\d|\d\s?(USD|EUR|TRY)\b/);
});
