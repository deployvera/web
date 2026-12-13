import { ShieldCheck } from "lucide-react";
import { api } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { DateText } from "../../components/datetime";
import { Card } from "../ui";
import { fixableFindings, nvdUrl, severityTone, shortCommit, showPlatformLayerNote, type SeverityTone } from "./security-card-format";

const TONE_CLASS: Record<SeverityTone, string> = {
  danger: "border-danger/30 bg-danger/10 text-danger",
  warning: "border-warning/30 bg-warning/10 text-warning",
  muted: "border-panel-border text-panel-muted",
};
const LEVELS = ["critical", "high", "medium", "low"] as const;

export function SecurityCard({ deploymentId, refreshKey }: { deploymentId: string; refreshKey?: unknown }) {
  const { t } = usePreferences();
  // Arka plan okuması: hata toast üretmez, kart tek satır sessiz metin gösterir.
  const state = useApi(() => api.deploymentSecurity(deploymentId), [deploymentId, refreshKey]);
  const latest = state.data?.security?.latest ?? null;
  const findings = fixableFindings(latest?.top_findings);

  return (
    <Card className="p-4 sm:p-5" data-testid="deployment-security-card">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-fg">
        <ShieldCheck size={15} aria-hidden="true" />
        {t("dp.sec.title")}
      </h2>
      {state.error ? (
        <p role="status" className="mt-2 text-xs text-panel-muted">
          {t("dp.sec.unavailable")}
        </p>
      ) : state.loading && !state.data ? null : !latest ? (
        <p className="mt-2 text-xs text-panel-muted">{t("dp.sec.none")}</p>
      ) : (
        <div className="mt-3 space-y-3">
          <ul className="flex flex-wrap gap-2" aria-label={t("dp.sec.title")}>
            {LEVELS.map((level) => (
              <li key={level} className={`rounded-full border px-2 py-0.5 text-xs ${TONE_CLASS[severityTone(level)]}`}>
                {t(`dp.sec.${level}` as never)}: {latest.counts?.[level] ?? 0}
              </li>
            ))}
          </ul>
          <p className="text-xs text-panel-muted">
            <SecurityLastScan date={latest.scanned_at} commit={shortCommit(latest.commit)} />
          </p>
          {findings.length > 0 ? (
            <div>
              <p className="text-xs font-medium text-fg">{t("dp.sec.fixable")}</p>
              <ul className="mt-1 space-y-1 text-xs text-panel-muted">
                {findings.map((finding) => {
                  const url = nvdUrl(finding.cve);
                  return (
                    <li key={`${finding.cve}-${finding.pkg}`} className="break-words">
                      <span className="font-mono text-fg">{finding.pkg}</span> {finding.installed} → {finding.fixed}{" "}
                      {url ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-2 hover:underline">
                          {finding.cve}
                        </a>
                      ) : finding.cve}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-panel-muted">{t("dp.sec.advice")}</p>
            </div>
          ) : (
            <p className="text-xs text-panel-muted">{t("dp.sec.clean")}</p>
          )}
          {showPlatformLayerNote(latest) ? (
            <p className="text-xs text-panel-muted" data-testid="deployment-security-platform-layer">{t("dp.sec.platform")}</p>
          ) : null}
        </div>
      )}
    </Card>
  );
}

function SecurityLastScan({ date, commit }: { date: string; commit: string }) {
  const { t } = usePreferences();
  const [before, after] = t("dp.sec.last", { date: "\u0000", commit }).split("\u0000");
  return <>{before}<DateText value={date} withTime />{after}</>;
}
