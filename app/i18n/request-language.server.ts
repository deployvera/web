import {
  isLanguage,
  languageFromAcceptLanguage,
  LANGUAGE_COOKIE,
  readCookie,
  type Language,
} from "./config";

/**
 * Dil önekli pazarlama adresleri ve `/vercel-alternative` sabit bir dilde
 * render edilir; düz "/" ziyaretçinin çerez/Accept-Language değerine göre
 * seçer. `root.tsx` loader'ı ve sayfa loader'ları aynı kararı verir ki
 * sunucuda yüklenen veri (ör. para birimi) sayfanın diliyle uyuşsun.
 */
export function routeLanguageForPath(pathname: string): Language | null {
  if (pathname === "/docs/en" || pathname.startsWith("/docs/en/")) return "en";
  for (const code of ["de", "fr", "zh"] as const) if (pathname === `/docs/${code}` || pathname.startsWith(`/docs/${code}/`)) return code;
  if (pathname === "/docs/tr" || pathname.startsWith("/docs/tr/")) return "tr";
  if (pathname === "/tr" || pathname.startsWith("/tr/")) return "tr";
  if (pathname === "/vercel-alternative" || pathname === "/netlify-alternative" || pathname === "/supabase-migration" || pathname === "/deploy-from-claude-code" || pathname === "/heroku-alternative" || pathname === "/ai-integration" || pathname === "/n8n-hosting" || pathname === "/for-agencies" || pathname === "/zeabur-alternative" || pathname === "/deno-deploy-alternative" || pathname === "/mcp-server-hosting" || pathname === "/en" || pathname.startsWith("/en/")) return "en";
  if (pathname === "/zh" || pathname.startsWith("/zh/")) return "zh";
  if (pathname === "/de" || pathname.startsWith("/de/")) return "de";
  if (pathname === "/fr" || pathname.startsWith("/fr/")) return "fr";
  return null;
}

export function languageForRequest(request: Request): Language {
  const routeLanguage = routeLanguageForPath(new URL(request.url).pathname);
  if (routeLanguage) return routeLanguage;
  const rawLang = readCookie(request.headers.get("Cookie"), LANGUAGE_COOKIE);
  return isLanguage(rawLang) ? rawLang : languageFromAcceptLanguage(request.headers.get("Accept-Language"));
}
