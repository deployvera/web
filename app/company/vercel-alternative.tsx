import { Check, Minus } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { Route } from "./+types/vercel-alternative";
import PageShell from "../components/page-shell";
import StructuredData from "../components/structured-data";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";
import { VERCEL_PAGE_MODIFIED, vercelAlternateTags } from "./vercel-alternates";

const content = {
  tr: {
    eyebrow: "DeployVera PaaS · Vercel alternatifi",
    pricing: "Paketleri incele",
    startFree: "Ücretsiz hesap oluştur",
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
    ctaButton: "Ücretsiz hesap oluştur",
  },
  en: {
    eyebrow: "DeployVera PaaS · Vercel alternative",
    pricing: "See DeployVera pricing",
    startFree: "Create a free account",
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
    ctaButton: "Create a free account",
  },
 de: {
    startFree: "Kostenloses Konto erstellen",
    fitHeading: "Wann ist verwaltetes Docker die richtige Wahl?",
    category: "Kategorie",
    rows: [
    ],
    sources: "Vercel-Quellen:", dockerSource: "Unterstützung von Dockerfiles", pricingSource: "Preisgestaltung", deploymentsSource: "Bereitstellungen",
    limitsHeading: "Was DeployVera nicht verspricht",
    ctaButton: "Kostenloses Konto erstellen",
  },
 fr: {
    startFree: "Créer un compte gratuit",
    fitHeading: "Quand choisir un hébergement Docker géré ?",
    category: "Catégorie",
    rows: [
    ],
    limitsHeading: "Ce que DeployVera ne promet pas",
    ctaHeading: "Essayez DeployVera sur un vrai projet.",
    ctaButton: "Créer un compte gratuit",
  },
  zh: {
    title: "DeployVera：定价清晰的 PaaS 与 Vercel 替代方案",
    description: "比较 DeployVera 与 Vercel 的 Docker 部署方式、资源限制、构建日志和月付套餐。",
    eyebrow: "DeployVera PaaS · Vercel 替代方案",
    heading: "面向 Docker 应用、定价清晰的 Vercel 替代方案",
    pricing: "查看 DeployVera 套餐",
    startFree: "创建免费账户",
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
    ctaButton: "创建免费账户",
  },
} as const;

const faqByLanguage = {
  tr: {
    heading: "Vercel alternatifi hakkında sık sorulan sorular",
    items: [
      ["DeployVera hangi durumda Vercel alternatifi olabilir?", "Sürekli çalışan Node.js veya Python API’niz, Dockerfile’ınız ya da belirli CPU ve RAM sınırlarıyla çalıştırmak istediğiniz bir web uygulamanız varsa yönetilen Docker modeli uygun olabilir."],
      ["DeployVera doğrudan Dockerfile çalıştırıyor mu?", "Evet. Git deposundaki Dockerfile ile dağıtım yapabilir veya desteklenen projelerde otomatik paketleme seçeneklerinden birini kullanabilirsiniz."],
      ["Vercel’den DeployVera’ya geçerken kodu değiştirmek gerekir mi?", "Projeye göre değişir. Dockerfile kullanan bir HTTP uygulamasında çoğunlukla depo, port ve ortam değişkenlerini tanımlamak yeterlidir. Vercel’e özel Functions veya platform API’leri kullanıyorsanız bunları uzun yaşayan uygulama modeline uyarlamanız gerekebilir."],
    ],
  },
  en: {
    heading: "Frequently asked questions about Vercel alternatives",
    items: [
      ["When can DeployVera be a Vercel alternative?", "Managed Docker can fit when you run a continuously available Node.js or Python API, already use a Dockerfile, or want explicit CPU and memory limits for a web application."],
      ["Does DeployVera run a Dockerfile directly?", "Yes. You can deploy the Dockerfile in your Git repository or use an automatic packaging option for a supported project."],
      ["Do I need to change code when moving from Vercel?", "It depends on the project. A Dockerized HTTP application usually needs its repository, port and environment variables configured. Vercel-specific Functions or platform APIs may need to be adapted to a long-running application model."],
    ],
  },
  de: {
    heading: "Häufige Fragen zu Vercel-Alternativen",
    items: [
      ["Wann kann DeployVera eine Vercel-Alternative sein?", "Managed Docker passt zu dauerhaft laufenden APIs, Dockerfile-Projekten und Anwendungen mit klaren CPU- und RAM-Grenzen."],
      ["Führt DeployVera ein Dockerfile direkt aus?", "Ja. Sie können das Dockerfile im Git-Repository bereitstellen oder eine automatische Paketierung für unterstützte Projekte verwenden."],
      ["Muss ich beim Wechsel Code ändern?", "Das hängt vom Projekt ab. Vercel-spezifische Functions oder Plattform-APIs müssen möglicherweise an ein dauerhaft laufendes Anwendungsmodell angepasst werden."],
    ],
  },
  fr: {
    heading: "Questions fréquentes sur les alternatives à Vercel",
    items: [
      ["Quand DeployVera peut-il remplacer Vercel ?", "Docker géré convient aux API toujours actives, aux projets Dockerfile et aux applications qui nécessitent des limites CPU et RAM explicites."],
      ["DeployVera exécute-t-il directement un Dockerfile ?", "Oui. Vous pouvez déployer le Dockerfile du dépôt Git ou utiliser l’empaquetage automatique d’un projet pris en charge."],
      ["Faut-il modifier le code lors d’une migration ?", "Cela dépend du projet. Les Functions et API propres à Vercel peuvent devoir être adaptées à un modèle d’application à exécution continue."],
    ],
  },
  zh: {
    heading: "关于 Vercel 替代方案的常见问题",
    items: [
      ["DeployVera 何时适合作为 Vercel 替代方案？", "当项目需要持续运行的 API、Dockerfile，或明确的 CPU 与内存限制时，托管 Docker 模式可能更合适。"],
    ],
  },
} as const;

