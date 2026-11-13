import { Link } from "react-router";
import { usePreferences } from "../i18n/context";
import type { Localized } from "../i18n/config";
import type { BillingCurrency } from "../data/currency";
import { formatPrice } from "../data/plans";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

const copy = {
  ask: L("Kurulumu birlikte yapalım mı?", "Want us to set it up with you?", "需要我们与您一起完成安装吗？", "Sollen wir gemeinsam einrichten?", "On fait la mise en place ensemble ?"),
  link: L("Kurulum paketleri", "Setup packages", "安装套餐", "Einrichtungspakete", "Forfaits de mise en place"),
};

  const { pick, lang } = usePreferences();
  return (
    <p data-testid="setup-hint" className={`text-sm text-fg-muted ${className}`.trim()}>
      {pick(copy.ask)} {pick(copy.from).replace("{price}", price)}{" "}
      <Link to={href} className="font-semibold text-accent underline underline-offset-4">{pick(copy.link)}</Link>
    </p>
  );
}
