// Derleme sonrası: tarayıcıya giden JS chunk'larını BLA ile rotaya göre KADEMELİ ve BOYUT BÜTÇELİ sertleştirir.
//
// Neden kademeli? Tek yoğunluk ya sayfaları yavaşlatır ya da korumayı zayıflatır (ölçüm: bankrupt, 124 KB'lık bir
// müşteri paneli chunk'ını 6,9 MB'a / brotli +660 KB'a çıkarıyor). Bu yüzden her chunk, onu YÜKLEYEN rotaların en
// herkese-açık olanına göre bir katmana girer ve o katmanın bütçesine sığan EN GÜÇLÜ yoğunluk seçilir:
//   admin      (yalnız yönetici yükler)   bankrupt → maximum → balanced   (bütçe geniş; ziyaretçiye maliyeti yok)
//   clientarea (giriş yapmış müşteri)     maximum → balanced              (bütçe dar; hızlı açılış korunur)
//   public     (landing)                  sertleştirilmez                 (açık kaynak; herkes indirir, hız öncelikli)
// Herkesin yüklediği ortak chunk'lara (entry, root, components, api istemcisi...) ve diğer sayfalara dokunulmaz.
//
// Güvenlik ağı: her çıktı `node --check` + export arayüzü eşitliği ile doğrulanır; hata, bütçe aşımı ya da zaman
// aşımında ilgili dosya OLDUĞU GİBİ kalır ve derleme KIRILMAZ. Sonuç önbelleğe alınır (içerik karması adlı dosya
// değişmedikçe BLA yeniden çalışmaz).
//
// Hız (davranış notları; güvenlik ağları aynen korunur):
//  * Sınırlı paralellik: en çok BLA_CONCURRENCY (varsayılan 3, üst sınır 4) chunk aynı anda sertleştirilir. Her iş kendi
//    alt klasöründe çalışır. Yoğunluk basamakları (bankrupt>maximum>balanced) bir chunk içinde yine SIRAYLA denenir.
//  * Zaman aşımı gerçek: her `bla`/`node --check` süreci kalan bütçeyle sınırlanır (eskiden tek süreç bütçeyi sınırsız
//    aşabilirdi); bütçe dolunca yeni süreç başlamaz, çalışanlar öldürülür, kalan dosyalar OLDUĞU GİBİ kalır.
//  * Başarısızlık önbelleği: BLA'nın çıkış koduyla hata verdiği, `node --check`i geçemeyen ya da export arayüzünü
//    değiştiren (deterministik) sonuçlar `<anahtar>.fail` olarak anılır; aynı girdi sonraki derlemede BLA'yı yeniden
//    çalıştırmaz. Zaman aşımı/sinyal (OOM) hataları ASLA anılmaz. BLA_FAIL_CACHE=off bunu kapatır.
//  * Brotli taban boyutu tembel hesaplanır (hiçbir çıktı yoksa ya da yalnız hatalıysa hesaplanmaz).
//  * İş sırası büyükten küçüğe: paralel havuz dengeli dolar; bütçe yetmezse en küçük (ziyaretçiye en az fark eden) kalır.
//  * Önbellek yazımı atomik (tmp + rename), anahtar içerik karması olduğundan Dockerfile'da sharing=shared güvenlidir.
//
// Ortam: BLA_HARDEN=off (BLA_LANDING=off de çalışır) kapatır; BLA_PLAN_ONLY=1 yalnız planı yazar;
//        BLA_CACHE_DIR önbellek klasörü; BLA_BUDGET_MS toplam süre sınırı (varsayılan 240000);
//        BLA_CONCURRENCY paralel chunk sayısı (1-4, varsayılan 3); BLA_FAIL_CACHE=off hata önbelleğini kapatır.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, constants as zlibConstants } from "node:zlib";

const ASSETS_DIR = "build/client/assets";
const ASSET_PREFIX = "/assets/";
const RANK = { public: 0, other: 1, clientarea: 2, admin: 3 };

export const TIER_PLANS = {
  admin: { intensities: ["bankrupt", "maximum", "balanced"], minBytes: 2_000, maxRawBytes: 8_000_000, maxBrotliDelta: 400_000 },
  clientarea: { intensities: ["maximum", "balanced"], minBytes: 8_000, maxRawBytes: 800_000, maxBrotliDelta: 60_000 },
  // public (landing) sertleştirilmez: kod açık kaynak, sertleştirme landing JS'ini ~2 kat büyütüp mobil LCP'yi geciktiriyordu.
};

/** Rota kimliği → katman. Önek sınırı '/' (adminlike/... admin sayılmaz). */
export function classifyRoute(id) {
  if (id === "root" || id.startsWith("landing/")) return "public";
  if (id.startsWith("admin/")) return "admin";
  if (id.startsWith("clientarea/")) return "clientarea";
  return "other";
}

