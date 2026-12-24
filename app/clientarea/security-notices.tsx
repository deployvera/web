import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { api, type SecurityNoticeState } from "../api/client";
import { useApi, usePolling } from "../api/use-api";
import { DateText } from "../components/datetime";
import { usePreferences } from "../i18n/context";
import { Card } from "./ui";

export const securityNoticeLabels = {
  INVESTIGATING: { tr: "İnceleniyor", en: "Investigating", de: "In Untersuchung", fr: "En cours d’analyse", zh: "调查中" },
  CONTAINED: { tr: "Kontrol altında", en: "Contained", de: "Eingedämmt", fr: "Contenu", zh: "已遏制" },
  RESOLVED: { tr: "Çözüldü", en: "Resolved", de: "Behoben", fr: "Résolu", zh: "已解决" },
} satisfies Record<SecurityNoticeState, Record<string, string>>;

const descriptions = {
  INVESTIGATING: {
    tr: "Ekibimiz bu projede doğrulanan güvenlik olayını inceliyor.",
    en: "Our team is investigating a confirmed security incident on this project.",
    de: "Unser Team untersucht einen bestätigten Sicherheitsvorfall in diesem Projekt.",
    fr: "Notre équipe analyse un incident de sécurité confirmé sur ce projet.",
    zh: "我们的团队正在调查此项目中已确认的安全事件。",
  },
  CONTAINED: {
    tr: "Ekibimiz olayın yayılmasını sınırladı. İnceleme devam ediyor.",
    en: "Our team has contained the incident. The investigation is ongoing.",
    de: "Unser Team hat den Vorfall eingedämmt. Die Untersuchung läuft weiter.",
    fr: "Notre équipe a contenu l’incident. L’analyse se poursuit.",
    zh: "我们的团队已遏制事件，调查仍在继续。",
  },
  RESOLVED: {
    tr: "Ekibimiz bu güvenlik olayını kapattı.",
    en: "Our team has closed this security incident.",
    de: "Unser Team hat diesen Sicherheitsvorfall abgeschlossen.",
    fr: "Notre équipe a clôturé cet incident de sécurité.",
    zh: "我们的团队已关闭此安全事件。",
  },
};

export function SecurityNotices() {
  const { pick } = usePreferences();
  const state = useApi(() => api.securityNotices().then(result => result.notices), []);
  usePolling(() => void state.refresh(), 60_000, !state.loading);
  if (!state.data?.length) return null;

  return (
    <section aria-labelledby="security-notices-title" data-testid="security-notices">
      <h2 id="security-notices-title" className="mb-3 text-base font-medium text-fg">
        {pick({ tr: "Güvenlik bildirimleri", en: "Security notices", de: "Sicherheitshinweise", fr: "Alertes de sécurité", zh: "安全通知" })}
      </h2>
      <ul className="grid gap-3">
        {state.data.map(notice => {
          const resolved = notice.state === "RESOLVED";
          const Icon = resolved ? ShieldCheck : ShieldAlert;
          return (
            <li key={notice.deploymentId}>
              <Card className={`flex gap-3 p-4 sm:p-5 ${resolved ? "" : "border-warning/30 bg-warning/[0.07]"}`}>
                <Icon size={20} className={`mt-0.5 shrink-0 ${resolved ? "text-accent" : "text-warning dark:text-warning"}`} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg">
                    <Link className="break-words hover:underline" to={`/clientarea/deployments/${notice.deploymentId}`}>{notice.deploymentName}</Link>
                    {" · "}{pick(securityNoticeLabels[notice.state])}
                  </p>
                  {notice.advisory ? <div className="mt-1 text-sm text-panel-muted">
                    <p className="font-medium text-fg">{notice.advisory.cve} · {notice.advisory.component}</p>
                    <p className="mt-1">{pick({
                      tr: "Önerilen yamalı sürüm", en: "Recommended fixed version", de: "Empfohlene korrigierte Version",
                      fr: "Version corrigée recommandée", zh: "建议的修复版本",
                    })} <strong>{notice.advisory.fixedVersion}</strong></p>
                  </div> : <p className="mt-1 text-sm text-panel-muted">{pick(descriptions[notice.state])}</p>}
                  <p className="mt-2 text-xs text-panel-muted"><DateText value={notice.updatedAt} withTime /></p>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
