import type { AccountDomain } from "../../api/client";

/**
 * Hesap alan adı alt alanları için saf yardımcılar. API etiket kuralının
 * kaynağıdır; burada yalnızca gereksiz isteği önlemek için aynı kural
 * istemcide de denetlenir.
 */

export const LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** Kullanıcı girdisini etikete çevirir: boşluklar kırpılır, harfler küçültülür. */
export function normalizeLabel(input: string): string {
  return input.trim().toLowerCase();
}

export function isValidLabel(input: string): boolean {
  return LABEL_PATTERN.test(normalizeLabel(input));
}

/**
 * Proje adından önerilen etiket (API'deki `buildSlug` tabanıyla aynı kural):
 * aksanlar kalkar, harf/rakam dışı her şey `-` olur, uçlar kırpılır, boşsa `app`.
 * Yalnızca önizleme içindir; gerçek etiketi API belirler.
 */
export function slugifyLabel(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63)
    .replace(/-+$/g, "");
  return slug || "app";
}

/** Taban alt alan adı için önerilen varsayılan. */
export const DEFAULT_BASE_LABEL = "apps";
const RESERVED_BASE_LABELS = ["www", "_deployvera"];

/** Taban alt alan adı: boş (doğrudan alan adı) ya da API ile aynı kuralı sağlayan tek etiket. */
export function isValidBaseLabel(input: string): boolean {
  const label = normalizeLabel(input);
  return LABEL_PATTERN.test(label) && !RESERVED_BASE_LABELS.includes(label);
}

/** Projelerin yayınlandığı bölge: `apps.ajans.com` (taban varsa) ya da `ajans.com`. Joker kaydın sahibi de budur. */
export function accountZone(domain: string, baseLabel?: string | null): string {
  const base = baseLabel ? normalizeLabel(baseLabel) : "";
  return base ? `${base}.${domain}` : domain;
}

/** Seçim kutusu / ek için: bir hesap alan adı satırının tam eki (`apps.ajans.com`). */
export function publishSuffix(entry: { domain: string; baseLabel?: string | null }): string {
  return accountZone(entry.domain, entry.baseLabel);
}

/** `label.[taban.]domain` önizlemesi; etiket ya da alan adı boşsa `null`. */
export function subdomainHost(label: string, domain: string | undefined | null, baseLabel?: string | null): string | null {
  const clean = normalizeLabel(label);
  if (!clean || !domain) return null;
  return `${clean}.${accountZone(domain, baseLabel)}`;
}

/** Yeni dağıtım gövdesi için `accountSubdomain`: dokunulmadıysa alan hiç gönderilmez. */
export function accountSubdomainPayload(choice: {
  optOut: boolean;
  /** Kullanıcı etiketi elle değiştirdiyse yazdığı değer, aksi halde `null`. */
  editedLabel: string | null;
  /** Yalnız varsayılandan farklı bir alan adı seçildiyse (ya da varsayılan yoksa) o alan adı; aksi halde verilmez. */
  domain?: string | null;
}): { accountSubdomain?: { label?: string; domain?: string } | null } {
  if (choice.optOut) return { accountSubdomain: null };
  const label = choice.editedLabel === null ? "" : normalizeLabel(choice.editedLabel);
  const domain = choice.domain ? choice.domain.trim().toLowerCase() : "";
  if (!label && !domain) return {};
  return { accountSubdomain: { ...(label ? { label } : {}), ...(domain ? { domain } : {}) } };
}

/** Seçili alan adı: açık seçim (hâlâ doğrulanmışsa), yoksa varsayılan, yoksa ilk doğrulanmış. */
export function pickAccountDomain<T extends { id: string; autoAssign: boolean }>(verified: T[], selectedId: string | null): T | undefined {
  return verified.find((item) => item.id === selectedId) ?? verified.find((item) => item.autoAssign) ?? verified[0];
}

/** Silme yalnızca bağlı proje yokken yapılabilir. */
export function canDeleteAccountDomain(domain: Pick<AccountDomain, "projects">): boolean {
  return domain.projects.length === 0;
}

/** Varsayılan yapma yalnızca doğrulanmış satırda açıktır. */
export function canToggleDefault(domain: Pick<AccountDomain, "status">): boolean {
  return domain.status === "VERIFIED";
}

/** Joker kaydı henüz hazır olmayan satırlarda kayıtlar gösterilir. */
export function needsRecords(domain: Pick<AccountDomain, "status" | "wildcardReady" | "records">): boolean {
  return domain.records.length > 0 && (domain.status === "PENDING" || domain.wildcardReady !== true);
}

/**
 * Devralınan sahiplikte not için hesap alan adı: `hostname`, doğrulanmış bir hesap
 * alan adının altındaysa en uzun eşleşen sonek (ör. `a.b.com` için `b.com`), yoksa `null`.
 */
export function inheritedAccountDomain(hostname: string, domains: ReadonlyArray<{ domain: string }>): string | null {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  let best: string | null = null;
  for (const { domain } of domains) {
    const name = domain.toLowerCase();
    if ((host === name || host.endsWith(`.${name}`)) && (!best || name.length > best.length)) best = name;
  }
  return best;
}

export type RegisterTarget = "none" | "project" | "account";

/** Sipariş gövdesinin hedef parçası: proje ve hesap alan adı birbirini dışlar. */
export function registrationTarget(choice: { target: RegisterTarget; deploymentId: string; includeWww: boolean; makeDefault: boolean }) {
  if (choice.target === "account") return { asAccountDomain: true, ...(choice.makeDefault ? { makeDefault: true } : {}) };
  if (choice.target === "project" && choice.deploymentId) return { deploymentId: choice.deploymentId, includeWww: choice.includeWww };
  return {};
}