const migrationByLanguage = {
} as const;

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const { title, description } = content[lang];
  return [
    { title }, { name: "description", content: description }, canonicalTag("/vercel-alternative"),
    ...vercelAlternateTags(),
    ...ogTags({ title, description, path: "/vercel-alternative", lang }),
  ];
}

export function VercelAlternativePage() {
  const { lang } = usePreferences();
  const { pathname } = useLocation();
  const copy = content[lang];
  const migration = migrationByLanguage[lang];
  return (
    <PageShell>
      <StructuredData value={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebPage", name: copy.title, url: `https://deployvera.com${pathname}`, description: copy.description, inLanguage: lang, dateModified: VERCEL_PAGE_MODIFIED, author: { "@type": "Person", name: "Yusuf Celal Çelik", url: "https://yusufcelalcelik.com" }, reviewedBy: { "@type": "Person", name: "Yusuf Celal Çelik" } },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "DeployVera", item: "https://deployvera.com/" },
            { "@type": "ListItem", position: 2, name: copy.heading, item: `https://deployvera.com${pathname}` },
          ] },
          { "@type": "FAQPage", mainEntity: faq.items.map(([question, answer]) => ({
            "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
          })) },
        ],
      }} />
      <article>
        <header className="border-b border-line bg-bg-2">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
            <p className="nv-mono font-medium text-accent">{copy.eyebrow}</p>
            <h1 className="mt-5 max-w-4xl text-5xl leading-[1.02] tracking-[-0.055em] text-fg sm:text-7xl">{copy.heading}</h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-fg-muted">{copy.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link viewTransition to="/docker" className="nv-btn nv-btn-primary">{copy.pricing}</Link>
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
          <section>
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.fitHeading}</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">{copy.fit.map((item) => <div key={item} className="flex gap-3 rounded-2xl border border-line bg-surface p-5 text-sm leading-6 text-fg-muted"><Check className="mt-0.5 shrink-0 text-accent" size={18} />{item}</div>)}</div>
          </section>
          <section className="mt-24">
            <h2 className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{copy.comparisonHeading}</h2>
            <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{copy.comparisonLead}</p>
            <div className="mt-9 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <caption className="sr-only">{copy.caption}</caption>
                <thead className="bg-elev"><tr><th scope="col" className="p-4 text-sm font-medium text-fg">{copy.category}</th><th scope="col" className="p-4 text-sm font-medium text-accent">DeployVera</th><th scope="col" className="p-4 text-sm font-medium text-fg">Vercel</th></tr></thead>
                <tbody>{copy.rows.map(([label, deployvera, vercel]) => <tr key={label} className="border-t border-line"><th scope="row" className="p-4 text-sm font-medium text-fg">{label}</th><td className="p-4 text-sm leading-6 text-fg-muted">{deployvera}</td><td className="p-4 text-sm leading-6 text-fg-muted">{vercel}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
          <section className="mt-24 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-accent/35 bg-accent/[0.05] p-7">
              <h2 className="text-2xl tracking-[-0.03em] text-fg">{copy.costHeading}</h2>
              <p className="mt-4 leading-7 text-fg-muted">{copy.costBody}</p>
              <Link viewTransition to="/docker" className="mt-6 inline-flex text-sm font-medium text-accent hover:underline">{copy.costLink} →</Link>
            </div>
            <div className="rounded-3xl border border-line bg-surface p-7">
              <h2 className="text-2xl tracking-[-0.03em] text-fg">{copy.limitsHeading}</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-fg-muted">{copy.limits.map((item) => <li key={item} className="flex gap-3"><Minus className="mt-0.5 shrink-0 text-fg-subtle" size={17} />{item}</li>)}</ul>
            </div>
          </section>
          <section className="mt-24 rounded-3xl border border-line bg-surface p-6 sm:p-9" aria-labelledby="migration-heading">
            <h2 id="migration-heading" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{migration.heading}</h2>
            <p className="mt-5 max-w-3xl leading-7 text-fg-muted">{migration.intro}</p>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2">
              {migration.steps.map((step, index) => <li key={step} className="flex gap-4 rounded-2xl border border-line bg-bg p-5 text-sm leading-6 text-fg-muted"><span className="font-semibold text-accent">{index + 1}.</span>{step}</li>)}
            </ol>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
            </div>
          </section>
          <section className="mt-24" aria-labelledby="vercel-faq-heading">
            <h2 id="vercel-faq-heading" className="text-3xl tracking-[-0.04em] text-fg sm:text-5xl">{faq.heading}</h2>
            <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface px-5 sm:px-7">
              {faq.items.map(([question, answer], index) => (
                <details key={question} className="group py-5" open={index === 0}>
                  <summary className="cursor-pointer list-none pr-8 text-base font-medium text-fg marker:hidden">{question}</summary>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-fg-muted">{answer}</p>
                </details>
              ))}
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
