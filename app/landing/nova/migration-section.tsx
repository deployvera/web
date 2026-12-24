import type { CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import type { BillingCurrency } from "../../data/currency";
import { formatPrice } from "../../data/plans";
import type { Localized } from "../../i18n/config";
import { usePreferences } from "../../i18n/context";
import { SETUP_PACKAGES, setupPackagePrice, setupRequestPath } from "../../data/setup-packages";
import { packageCopy, setupCopy } from "../../components/setup-packages";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

const copy = {
  eyebrow: L("Taşıma hizmeti", "Migration service", "迁移服务", "Migrationsservice", "Service de migration"),
  title: L("Vercel, Netlify ya da Heroku'dan mı geliyorsunuz?", "Coming from Vercel, Netlify or Heroku?", "正在使用 Vercel、Netlify 或 Heroku？", "Kommen Sie von Vercel, Netlify oder Heroku?", "Vous venez de Vercel, Netlify ou Heroku ?"),
  titleEm: L("Taşımayı biz yapalım.", "We'll do the move.", "迁移交给我们。", "Den Umzug übernehmen wir.", "On s'occupe du déménagement."),
  lead: L(
    "Taşıma paketiyle en fazla 3 uygulamanızı ve 1 veritabanını (Supabase veya Heroku Postgres dahil) biz DeployVera'ya taşırız. Tek seferlik, isteğe bağlı bir hizmettir; isterseniz her zaman ücretsiz olarak kendiniz taşıyabilirsiniz.",
    "With the Migration package we move up to 3 apps and 1 database (including Supabase or Heroku Postgres) to DeployVera. It is a one-time, optional service, and you can always migrate yourself for free.",
    "迁移套餐由我们把最多 3 个应用和 1 个数据库（包括 Supabase 或 Heroku Postgres）迁到 DeployVera。这是一次性、可选的服务，你也可以随时免费自行迁移。",
    "Mit dem Migrationspaket ziehen wir bis zu 3 Apps und 1 Datenbank (auch Supabase oder Heroku Postgres) zu DeployVera um. Ein einmaliger, optionaler Service; Sie können jederzeit kostenlos selbst migrieren.",
    "Avec le forfait Migration, nous migrons jusqu'à 3 applications et 1 base de données (Supabase ou Heroku Postgres inclus) vers DeployVera. Service ponctuel et facultatif ; vous pouvez toujours migrer vous-même gratuitement.",
  ),
  primary: L("Canlıya alma iste", "Request go-live", "申请上线服务", "Go-live anfragen", "Demander la mise en ligne"),
  guide: L("Kendiniz taşıyın: rehber", "Move it yourself: guide", "自行迁移：指南", "Selbst umziehen: Anleitung", "Migrer soi-même : guide"),
  short: {
    golive: L("Botunuzu sizin yerinize yayına alalım", "We put your bot live for you", "我们替你让机器人上线", "Wir schalten Ihren Bot für Sie live", "Nous mettons votre bot en ligne"),
    quick: L("1 uygulama, alan adı + SSL", "1 app, domain + SSL", "1 个应用，域名 + SSL", "1 App, Domain + SSL", "1 application, domaine + SSL"),
    migration: L("En fazla 3 uygulama + 1 veritabanı", "Up to 3 apps + 1 database", "最多 3 个应用 + 1 个数据库", "Bis zu 3 Apps + 1 Datenbank", "Jusqu'à 3 applications + 1 base de données"),
    agency: L("10 müşteri projesi + çalıştay", "10 client projects + workshop", "10 个客户项目 + 工作坊", "10 Kundenprojekte + Workshop", "10 projets clients + atelier"),
  },
  recommended: L("Önerilen", "Recommended", "推荐", "Empfohlen", "Recommandé"),
};

const GUIDE_PATH: Record<string, string> = {
  tr: "/tr/vercel-alternatifi", en: "/vercel-alternative", zh: "/zh/vercel-alternative", de: "/de/vercel-alternative", fr: "/fr/vercel-alternative",
};

/** Compact homepage section for the paid setup packages; Migration is the primary offer. Prices come from SETUP_PACKAGES only. */
export default function MigrationSection({ currency }: { currency: BillingCurrency }) {
  const { lang, pick } = usePreferences();
  return (
    <section id="migration" className="nova-section nova-migration" aria-labelledby="migration-heading" data-testid="home-migration">
      <header className="nova-head" data-reveal>
        <span className="nova-chip nova-chip-accent">{pick(copy.eyebrow)}</span>
        <h2 id="migration-heading">{pick(copy.title)}<em>{pick(copy.titleEm)}</em></h2>
        <p className="nova-migration-lead">{pick(copy.lead)}</p>
      </header>
      <ul className="nova-migration-list">
        {SETUP_PACKAGES.map((pkg, i) => (
          <li key={pkg.id} className={pkg.id === "golive" ? "is-primary" : undefined} data-setup-package={pkg.id} data-reveal style={{ "--i": i } as CSSProperties}>
            <div className="nova-migration-name">
              <strong>{pick(packageCopy[pkg.id].name)}</strong>
              {pkg.id === "golive" && <span className="nova-migration-tag">{pick(copy.recommended)}</span>}
              <span>{pick(copy.short[pkg.id])}</span>
            </div>
            <p className="nova-migration-price">
              <b>{formatPrice(setupPackagePrice(pkg, currency), lang, currency)}</b>
              <span>{pick(setupCopy.oneTime)} · {pick(setupCopy.days).replace("{n}", String(pkg.businessDays))}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className="nova-migration-actions" data-reveal>
        <Link className="nova-button nova-button-primary" to={setupRequestPath("golive")}>{pick(copy.primary)} <i><ArrowRight size={16} aria-hidden="true" /></i></Link>
        <Link className="nova-button nova-button-ghost" to={GUIDE_PATH[lang] ?? GUIDE_PATH.en}>{pick(copy.guide)}</Link>
      </div>
    </section>
  );
}
