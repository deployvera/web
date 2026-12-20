// İlk temas (first-touch) kaynak sınıflandırması. Saf fonksiyonlar: tarayıcıya dokunmaz, birim testle doğrulanır.
import { aiAssistantFor } from "./ai-referrers.ts";

export const ATTRIBUTION_FIELDS = ["source", "medium", "campaign", "content", "term"] as const;

export type Attribution = Partial<Record<(typeof ATTRIBUTION_FIELDS)[number], string>> & {
  landingPath?: string;
  referrerHost?: string;
};

const stripWww = (host: string) => host.toLowerCase().replace(/^www\./, "");
const hostMatches = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

const SEARCH_ENGINES: Record<string, string> = {
  "bing.com": "bing", "duckduckgo.com": "duckduckgo", "search.yahoo.com": "yahoo", "baidu.com": "baidu",
  "yandex.com": "yandex", "yandex.ru": "yandex", "search.brave.com": "brave", "ecosia.org": "ecosia",
  "sogou.com": "sogou", "so.com": "360search", "sm.cn": "shenma",
};

const PROVIDERS: Record<string, string> = {
  "x.com": "twitter", "twitter.com": "twitter", "t.co": "twitter",
  "linkedin.com": "linkedin", "lnkd.in": "linkedin", "facebook.com": "facebook", "instagram.com": "instagram",
  "reddit.com": "reddit", "youtube.com": "youtube", "youtu.be": "youtube", "tiktok.com": "tiktok",
  "github.com": "github", "news.ycombinator.com": "hackernews", "v2ex.com": "v2ex", "zhihu.com": "zhihu",
  "juejin.cn": "juejin", "csdn.net": "csdn", "weixin.qq.com": "wechat", "weibo.com": "weibo", "t.me": "telegram",
};

/** Boş yönlendiren = doğrudan; aynı site = null (kaynak bilgisi taşımaz, ilk temas ezilmesin). */
export function referrerAttribution(referrer: string, siteHost: string): Pick<Attribution, "source" | "medium"> | null {
  if (!referrer) return { source: "direct", medium: "none" };
  try {
    const host = stripWww(new URL(referrer).hostname);
    if (!host) return { source: "direct", medium: "none" };
    if (host === stripWww(siteHost)) return null;
    // Asistanlar arama motorlarından önce: gemini.google.com "google" sayılmasın.
    const assistant = aiAssistantFor(host);
    if (assistant) return { source: assistant.source, medium: "referral" };
    if (/(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host)) return { source: "google", medium: "organic" };
    const search = Object.entries(SEARCH_ENGINES).find(([domain]) => hostMatches(host, domain));
    if (search) return { source: search[1], medium: "organic" };
    const provider = Object.entries(PROVIDERS).find(([domain]) => hostMatches(host, domain))?.[1] ?? host;
    return { source: provider.slice(0, 80), medium: "referral" };
  } catch {
    return { source: "direct", medium: "none" };
  }
}

/** Sayfa açılışında mevcut ilk teması günceller: dolu alanlar korunur, yalnız eksikler doldurulur. */
export function mergeAttribution(
  current: Attribution,
  input: { referrer: string; siteHost: string; pathname: string; search: string },
): Attribution {
  const query = new URLSearchParams(input.search);
  const next: Attribution = { ...current };
  for (const field of ATTRIBUTION_FIELDS) {
    const value = query.get(`utm_${field}`)?.trim();
    if (value && /^[a-z0-9._-]{1,80}$/i.test(value) && !next[field]) next[field] = value;
  }
  const hasUtmSource = Boolean(query.get("utm_source")?.trim());
  const click = !hasUtmSource && query.has("gclid") ? { source: "google", medium: "cpc" }
    : !hasUtmSource && query.has("fbclid") ? { source: "facebook", medium: "paid" } : null;
  const referral = click ?? referrerAttribution(input.referrer, input.siteHost);
  let externalHost: string | undefined;
  if (input.referrer) {
    try {
      const host = stripWww(new URL(input.referrer).hostname);
      if (host && host !== stripWww(input.siteHost)) externalHost = host.slice(0, 200);
    } catch { /* geçersiz yönlendiren yoksayılır */ }
  }
  if (!next.referrerHost && externalHost) next.referrerHost = externalHost;
  // Aynı site yönlendireni (tam sayfa yenilemesi) hiçbir şey kanıtlamaz: kaynağı ve girişi uydurma.
  if (referral) {
    if (!next.source) next.source = referral.source;
    if (!next.medium) next.medium = hasUtmSource ? "campaign" : referral.medium;
    if (!current.landingPath) next.landingPath = input.pathname.slice(0, 500);
  } else if (next.source && !next.medium) {
    next.medium = "campaign";
  }
  return next;
}
