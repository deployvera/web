import { Link } from "react-router";
import { usePreferences } from "../i18n/context";
import { upgradeOfferActive, upgradeOfferEnds, upgradeOrderPath, useUpgradeOffer } from "../lib/upgrade-offer";

  const offer = useUpgradeOffer();
}

const LOCALES = { tr: "tr-TR", en: "en-US", de: "de-DE", fr: "fr-FR", zh: "zh-CN" } as const;

  const { pick, lang } = usePreferences();
  const offer = useUpgradeOffer();
  const on = upgradeOfferActive(offer);
  const ends = upgradeOfferEnds(offer, LOCALES[lang as keyof typeof LOCALES] ?? "en-US");
  const pct = on ? offer.percent : 0;
  return (
    <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
        {on
      </Link>
      {on && withNote && (
        <p className="max-w-xs text-xs text-panel-muted sm:text-right">
          {pick({
            tr: `Sınırlı sayıda kurucu müşteriye özel %${pct} indirim; aboneliğin tüm yenilemelerinde geçerli${ends ? `, ${ends} tarihine kadar` : ""}. Tutar ödeme ekranında gösterilir.`,
            en: `${pct}% off for a limited number of founding customers, on every renewal of the subscription${ends ? `, until ${ends}` : ""}. The amount is shown at checkout.`,
            de: `${pct} % Rabatt für eine begrenzte Zahl an Gründerkunden, bei jeder Verlängerung${ends ? `, bis ${ends}` : ""}. Der Betrag wird im Bezahlfenster angezeigt.`,
            fr: `${pct} % de réduction pour un nombre limité de clients fondateurs, à chaque renouvellement${ends ? `, jusqu'au ${ends}` : ""}. Le montant s'affiche au paiement.`,
            zh: `面向限量创始客户的 ${pct}% 折扣，适用于订阅的每次续费${ends ? `（截至 ${ends}）` : ""}。金额以结账页面为准。`,
          })}
        </p>
      )}
    </div>
  );
}
