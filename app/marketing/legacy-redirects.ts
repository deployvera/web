import { redirect } from "react-router";
import { languageForRequest } from "../i18n/request-language.server";

/**
 * 301s for two thin pages that repeated /docker and the Docker hosting pages
 * (SEO plan 2026-11-25). Turkish requests keep their language through the
 * Docker hosting hreflang pair; crawlers without a language signal get English.
 */
export function deployveraPaasRedirect({ request }: { request: Request }) {
  const target = languageForRequest(request) === "tr" ? "/tr/docker-hosting" : "/en/docker-hosting";
  return redirect(target, { status: 301, headers: { Vary: "Cookie, Accept-Language", "Cache-Control": "no-cache" } });
}

export function predictablePricingRedirect() {
  return redirect("/docker", 301);
}
