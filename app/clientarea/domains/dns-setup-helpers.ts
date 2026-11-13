import type { DnsConflict, DnsMethod, DnsRecord } from "../../api/client";

/**
 * DNS kurulum paneli için saf yardımcılar (CUSTOM_DOMAINS_DESIGN.md, Bölüm D).
 * Arayüz bileşeni `dns-setup.tsx`'tedir; burada yöntem seçimi, yoklama
 * takvimi, çakışma biçimi, sağlayıcı kılavuzu ve kayıt durumu hesaplanır.
 */

export type AutoMethod = Exclude<DnsMethod, "MANUAL">;
export type SetupTab = "auto" | "manual";

const AUTO_METHODS: readonly AutoMethod[] = ["REGISTRAR_OWNED", "CLOUDFLARE_TOKEN", "DOMAIN_CONNECT"];

export function isAutoMethod(method: string): method is AutoMethod {
  return (AUTO_METHODS as readonly string[]).includes(method);
}

/**
 * API `methods` listesini ("en iyi önce", MANUAL hep sonda) sekmelere çevirir.
 * Bilinmeyen değerler yok sayılır. Otomatik yöntemlerden ilki seçilir; hiçbiri
 * yoksa (ya da liste boşsa) yalnızca elle yol gösterilir ve sekme çubuğu çıkmaz.
 * `domainConnect: false` ise Domain Connect elenir (taban alt alan adlı hesap alan
 * adlarında şablon kökte TXT ile `*.taban` joker kaydını tek çağrıda yazamaz; API
 * DNS_AUTOSETUP_UNSUPPORTED döner) ve sıradaki yönteme düşülür.
 */
export function pickMethods(
  methods: readonly string[] | null | undefined,
  options: { domainConnect?: boolean } = {},
): { auto: AutoMethod | null; manual: true; tabs: boolean; initial: SetupTab } {
  const allowDomainConnect = options.domainConnect ?? true;
  const auto = (methods ?? []).find((method): method is AutoMethod => isAutoMethod(method) && (allowDomainConnect || method !== "DOMAIN_CONNECT")) ?? null;
  return { auto, manual: true, tabs: auto !== null, initial: auto ? "auto" : "manual" };
}

// --- Canlı izleme takvimi -------------------------------------------------

export const FAST_POLL_MS = 10_000;
export const SLOW_POLL_MS = 30_000;
export const FAST_WINDOW_MS = 2 * 60_000;
export const WATCH_LIMIT_MS = 10 * 60_000;

/**
 * İzlemenin başlangıcından geçen etkin süreye göre bir sonraki yoklamaya kalan süre:
 * ilk 2 dakika 10 sn, sonra 30 sn, 10 dakikadan sonra `null` (izleme durur).
 */
export function nextPollDelay(elapsedMs: number): number | null {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return FAST_POLL_MS;
  if (elapsedMs >= WATCH_LIMIT_MS) return null;
  return elapsedMs < FAST_WINDOW_MS ? FAST_POLL_MS : SLOW_POLL_MS;
}

export const RATE_LIMIT_DELAY_MS = 60_000;
export const FINISH_RETRY_MS = 60_000;

// --- Kayıt durumu ---------------------------------------------------------

export type RecordSeen = "waiting" | "seen";

type CheckRecord = { type: string; name: string; seen: boolean };

const sameRecord = (a: { type: string; name: string }, b: { type: string; name: string }) =>
  a.type.toUpperCase() === b.type.toUpperCase() && a.name.toLowerCase().replace(/\.$/, "") === b.name.toLowerCase().replace(/\.$/, "");

/** `/dns/check` yanıtındaki `seen` değerlerini tablo satırlarına eşler (tür + ad); yanıt yoksa hepsi bekliyor. */
export function recordStatuses(
  records: ReadonlyArray<{ type: string; name: string }>,
  check: { records: ReadonlyArray<CheckRecord>; ready: boolean } | null,
  done = false,
): RecordSeen[] {
  return records.map((record) => {
    if (done || check?.ready) return "seen";
    const match = check?.records.find((item) => sameRecord(item, record));
    return match?.seen ? "seen" : "waiting";
  });
}

export function watchSummary(
  records: ReadonlyArray<{ type: string; name: string }>,
  check: { records: ReadonlyArray<CheckRecord>; ready: boolean } | null,
  done = false,
) {
  const statuses = recordStatuses(records, check, done);
  const seen = statuses.filter((status) => status === "seen").length;
  return { statuses, seen, total: records.length, complete: records.length > 0 && seen === records.length };
}

/** Bitirme eylemi (PATCH / verify) hazır olunca bir kez, "henüz hazır değil" dönerse en çok dakikada bir denenir. */
export function shouldRunFinish(lastRunAt: number | null, now: number): boolean {
  return lastRunAt === null || now - lastRunAt >= FINISH_RETRY_MS;
}

/** Bitirme eyleminin "yayılım henüz bu çözümleyicide tamamlanmadı" hata kodları. */
export function isFinishNotReady(code: string | undefined): boolean {
  return (
    code === "CUSTOM_DOMAIN_OWNERSHIP_NOT_READY" ||
    code === "CUSTOM_DOMAIN_OWNERSHIP_REQUIRED" ||
    code === "CUSTOM_DOMAIN_DNS_NOT_READY" ||
    code === "ACCOUNT_DOMAIN_OWNERSHIP_NOT_READY"
  );
}

/** Yoklama gecikmesi: 429 sonrası 60 sn, aksi halde takvim. */
export function pollDelayAfter(elapsedMs: number, rateLimited: boolean): number | null {
  const base = nextPollDelay(elapsedMs);
  return base === null ? null : rateLimited ? Math.max(base, RATE_LIMIT_DELAY_MS) : base;
}

