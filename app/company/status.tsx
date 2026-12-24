import type { Route } from "./+types/status";
import { Activity, CircleCheck, CircleX, ExternalLink, Globe2, RefreshCw } from "lucide-react";
import PageShell from "../components/page-shell";
import { api } from "../api/client";
import { useApi } from "../api/use-api";
import { usePreferences } from "../i18n/context";
import { canonicalTag, ogTags, langFromMatches } from "../i18n/meta";

export function meta({ matches }: Route.MetaArgs) {
  const lang = langFromMatches(matches);
  const title = `${copy[lang].title} — DeployVera`;
  const description = copy[lang].lead;
  return [{ title }, { name: "description", content: description }, canonicalTag("/status"), ...ogTags({ title, description, path: "/status", lang })];
}

const copy = {
  tr: { eyebrow: "Sistem durumu", title: "DeployVera servis erişimi", lead: "Web uygulamasını ve kontrol paneli API'sini canlı olarak kontrol edin; olay geçmişi ve bakım duyuruları için ayrıntılı durum merkezini açın.", web: "Web uygulaması", api: "Kontrol paneli API'si", history: "Olay geçmişi ve bakım duyuruları", ok: "Çalışıyor", bad: "Şu anda yanıt vermiyor", checking: "Kontrol ediliyor", refresh: "Tekrar kontrol et", checked: "Son kontrol", details: "Ayrıntılı durum merkezini aç" },
  en: { eyebrow: "System status", title: "DeployVera service availability", lead: "Check the web application and control panel API live, then open the detailed status centre for incident history and maintenance notices.", web: "Web application", api: "Control panel API", history: "Incident history and maintenance", ok: "Operational", bad: "Not responding right now", checking: "Checking", refresh: "Check again", checked: "Last checked", details: "Open detailed status centre" },
 de: { eyebrow: "Systemstatus", title: "DeployVera-Service-Verfügbarkeit", lead: "Überprüfen Sie die Webanwendung und die API des Panels live. Störungsverlauf und Wartungen finden Sie auf der ausführlichen Statusseite.", web: "Web-Anwendung", api: "Panel-API", history: "Störungsverlauf und Wartung", ok: "Betriebsbereit", bad: "Derzeit keine Antwort", checking: "Wird geprüft", refresh: "Erneut prüfen", checked: "Zuletzt geprüft", details: "Ausführliche Statusseite öffnen" },
 fr: { eyebrow: "État du système", title: "Disponibilité du service DeployVera", lead: "Vérifiez en direct l’application web et l’API du panneau. L’historique des incidents et les maintenances sont sur la page d’état détaillée.", web: "Application Web", api: "API du panneau", history: "Incidents et maintenance", ok: "Opérationnel", bad: "Ne répond pas actuellement", checking: "Vérification", refresh: "Revérifier", checked: "Dernière vérification", details: "Ouvrir la page d’état détaillée" },
  zh: { eyebrow: "系统状态", title: "DeployVera 服务可用性", lead: "实时检查 Web 应用和控制面板 API，并在详细状态中心查看事件历史和维护通知。", web: "Web 应用", api: "控制面板 API", history: "事件历史与维护", ok: "运行正常", bad: "当前无响应", checking: "检查中", refresh: "重新检查", checked: "上次检查", details: "打开详细状态中心" },
};

export default function Status() {
  const { lang } = usePreferences();
  const c = copy[lang];
  const state = useApi(() => api.health(), []);
  const ok = Boolean(state.data) && !state.error;
  const checkedAt = state.data?.timestamp ? new Date(state.data.timestamp) : state.lastLoadedAt ? new Date(state.lastLoadedAt) : null;
  const checkedLabel = checkedAt ? new Intl.DateTimeFormat(lang === "de" ? "de-DE" : lang === "fr" ? "fr-FR" : lang === "zh" ? "zh-CN" : lang === "en" ? "en-GB" : "tr-TR", { dateStyle: "medium", timeStyle: "medium" }).format(checkedAt) : null;

  return (
    <PageShell>
      <div className="mx-auto min-h-[70vh] max-w-5xl px-5 py-24 sm:px-6 sm:py-32">
        <p className="nv-mono font-medium text-accent">{c.eyebrow}</p>
        <h1 className="mt-5 text-5xl tracking-[-0.05em] text-fg sm:text-7xl">{c.title}</h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-fg-muted">{c.lead}</p>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          <section className="flex items-center justify-between gap-5 rounded-3xl border border-line bg-surface p-6 sm:p-7"><div className="flex items-center gap-4"><Globe2 className="text-accent" /><div><h2 className="font-semibold text-fg">{c.web}</h2><p className="mt-1 text-sm text-success">{c.ok}</p></div></div><CircleCheck className="text-success" aria-label={c.ok} /></section>
          <section aria-live="polite" className="flex items-center justify-between gap-5 rounded-3xl border border-line bg-surface p-6 sm:p-7"><div className="flex items-center gap-4"><Activity className="text-accent" /><div><h2 className="font-semibold text-fg">{c.api}</h2><p className={`mt-1 text-sm ${!state.loading && !ok ? "text-danger" : "text-fg-muted"}`}>{state.loading ? c.checking : ok ? c.ok : c.bad}</p></div></div>{state.loading ? <span className="h-3 w-3 animate-pulse rounded-full bg-brand" aria-label={c.checking} /> : ok ? <CircleCheck className="text-success" aria-label={c.ok} /> : <CircleX className="text-danger" aria-label={c.bad} />}</section>
        </div>
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-sm font-medium text-fg">{c.history}</p>{checkedLabel && <p className="mt-1 text-xs text-fg-subtle">{c.checked}: <time dateTime={checkedAt!.toISOString()}>{checkedLabel}</time></p>}</div>
          <div className="flex flex-wrap gap-3"><button type="button" onClick={() => void state.reload()} disabled={state.loading} className="nv-btn nv-btn-ghost inline-flex items-center gap-2 bg-surface disabled:opacity-60"><RefreshCw size={15} className={state.loading ? "animate-spin" : ""} />{c.refresh}</button><a href="https://status.deployvera.com" target="_blank" rel="noopener noreferrer" className="nv-btn nv-btn-primary inline-flex items-center gap-2">{c.details}<ExternalLink size={15} /></a></div>
        </div>
      </div>
    </PageShell>
  );
}
