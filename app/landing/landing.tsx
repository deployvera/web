import { brandAssets } from "../components/brand-assets";
import { useEffect } from "react";
import { useLoaderData, useLocation, type MetaArgs } from "react-router";
import { usePreferences } from "../i18n/context";
import { motionCopy } from "./motion-copy";
import { softwareApplicationJsonLd } from "../catalog/plan-offers";
import type { PlanCatalog } from "../catalog/plan-catalog";
import { langFromMatches, META, metaFor } from "../i18n/meta";
import SiteNav from "../components/site-nav";
import SiteFooter from "../components/site-footer";
import NovaHome from "./nova/nova-home";
import "./nova/nova.css";
import "./nova/orbit.css";
import StructuredData from "../components/structured-data";

export function meta({ matches, location }: MetaArgs) {
  // `location.pathname`, `/tr` ve `/en` takma adlarında paylaşım kartının
  // (`og:url`) gerçek adresi göstermesi için kullanılıyor.
  return metaFor(location.pathname === "/" ? "homeRoot" : "home", langFromMatches(matches), location.pathname);
}

export default function Landing() {
  const location = useLocation();
  const { lang } = usePreferences();
  const ssr = useLoaderData() as { catalog?: PlanCatalog | null } | null | undefined;
  const plans = (ssr?.catalog?.plans ?? []).filter((plan) => plan.active);
  const application = softwareApplicationJsonLd({ name: "DeployVera", url: "https://deployvera.com/", description: META.home[lang].description ?? "", plans, lang });

  useEffect(() => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    let frame = 0;
    let stopped = false;
    let lastTop: number | null = null;

    const align = (behavior: ScrollBehavior = "auto") => {
      if (stopped) return;
      const target = document.getElementById(id);
      if (!target) return;
      const top = target.getBoundingClientRect().top;
      // `scroll-mt-24` hedefi sabit menünün 96px altına yerleştirir.
      if (Math.abs(top - 96) > 2) target.scrollIntoView({ behavior, block: "start" });
      lastTop = target.getBoundingClientRect().top;
    };

    // İlk geçişi yumuşak yap. Paket kataloğu API'den geldikten sonra üstteki
    // bölümün yüksekliği değişebilir; ResizeObserver bu sırada hash hedefini
    // tekrar sabit menünün altına taşır. Kullanıcı kendisi kaydırmaya başlarsa
    // kontrolü hemen ona bırakırız.
    frame = requestAnimationFrame(() => align("auto"));
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(id);
        const top = target?.getBoundingClientRect().top ?? null;
        if (top !== null && (lastTop === null || Math.abs(top - lastTop) > 2)) align();
      });
    });
    observer.observe(document.documentElement);

    const stop = () => {
      stopped = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
    window.addEventListener("wheel", stop, { passive: true, once: true });
    window.addEventListener("touchstart", stop, { passive: true, once: true });
    window.addEventListener("keydown", stop, { once: true });
    const timeout = window.setTimeout(stop, 4_000);

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      stop();
    };
  }, [location.hash]);

  return (
    <div
      className="nova-landing min-h-screen"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <SiteNav variant="overlay" />
      <StructuredData value={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", "@id": "https://deployvera.com/#organization", name: "DeployVera", url: "https://deployvera.com/", logo: `https://deployvera.com${brandAssets.png512}`, description: "DeployVera is a managed Docker hosting platform from Türkiye for always-on bots, automations and apps, at a fixed monthly price.", sameAs: ["https://github.com/deployvera", "https://www.npmjs.com/package/deployvera-mcp", "https://claude.ai/directory/connectors/deployvera", "https://x.com/deployvera", "https://www.linkedin.com/company/deployvera/"] },
          { "@type": "SoftwareApplication", "@id": "https://deployvera.com/#mcp", name: "DeployVera MCP server", applicationCategory: "DeveloperApplication", operatingSystem: "Web", url: "https://github.com/deployvera/deployvera-mcp", installUrl: "https://mcp.deployvera.com/mcp", publisher: { "@id": "https://deployvera.com/#organization" }, featureList: ["Direct AI integration (MCP)", "Deploy projects from AI coding agents (Claude, Cursor, VS Code, Codex)", "Wait for builds and read build and runtime logs", "Plain-language explanation of failed builds", "Rollback and environment variable management with browser approval"] },
          { ...application, "@id": "https://deployvera.com/#product", publisher: { "@id": "https://deployvera.com/#organization" } },
          { "@type": "FAQPage", mainEntity: motionCopy[lang].faq.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
          { "@type": "WebSite", "@id": "https://deployvera.com/#website", url: "https://deployvera.com/", name: "DeployVera", publisher: { "@id": "https://deployvera.com/#organization" }, inLanguage: ["tr", "en", "zh", "de", "fr"] },
        ],
      }} />
      <NovaHome />
      <SiteFooter />
    </div>
  );
}
