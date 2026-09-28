import { Check, Minus } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { Route } from "./+types/vercel-alternative";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";

const content = {
  tr: {
    eyebrow: "DeployVera PaaS · Vercel alternatifi",
    pricing: "Paketleri incele",
    fitHeading: "Yönetilen Docker ne zaman uygun?",
    comparisonHeading: "DeployVera ve Vercel: hangi projeye hangisi uygun?",
    comparisonLead: "Bu tablo bir “her koşulda daha iyi” iddiası değildir. Özellikler ve fiyatlar değişebilir; karar vermeden önce Vercel’in güncel resmi kaynaklarını kontrol edin.",
    caption: "DeployVera ve Vercel kullanım modeli karşılaştırması",
    category: "Konu",
    rows: [
      ["Yayın ve izleme", "Build ve uygulama logları; tutulan başarılı imaja sınırlı geri dönüş", "Önizleme dağıtımları, loglar ve anında geri dönüş"],
      ["En uygun kullanım", "Belirli kaynaklarla çalışan Docker web/API projesi", "Frontend, önizleme ve otomatik ölçekleme öncelikli proje"],
    ],
    sources: "Vercel kaynakları:", dockerSource: "Dockerfile desteği", pricingSource: "fiyatlandırma", deploymentsSource: "dağıtımlar",
    costHeading: "Öngörülebilir fiyat burada ne demek?",
    costLink: "Canlı paketleri incele",
    limitsHeading: "DeployVera’nın henüz sunmadıkları",
    ctaHeading: "DeployVera’yı gerçek bir projede deneyin.",
    motto: "Gönder. Yayınla. Bitti.",
  },
  en: {
    eyebrow: "DeployVera PaaS · Vercel alternative",
    pricing: "See DeployVera pricing",
    fitHeading: "When is managed Docker a good fit?",
    comparisonHeading: "DeployVera vs Vercel: which fits your project?",
    comparisonLead: "This is a fit comparison, not a claim that one platform is universally better. Capabilities and pricing can change; check Vercel’s current official sources before deciding.",
    caption: "DeployVera and Vercel platform fit comparison",
    category: "Category",
    rows: [
      ["Deploy and observe", "Build and app logs; limited rollback to retained successful images", "Preview deployments, logs and instant rollback"],
      ["Best fit", "Docker web/API app with defined resources", "Frontend, previews and automatic scaling as priorities"],
    ],
    sources: "Vercel sources:", dockerSource: "Dockerfile support", pricingSource: "pricing", deploymentsSource: "deployments",
    costHeading: "What predictable pricing means here",
    costLink: "Review live plans",
    limitsHeading: "What DeployVera does not promise",
    ctaHeading: "Try DeployVera on a real project.",
  },
 de: {
    fitHeading: "Wann ist verwaltetes Docker die richtige Wahl?",
    category: "Kategorie",
    rows: [
    ],
    sources: "Vercel-Quellen:", dockerSource: "Unterstützung von Dockerfiles", pricingSource: "Preisgestaltung", deploymentsSource: "Bereitstellungen",
    limitsHeading: "Was DeployVera nicht verspricht",
  },
 fr: {
    fitHeading: "Quand choisir un hébergement Docker géré ?",
    category: "Catégorie",
    rows: [
    ],
    limitsHeading: "Ce que DeployVera ne promet pas",
    ctaHeading: "Essayez DeployVera sur un vrai projet.",
  },
  zh: {
    title: "DeployVera：定价清晰的 PaaS 与 Vercel 替代方案",
    description: "比较 DeployVera 与 Vercel 的 Docker 部署方式、资源限制、构建日志和月付套餐。",
    eyebrow: "DeployVera PaaS · Vercel 替代方案",
    heading: "面向 Docker 应用、定价清晰的 Vercel 替代方案",
    pricing: "查看 DeployVera 套餐",
    fitHeading: "何时适合使用托管 Docker？",
    comparisonHeading: "DeployVera 与 Vercel：哪种更适合你的项目？",
    comparisonLead: "此表用于比较适用场景，并不表示某个平台适合所有项目。功能和价格可能变化；决定前请查看 Vercel 的最新官方资料。",
    caption: "DeployVera 与 Vercel 适用场景对比",
    rows: [
      ["部署与监控", "构建和应用日志；可有限回退到仍保留镜像的成功版本", "预览部署、日志和即时回退"],
      ["适用场景", "需要明确资源边界的 Docker Web/API 应用", "优先考虑前端、预览和自动扩缩容的项目"],
    ],
    sources: "Vercel 官方资料：", dockerSource: "Dockerfile 支持", pricingSource: "定价", deploymentsSource: "部署",
    costHeading: "这里的定价清晰意味着什么？",
    costLink: "查看当前套餐",
    limitsHeading: "DeployVera 目前不承诺什么？",
    motto: "推送。部署。完成。",
  },
} as const;

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const { title, description } = content[lang];
  return [
    { title }, { name: "description", content: description }, canonicalTag("/vercel-alternative"),
    ...ogTags({ title, description, path: "/vercel-alternative", lang }),
  ];
}

export function VercelAlternativePage() {
  const { lang } = usePreferences();
  const { pathname } = useLocation();
  const copy = content[lang];
  return (
    <PageShell>
      <article>
        <header className="border-b border-line bg-bg-2">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
            <h1 className="mt-5 max-w-4xl text-5xl leading-[1.02] tracking-[-0.055em] text-fg sm:text-7xl">{copy.heading}</h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-fg-muted">{copy.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
          <section>
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.fitHeading}</h2>
          </section>
          <section className="mt-24">
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.comparisonHeading}</h2>
            <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{copy.comparisonLead}</p>
            <div className="mt-9 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <caption className="sr-only">{copy.caption}</caption>
                <tbody>{copy.rows.map(([label, deployvera, vercel]) => <tr key={label} className="border-t border-line"><th scope="row" className="p-4 text-sm font-medium text-fg">{label}</th><td className="p-4 text-sm leading-6 text-fg-muted">{deployvera}</td><td className="p-4 text-sm leading-6 text-fg-muted">{vercel}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
          <section className="mt-24 grid gap-6 lg:grid-cols-2">
              <h2 className="text-2xl tracking-[-0.03em] text-fg">{copy.costHeading}</h2>
              <p className="mt-4 leading-7 text-fg-muted">{copy.costBody}</p>
            </div>
            <div className="rounded-3xl border border-line bg-surface p-7">
              <h2 className="text-2xl tracking-[-0.03em] text-fg">{copy.limitsHeading}</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-fg-muted">{copy.limits.map((item) => <li key={item} className="flex gap-3"><Minus className="mt-0.5 shrink-0 text-fg-subtle" size={17} />{item}</li>)}</ul>
            </div>
          </section>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl tracking-[-0.04em] sm:text-5xl">{copy.ctaHeading}</h2>
          </section>
        </div>
      </article>
    </PageShell>
  );
}

export default VercelAlternativePage;