/** Bir chunk, onu yükleyen rotaların EN herkese-açık katmanını alır; entry her zaman public'tir. */
export function assignChunkTiers(manifest) {
  const tiers = new Map();
  const touch = (file, tier) => {
    const current = tiers.get(file);
    if (current === undefined || RANK[tier] < RANK[current]) tiers.set(file, tier);
  };
  const entry = manifest.entry ?? {};
  for (const file of [entry.module, ...(entry.imports ?? [])]) if (file) touch(file, "public");
  for (const [id, route] of Object.entries(manifest.routes ?? {})) {
    const tier = classifyRoute(id);
    for (const file of [route.module, ...(route.imports ?? [])]) if (file) touch(file, tier);
  }
  return tiers;
}

export function planFor(tier, name, size) {
  const plan = TIER_PLANS[tier];
  if (!plan || !Number.isFinite(size) || size < plan.minBytes) return null;
  if (plan.namePattern && !plan.namePattern.test(name)) return null;
  return plan;
}

const defaultCompress = (buffer) => brotliCompressSync(buffer, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 9 } }).length;

/** Plandaki yoğunlukları güçlüden zayıfa dener (protect async olabilir); bütçeye (ham boyut + brotli artışı) sığan ilkini döner, yoksa null. */
export async function chooseHardened({ source, plan, protect, compress = defaultCompress }) {
  let baseBrotli;
  for (const intensity of plan.intensities) {
    const output = await protect(intensity);
    if (!output || output.length === 0) continue;
    baseBrotli ??= compress(source);
    const brotliDelta = compress(output) - baseBrotli;
    if (output.length <= plan.maxRawBytes && brotliDelta <= plan.maxBrotliDelta) return { intensity, output, brotliDelta };
  }
  return null;
}

/** Dışa aktarılan adların sıralı listesi (export{a as n}, export default, export const/function/class). */
export function exportNames(code) {
  const names = new Set();
  for (const match of code.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const part of match[1].split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const pieces = trimmed.split(/\s+as\s+/);
      names.add((pieces[1] ?? pieces[0]).trim());
    }
  }
  for (const match of code.matchAll(/export\s+(?:default\b|(?:const|let|var|function\*?|class|async\s+function)\s+([A-Za-z_$][\w$]*))/g)) names.add(match[1] ?? "default");
  return [...names].sort();
}

/** Başka chunk'lar bu adlara bağlı: yeniden adlandırılan ya da kaybolan export derlemeyi çalışmaz hale getirir. */
export function sameExports(before, after) {
  const a = exportNames(before);
  const b = exportNames(after);
  return a.length === b.length && a.every((name, index) => name === b[index]);
}

export const cacheKey = (blaVersion, intensity, source) =>
  createHash("sha256").update(`${blaVersion}\0${intensity}\0`).update(source).digest("hex");

function readManifest() {
  const file = readdirSync(ASSETS_DIR).find((name) => /^manifest-.*\.js$/.test(name));
  if (!file) throw new Error("route manifest'i bulunamadı");
  const match = readFileSync(join(ASSETS_DIR, file), "utf8").match(/__reactRouterManifest\s*=\s*(\{[\s\S]*\});?\s*$/);
  if (!match) throw new Error("route manifest'i çözümlenemedi");
  return JSON.parse(match[1]);
}

const blaVersion = () => JSON.parse(readFileSync(join("node_modules", "bla-agents", "package.json"), "utf8")).version;

const MAX_CONCURRENCY = 4;
export const parseConcurrency = (value) => Math.min(MAX_CONCURRENCY, Math.max(1, Math.floor(Number(value)) || 3));

/** Sonuçları sırasını bozmadan, en çok `limit` iş eşzamanlı olacak şekilde çalıştırır. */
export async function runPool(items, limit, worker) {
  let next = 0;
  const lane = async () => { while (next < items.length) { const index = next++; await worker(items[index], index); } };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
}

/** Bir hata kalıcı (aynı girdide hep tekrarlanır) mı? Zaman aşımı ve sinyal (OOM/kill) kalıcı sayılmaz. */
export const isDeterministicFailure = (error) => typeof error?.code === "number" && !error.killed && !error.signal;

const run = (file, args, timeout) => new Promise((resolve, reject) => {
  execFile(file, args, { timeout, killSignal: "SIGKILL", maxBuffer: 16 * 1024 * 1024 }, (error) => (error ? reject(error) : resolve()));
});

async function runBla(source, intensity, workDir, remainingMs) {
  const input = join(workDir, "in.mjs");
  const output = join(workDir, `out-${intensity}.mjs`);
  writeFileSync(input, source);
  await run(join("node_modules", ".bin", "bla"), ["protect", input, "-o", output, "--intensity", intensity], remainingMs());
  await run(process.execPath, ["--check", output], remainingMs());
  return readFileSync(output);
}