/** Yoklama hatasında izleme sürsün mü: ağ kesintisi, hız sınırı ve geçici sunucu hataları sürer. */
export function isTransientWatchError(error: { httpStatus?: number; code?: string } | null | undefined): boolean {
  if (!error) return true;
  const status = error.httpStatus ?? 0;
  return status === 0 || status === 429 || status >= 500 || error.code === "NETWORK";
}

// --- Çakışma biçimi -------------------------------------------------------

export type ConflictLine = { name: string; type: string; existing: string; wanted: string };

/** Uzun TXT değerleri satırı taşırmasın diye ortadan kısaltılır. */
export function shortenValue(value: string, max = 80): string {
  if (value.length <= max) return value;
  const head = Math.ceil((max - 1) * 0.6);
  const tail = max - 1 - head;
  return `${value.slice(0, head)}…${value.slice(value.length - tail)}`;
}

export function formatConflict(conflict: Pick<DnsConflict, "type" | "name" | "existing"> & { wanted: Pick<DnsRecord, "value"> }): ConflictLine {
  return {
    name: conflict.name,
    type: conflict.type,
    existing: shortenValue(conflict.existing || "—"),
    wanted: shortenValue(conflict.wanted.value),
  };
}

// --- Sağlayıcı kılavuzu ---------------------------------------------------

export type GuideId =
  | "cloudflare"
  | "godaddy"
  | "namecheap"
  | "ionos"
  | "hostinger"
  | "natro"
  | "turhost"
  | "isimtescil"
  | "google"
  | "route53"
  | "generic";

export type TipKey = "relative" | "cloudflare" | "namecheap" | "godaddy" | "route53" | "google";

export type Guide = {
  id: GuideId;
  /** Sağlayıcı panelindeki menü yolu; panelin kendi etiketleri olduğu için çevrilmez. `{domain}` yer tutucudur. */
  path: string[];
  /** Kayıt ekleme ve kaydetme düğmesinin panel etiketi. */
  add: string;
  save: string;
  tips: TipKey[];
};

const GUIDES: Record<Exclude<GuideId, "generic">, Omit<Guide, "id">> = {
  cloudflare: { path: ["Websites", "{domain}", "DNS", "Records"], add: "Add record", save: "Save", tips: ["cloudflare"] },
  godaddy: { path: ["My Products", "Domains", "{domain}", "DNS"], add: "Add New Record", save: "Save", tips: ["godaddy", "relative"] },
  namecheap: { path: ["Domain List", "Manage", "Advanced DNS"], add: "Add New Record", save: "Save all changes", tips: ["namecheap", "relative"] },
  ionos: { path: ["Domains & SSL", "{domain}", "DNS"], add: "Add record", save: "Save", tips: ["relative"] },
  hostinger: { path: ["Domains", "{domain}", "DNS / Nameservers", "DNS records"], add: "Add record", save: "Add record", tips: ["relative"] },
  natro: { path: ["Alan Adlarım", "{domain}", "DNS Yönetimi"], add: "Kayıt Ekle", save: "Kaydet", tips: ["relative"] },
  turhost: { path: ["Alan Adlarım", "{domain}", "DNS Yönetimi"], add: "Kayıt Ekle", save: "Kaydet", tips: ["relative"] },
  isimtescil: { path: ["Alan Adlarım", "{domain}", "DNS Yönetimi"], add: "Kayıt Ekle", save: "Kaydet", tips: ["relative"] },
  google: { path: ["Network services", "Cloud DNS", "{domain}"], add: "Add standard", save: "Create", tips: ["google"] },
  route53: { path: ["Route 53", "Hosted zones", "{domain}"], add: "Create record", save: "Create records", tips: ["route53"] },
};

const GENERIC_GUIDE: Guide = { id: "generic", path: [], add: "", save: "", tips: ["relative"] };

const ALIASES: Record<string, Exclude<GuideId, "generic">> = {
  cloudflare: "cloudflare",
  godaddy: "godaddy",
  namecheap: "namecheap",
  ionos: "ionos",
  hostinger: "hostinger",
  natro: "natro",
  turhost: "turhost",
  isimtescil: "isimtescil",
  google: "google",
  googleclouddns: "google",
  googlecloud: "google",
  gcloud: "google",
  clouddns: "google",
  route53: "route53",
  awsroute53: "route53",
  aws: "route53",
  amazonroute53: "route53",
};

const normalizeId = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

/** API sağlayıcı `id` (yoksa `name`) değerinden kılavuz; tanınmazsa genel kılavuz. */
export function guideFor(provider: { id?: string | null; name?: string | null } | null | undefined): Guide {
  if (!provider) return GENERIC_GUIDE;
  for (const candidate of [provider.id, provider.name]) {
    if (!candidate) continue;
    const key = ALIASES[normalizeId(candidate)];
    if (key) return { id: key, ...GUIDES[key] };
  }
  return GENERIC_GUIDE;
}

/** Kılavuz yolunda `{domain}` yer tutucusunu doldurur. */
export function guidePath(guide: Guide, domain: string): string {
  return guide.path.map((part) => part.replace("{domain}", domain)).join(" → ");
}

/**
 * Sağlayıcının DNS paneli bağlantısı: `{domain}` doldurulur; yalnızca https adresleri
 * (API'den geldiği için yine de) kabul edilir, aksi halde `null`.
 */
export function resolveDashboardUrl(template: string | null | undefined, domain: string): string | null {
  if (!template) return null;
  try {
    const url = new URL(template.replaceAll("{domain}", encodeURIComponent(domain)));
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Domain Connect yönlendirmesi yalnızca https adreslerine yapılır. */
export function safeRedirectUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

export const CLOUDFLARE_TOKENS_URL = "https://dash.cloudflare.com/profile/api-tokens";
