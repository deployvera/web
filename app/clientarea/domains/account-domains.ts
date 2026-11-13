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

  const clean = normalizeLabel(label);
  if (!clean || !domain) return null;
}

/** Yeni dağıtım gövdesi için `accountSubdomain`: dokunulmadıysa alan hiç gönderilmez. */
export function accountSubdomainPayload(choice: {
  optOut: boolean;
  /** Kullanıcı etiketi elle değiştirdiyse yazdığı değer, aksi halde `null`. */
  editedLabel: string | null;
  if (choice.optOut) return { accountSubdomain: null };
  const label = choice.editedLabel === null ? "" : normalizeLabel(choice.editedLabel);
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
