// Derleme sonrası: tarayıcıya giden JS chunk'larını BLA ile rotaya göre KADEMELİ ve BOYUT BÜTÇELİ sertleştirir.
//
// Neden kademeli? Tek yoğunluk ya sayfaları yavaşlatır ya da korumayı zayıflatır (ölçüm: bankrupt, 124 KB'lık bir
// müşteri paneli chunk'ını 6,9 MB'a / brotli +660 KB'a çıkarıyor). Bu yüzden her chunk, onu YÜKLEYEN rotaların en
// herkese-açık olanına göre bir katmana girer ve o katmanın bütçesine sığan EN GÜÇLÜ yoğunluk seçilir:
//   admin      (yalnız yönetici yükler)   bankrupt → maximum → balanced   (bütçe geniş; ziyaretçiye maliyeti yok)
//   clientarea (giriş yapmış müşteri)     maximum → balanced              (bütçe dar; hızlı açılış korunur)
// Herkesin yüklediği ortak chunk'lara (entry, root, components, api istemcisi...) ve diğer sayfalara dokunulmaz.
//
// Güvenlik ağı: her çıktı `node --check` + export arayüzü eşitliği ile doğrulanır; hata, bütçe aşımı ya da zaman
// aşımında ilgili dosya OLDUĞU GİBİ kalır ve derleme KIRILMAZ. Sonuç önbelleğe alınır (içerik karması adlı dosya
// değişmedikçe BLA yeniden çalışmaz).
//
// Ortam: BLA_HARDEN=off (BLA_LANDING=off de çalışır) kapatır; BLA_PLAN_ONLY=1 yalnız planı yazar;
import { createHash } from "node:crypto";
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

  for (const intensity of plan.intensities) {
    if (!output || output.length === 0) continue;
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

  const input = join(workDir, "in.mjs");
  const output = join(workDir, `out-${intensity}.mjs`);
  writeFileSync(input, source);
  return readFileSync(output);
}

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
  log.log(`[bla] plan: ${targets.length} chunk (admin ${counts.admin}, clientarea ${counts.clientarea}, public ${counts.public})`);
  if (env.BLA_PLAN_ONLY === "1") return targets.forEach((t) => log.log(`[bla]   ${t.tier}\t${(t.size / 1024).toFixed(0)} KB\t${t.name}\t${t.plan.intensities.join(">")}`));

  const version = blaVersion();
  const cacheDir = env.BLA_CACHE_DIR;
  if (cacheDir) mkdirSync(cacheDir, { recursive: true });
  const deadline = Date.now() + Number(env.BLA_BUDGET_MS || 240_000);
  const workDir = mkdtempSync(join(tmpdir(), "bla-client-"));
  const summary = { hardened: 0, skipped: 0, cached: 0, timedOut: 0, intensity: {}, bytesBefore: 0, bytesAfter: 0 };
  try {
      const file = join(ASSETS_DIR, target.name);
      const source = readFileSync(file);
      const sourceText = source.toString("utf8");
      let fromCache = false;
        try {
      };
      writeFileSync(file, result.output);
      summary.hardened += 1; summary.cached += fromCache ? 1 : 0;
      summary.intensity[result.intensity] = (summary.intensity[result.intensity] ?? 0) + 1;
      summary.bytesBefore += source.length; summary.bytesAfter += result.output.length;
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
  log.log(`[bla] sertleştirilen ${summary.hardened}, atlanan ${summary.skipped}, süre aşımı ${summary.timedOut}, önbellekten ${summary.cached}; ` +
    `yoğunluk ${JSON.stringify(summary.intensity)}; ham ${(summary.bytesBefore / 1024).toFixed(0)} KB -> ${(summary.bytesAfter / 1024).toFixed(0)} KB`);
}

