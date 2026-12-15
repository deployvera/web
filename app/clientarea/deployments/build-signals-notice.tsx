import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { api } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";
import { buildSignalsFrom, measuredRange, showSignalsWhileBuilding, type BuildSignal } from "./build-signals";

/** Sakin bilgi kutusu: neden uzun sürebilir + kullanıcının yapabileceği. Hata/uyarı tonu kullanılmaz. */
export function BuildSignalsList({ signals, title, lead }: { signals: BuildSignal[]; title: TranslationKey; lead?: TranslationKey }) {
  const { t } = usePreferences();
  if (!signals.length) return null;
  return (
    <section role="note" data-testid="build-signals" className="rounded-xl border border-panel-border bg-panel-bg/60 p-4 text-xs leading-relaxed text-panel-muted">
      <p className="flex items-center gap-2 text-sm font-medium text-fg">
        <Info size={15} aria-hidden="true" className="shrink-0 text-accent" />
        {t(title)}
      </p>
      {lead && <p className="mt-1">{t(lead)}</p>}
      <ul className="mt-3 space-y-3">
        {signals.map((signal) => (
          <li key={signal.code} data-signal={signal.code}>
            <p className="text-fg">{t(`dw.sig.${signal.code}` as TranslationKey, { packages: signal.packages.join(", ") })}</p>
            {signal.measured && (
              <p className="mt-0.5 tabular-nums">
                {t("dw.sigMeasured", { range: measuredRange(signal.measured), basis: t(`dw.sigBasis.${signal.measured.basis}` as TranslationKey) })}
              </p>
            )}
            <p className="mt-0.5"><span className="font-medium text-fg">{t("dw.sigSuggestion")}:</span> {t(`dw.sigFix.${signal.code}` as TranslationKey)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Süren derleme: ilk derlemede hemen, sonrakilerde "Derleniyor" uzun sürünce nedeni gösterir. */
export function RunningBuildSignals({ deploymentId, startedAt, firstBuild }: { deploymentId: string; startedAt: string | null; firstBuild: boolean }) {
  const state = useApi(() => api.deploymentPreflight(deploymentId).then((r) => buildSignalsFrom(r.preflight?.buildSignals)), [deploymentId]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);
  const started = startedAt ? new Date(startedAt).getTime() : Number.NaN;
  const elapsedSeconds = Number.isFinite(started) ? Math.max(0, Math.round((now - started) / 1000)) : null;
  const signals = state.data ?? [];
  if (!showSignalsWhileBuilding({ signals, firstBuild, elapsedSeconds })) return null;
  return (
    <div className="mt-4">
      <BuildSignalsList signals={signals} title="dw.sigRunningTitle" lead={firstBuild ? "dw.sigFirstBuild" : undefined} />
    </div>
  );
}
