import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";
import { usePreferences } from "../i18n/context";
import { trackJourney } from "../marketing/analytics";
import { upgradeOfferActive, upgradeOfferEnds, upgradeOrderPath, useUpgradeOffer } from "../lib/upgrade-offer";

/** upgrade_prompt: özellik kapısı/öneri; limit_warning: kaynak limitine yaklaşma uyarısı. */
type UpgradeSource = "upgrade_prompt" | "limit_warning";
const SHOWN_AGAIN_AFTER_MS = 10 * 60 * 1000;
const lastShown = new Map<UpgradeSource, number>();

/** Aynı kart yeniden çizildiğinde olay şişmesin: kaynak başına 10 dakikada bir "gösterildi". */
function trackShown(source: UpgradeSource) {
  const now = Date.now();
  if (now - (lastShown.get(source) ?? 0) < SHOWN_AGAIN_AFTER_MS) return;
  lastShown.set(source, now);
  trackJourney(source, "entered");
}

/** Studio yükseltme bağlantısı; indirim kodu public config'ten gelmez; e-posta bağlantısındaki ?discount= sipariş sayfasında okunur. */
export function UpgradeLink({ children, source = "upgrade_prompt", onClick, ...props }: Omit<React.ComponentProps<typeof Link>, "to"> & { children: ReactNode; source?: UpgradeSource }) {
  const offer = useUpgradeOffer();
  return <Link {...props} to={upgradeOrderPath(offer)} onClick={(event) => { onClick?.(event); trackJourney(source, "attempted"); }}>{children}</Link>;
}

const LOCALES = { tr: "tr-TR", en: "en-US", de: "de-DE", fr: "fr-FR", zh: "zh-CN" } as const;

/** Dashboard ve limit uyarılarındaki indirim kartı CTA'sı; indirim kapalıysa sade "Studio'ya geç". */
export function UpgradeCta({ className, withNote = true, source = "upgrade_prompt" }: { className?: string; withNote?: boolean; source?: UpgradeSource }) {
  const { pick, lang } = usePreferences();
  const offer = useUpgradeOffer();
  const on = upgradeOfferActive(offer);
  const ends = upgradeOfferEnds(offer, LOCALES[lang as keyof typeof LOCALES] ?? "en-US");
  const pct = on ? offer.percent : 0;
  useEffect(() => { trackShown(source); }, [source]);
  return (
    <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
      <Link to={upgradeOrderPath(offer)} onClick={() => trackJourney(source, "attempted")} className={className ?? "nv-btn nv-btn-primary panel-btn-sm shrink-0"}>
        {on
          ? pick({ tr: "İndirimli Studio'ya Geç →", en: "Get Studio with the discount →", de: "Studio mit Rabatt wählen →", fr: "Studio avec la réduction →", zh: "以折扣价升级 Studio →" })
          : pick({ tr: "Studio'ya Geç →", en: "Upgrade to Studio →", de: "Auf Studio upgraden →", fr: "Passer à Studio →", zh: "升级至 Studio →" })}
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
