export type SourceNotice =
  | { kind: "link"; action: "reconnect" | "check" }
  | { kind: "quiet" }
  | { kind: "none" };
export type NoticeKey = "reconnect" | "check" | "rateLimited";
type Localized = { tr: string; en: string; de: string; fr: string; zh: string };

/**
 * Commit karşılaştırmasının sunucudaki nedenini kullanıcıya gösterilecek
 * duruma çevirir. Ayar bağlantısı yalnız kullanıcının düzeltebileceği
 * durumlarda çıkar; karşılaştırmanın desteklenmediği kaynaklarda (null) ve
 * bilinmeyen değerlerde hiçbir ek uyarı gösterilmez.
 */
export function sourceErrorNotice(sourceError?: string | null): SourceNotice {
  switch (sourceError) {
    case "GIT_RECONNECT_REQUIRED": return { kind: "link", action: "reconnect" };
    case "GIT_ACCESS_FORBIDDEN":
    case "GIT_CONNECTION_UNAVAILABLE": return { kind: "link", action: "check" };
    case "GIT_RATE_LIMITED": return { kind: "quiet" };
    default: return { kind: "none" };
  }
}

/** PUBLIC kaynaklı github.com depoları için uyarı metni GitHub'ı adlandırır. */
export function noticeProvider(sourceProvider?: string | null, repoUrl?: string | null): string | null {
  const provider = String(sourceProvider ?? "").toUpperCase();
  if (provider && provider !== "PUBLIC") return provider;
  try { return new URL(String(repoUrl ?? "")).hostname.toLowerCase() === "github.com" ? "GITHUB" : null; }
  catch { return null; }
}

const PROVIDER_NAMES: Record<string, string> = { GITHUB: "GitHub", GITLAB: "GitLab", GITEA: "Gitea" };

export function sourceNoticeText(key: NoticeKey, sourceProvider?: string | null): Localized {
  const name = PROVIDER_NAMES[String(sourceProvider ?? "").toUpperCase()] ?? "Git";
  if (key === "reconnect") {
    return {
      tr: `${name} bağlantını yenile`,
      en: `Reconnect ${name}`,
      de: `${name}-Verbindung erneuern`,
      fr: `Renouveler la connexion ${name}`,
      zh: `重新连接 ${name}`,
    };
  }
  if (key === "check") {
    return {
      tr: "Git bağlantısını kontrol et",
      en: "Check Git connection",
      de: "Git-Verbindung prüfen",
      fr: "Vérifier la connexion Git",
      zh: "检查 Git 连接",
    };
  }
  const who = name === "Git" ? { tr: "Git sağlayıcısı", en: "The Git provider", de: "Der Git-Anbieter", fr: "Le fournisseur Git", zh: "Git 服务商" }
    : { tr: name, en: name, de: name, fr: name, zh: name };
  return {
    tr: `${who.tr} geçici olarak istek sınırında; birazdan yeniden denenecek`,
    en: `${who.en} is temporarily rate limited; we will retry shortly`,
    de: `${who.de} ist vorübergehend am Anfragelimit; wir versuchen es gleich erneut`,
    fr: `${who.fr} a temporairement atteint sa limite de requêtes ; nouvel essai bientôt`,
    zh: `${who.zh} 暂时达到请求限制，稍后将自动重试`,
  };
}

export type ActionKey = "refresh" | "changeLink";

/** Bildirimin yanındaki eylem düğmelerinin metni: yeniden dene ve depo bağlantısını değiştir. */
export function sourceActionText(key: ActionKey): Localized {
  if (key === "refresh") {
    return { tr: "Yenile", en: "Refresh", de: "Aktualisieren", fr: "Actualiser", zh: "刷新" };
  }
  return {
    tr: "Bağlantıyı değiştir",
    en: "Change repository link",
    de: "Repository-Link ändern",
    fr: "Changer le lien du dépôt",
    zh: "更改仓库链接",
  };
}