/** Önbelleğe atomik yazım: yarım dosya hiçbir zaman okunmaz. */
function writeAtomic(file, data) {
  const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  writeFileSync(tmp, data);
  renameSync(tmp, file);
}

export async function main(env = process.env, log = console) {
  if (env.BLA_HARDEN === "off" || env.BLA_LANDING === "off") return log.log("[bla] sertleştirme kapalı (BLA_HARDEN=off)");
  if (!existsSync(ASSETS_DIR)) return log.warn(`[bla] ${ASSETS_DIR} yok; derleme çıktısı bulunamadı, atlandı`);
  let tiers;
  try { tiers = assignChunkTiers(readManifest()); } catch (error) { return log.warn(`[bla] UYARI ${error.message}; hiçbir dosya sertleştirilmedi`); }

  const targets = [];
  for (const name of readdirSync(ASSETS_DIR).filter((file) => file.endsWith(".js")).sort()) {
    const tier = tiers.get(ASSET_PREFIX + name);
    const size = statSync(join(ASSETS_DIR, name)).size;
    const plan = planFor(tier, name, size);
    if (plan) targets.push({ name, tier, size, plan });
  }
  const counts = Object.fromEntries(["admin", "clientarea", "public"].map((tier) => [tier, targets.filter((t) => t.tier === tier).length]));
  log.log(`[bla] plan: ${targets.length} chunk (admin ${counts.admin}, clientarea ${counts.clientarea}, public ${counts.public})`);
  if (env.BLA_PLAN_ONLY === "1") return targets.forEach((t) => log.log(`[bla]   ${t.tier}\t${(t.size / 1024).toFixed(0)} KB\t${t.name}\t${t.plan.intensities.join(">")}`));

  const version = blaVersion();
  const cacheDir = env.BLA_CACHE_DIR;
  if (cacheDir) mkdirSync(cacheDir, { recursive: true });
  const failCache = env.BLA_FAIL_CACHE !== "off";
  const deadline = Date.now() + Number(env.BLA_BUDGET_MS || 240_000);
  const remainingMs = () => Math.max(1, deadline - Date.now());
  const workDir = mkdtempSync(join(tmpdir(), "bla-client-"));
  const summary = { hardened: 0, skipped: 0, cached: 0, timedOut: 0, intensity: {}, bytesBefore: 0, bytesAfter: 0 };
  try {
    await runPool([...targets].sort((a, b) => b.size - a.size), parseConcurrency(env.BLA_CONCURRENCY), async (target, index) => {
      if (Date.now() > deadline) { summary.timedOut += 1; return; }
      const jobDir = join(workDir, String(index));
      mkdirSync(jobDir);
      const file = join(ASSETS_DIR, target.name);
      const source = readFileSync(file);
      const sourceText = source.toString("utf8");
      let fromCache = false;
      const protect = async (intensity) => {
        const base = cacheDir ? join(cacheDir, cacheKey(version, intensity, source)) : null;
        if (base && existsSync(`${base}.js`)) { fromCache = true; return readFileSync(`${base}.js`); }
        if (base && failCache && existsSync(`${base}.fail`)) return null;
        if (Date.now() > deadline) return null;
        try {
          const output = await runBla(source, intensity, jobDir, remainingMs);
          if (sameExports(sourceText, output.toString("utf8"))) { if (base) writeAtomic(`${base}.js`, output); return output; }
          if (base && failCache) writeAtomic(`${base}.fail`, "exports");
        } catch (error) {
          if (base && failCache && isDeterministicFailure(error)) writeAtomic(`${base}.fail`, `exit ${error.code}`);
        }
        return null;
      };
      const result = await chooseHardened({ source, plan: target.plan, protect });
      if (!result) {
        if (Date.now() > deadline) summary.timedOut += 1; else summary.skipped += 1;
        log.warn(`[bla] UYARI ${target.tier}/${target.name}: bütçeye sığan sertleştirme bulunamadı, olduğu gibi bırakıldı`);
        return;
      }
      writeFileSync(file, result.output);
      summary.hardened += 1; summary.cached += fromCache ? 1 : 0;
      summary.intensity[result.intensity] = (summary.intensity[result.intensity] ?? 0) + 1;
      summary.bytesBefore += source.length; summary.bytesAfter += result.output.length;
    });
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
  log.log(`[bla] sertleştirilen ${summary.hardened}, atlanan ${summary.skipped}, süre aşımı ${summary.timedOut}, önbellekten ${summary.cached}; ` +
    `yoğunluk ${JSON.stringify(summary.intensity)}; ham ${(summary.bytesBefore / 1024).toFixed(0)} KB -> ${(summary.bytesAfter / 1024).toFixed(0)} KB`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
