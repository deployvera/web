import { Link } from "react-router";
import { usePreferences } from "../i18n/context";
import type { Localized } from "../i18n/config";
import type { BillingCurrency } from "../data/currency";
import { formatPrice } from "../data/plans";
import { SETUP_PACKAGES_HREF, primarySetupPrice } from "../data/setup-packages";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

const copy = {
  ask: L("Kurulumu birlikte yapalım mı?", "Want us to set it up with you?", "需要我们与您一起完成安装吗？", "Sollen wir gemeinsam einrichten?", "On fait la mise en place ensemble ?"),
  from: L("Canlıya alma {price}, tek seferlik.", "Go-live {price}, one-time.", "上线服务 {price}，一次性。", "Go-live {price}, einmalig.", "Mise en ligne {price}, ponctuel."),
  link: L("Kurulum paketleri", "Setup packages", "安装套餐", "Einrichtungspakete", "Forfaits de mise en place"),
};

/** Setup offer (primary package: Go-live) with a link to the full setup package list. `row` is the compact card used under the plan cards. */
export default function SetupHint({ currency, href = SETUP_PACKAGES_HREF, className = "", variant = "line" }: { currency: BillingCurrency; href?: string; className?: string; variant?: "line" | "row" }) {
  const { pick, lang } = usePreferences();
  const price = formatPrice(primarySetupPrice(currency), lang, currency);
  if (variant === "row") {
    return (
      <div data-testid="setup-hint" className={`nova-setup ${className}`.trim()}>
        <p><strong>{pick(copy.ask)}</strong> <span>{pick(copy.from).replace("{price}", price)}</span></p>
        <Link to={href} className="nova-setup-link">{pick(copy.link)} <span aria-hidden="true">→</span></Link>
      </div>
    );
  }
  return (
    <p data-testid="setup-hint" className={`text-sm text-fg-muted ${className}`.trim()}>
      {pick(copy.ask)} {pick(copy.from).replace("{price}", price)}{" "}
      <Link to={href} className="font-semibold text-accent underline underline-offset-4">{pick(copy.link)}</Link>
    </p>
  );
}
