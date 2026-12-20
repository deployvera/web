import type { Route } from "./+types/support";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { CheckCircle2, Clock, MessageCircle, MessageSquarePlus, Send } from "lucide-react";
import { api, type ApiDeployment, type ApiService, type ApiTicket, type TicketDepartment, type TicketPriority } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { DateText } from "../../components/datetime";
import { Card, PageHeader, StatusBadge, AsyncSection, MetricCard, RefreshButton } from "../ui";
import { usePreferences } from "../../i18n/context";
import { formatTicketNumber } from "../../lib/ticket-number";
import type { TranslationKey } from "../../i18n/translations";
import { AttachmentPicker } from "./ticket-attachments";
import { parseTicketPrefill } from "./ticket-prefill";
import { OSS_APPLICATION_MESSAGE, OSS_APPLICATION_SUBJECT, isOssApplication } from "./oss-application";
import { internalMode } from "../../lib/internal-mode";

export function meta({ matches }: Route.MetaArgs) { return metaFor("support", langFromMatches(matches)); }

const DEPARTMENTS: Array<[TicketDepartment, TranslationKey]> = [
  ["TECHNICAL", "pa.deptTechnical"], ["SALES", "pa.deptSales"], ["BILLING", "pa.deptBilling"],
];
/** Dahili kurulumda satış ve faturalama birimi yoktur; yalnız teknik destek seçilebilir (eski kayıtlar gösterim için DEPARTMENTS'te kalır). */
const SELECTABLE_DEPARTMENTS = internalMode ? DEPARTMENTS.filter(([item]) => item === "TECHNICAL") : DEPARTMENTS;
const PRIORITIES: Array<[TicketPriority, TranslationKey]> = [
  ["LOW", "pa.priorityLow"], ["NORMAL", "pa.priorityNormal"], ["HIGH", "pa.priorityHigh"],
];
const priorityKey = (value: TicketPriority) => PRIORITIES.find(([item]) => item === value)?.[1] ?? "pa.priorityNormal";
const departmentKey = (value: TicketDepartment) => DEPARTMENTS.find(([item]) => item === value)?.[1] ?? "pa.deptTechnical";
const badgeStatus = (status: ApiTicket["status"]) => status === "CLOSED" ? "closed" : status === "WAITING_CUSTOMER" ? "answered" : "open";
const ticketNumber = (ticket: { number: string | number; department?: string | null; created_at?: string | null }) => formatTicketNumber(ticket);

const COPY = {
  summary: { tr: "Talep özeti", en: "Ticket summary", de: "Ticket-Übersicht", fr: "Résumé des tickets", zh: "工单概览" },
  related: { tr: "İlgili hizmet (isteğe bağlı)", en: "Related service (optional)", de: "Zugehöriger Dienst (optional)", fr: "Service concerné (facultatif)", zh: "相关服务（可选）" },
};

export default function Support() {
  const { t, pick } = usePreferences();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const pilotApplication = searchParams.get("pilot") === "design-partner";
  const pilotCopy = {
    title: pick({ tr: "30 günlük tasarım ortağı pilotu", en: "30-day design partner pilot", de: "30-tägiger Design-Partner-Pilot", fr: "Pilote partenaire de conception de 30 jours", zh: "30 天设计合作伙伴试点" }),
    lead: pick({ tr: "Doğrulanmış hesabınız ve bağlı GitHub deponuz uygunsa pilot hemen başlar. Kart veya yönetici onayı gerekmez.", en: "If your verified account and connected GitHub repository are eligible, the pilot starts immediately. No card or administrator approval is required.", de: "Wenn Ihr verifiziertes Konto und verbundenes GitHub-Repository geeignet sind, startet der Pilot sofort. Keine Karte oder Administratorfreigabe erforderlich.", fr: "Si votre compte vérifié et le dépôt GitHub connecté sont éligibles, le pilote démarre immédiatement. Aucune carte ni approbation administrateur requise.", zh: "如果您的已验证账户和已连接的 GitHub 仓库符合条件，试点将立即开始。无需银行卡或管理员批准。" }),
    project: pick({ tr: "Proje adı", en: "Project name", de: "Projektname", fr: "Nom du projet", zh: "项目名称" }),
    repo: pick({ tr: "GitHub depo adresi", en: "GitHub repository URL", de: "GitHub-Repository-URL", fr: "URL du dépôt GitHub", zh: "GitHub 仓库 URL" }),
    stack: pick({ tr: "Teknoloji yığını (isteğe bağlı)", en: "Technology stack (optional)", de: "Technologie-Stack (optional)", fr: "Pile technologique (facultatif)", zh: "技术栈（可选）" }),
    launch: pick({ tr: "Hedef yayın tarihi (isteğe bağlı)", en: "Target launch date (optional)", de: "Geplantes Startdatum (optional)", fr: "Date de lancement souhaitée (facultatif)", zh: "预计上线日期（可选）" }),
    start: pick({ tr: "Pilotu başlat", en: "Start pilot", de: "Pilot starten", fr: "Démarrer le pilote", zh: "启动试点" }),
    started: pick({ tr: "Pilotunuz başlatıldı. Hizmetler bölümünden uygulamanızı oluşturmaya devam edebilirsiniz.", en: "Your pilot has started. Continue by creating your application from Services.", de: "Ihr Pilot wurde gestartet. Erstellen Sie Ihre Anwendung im Bereich Dienste.", fr: "Votre pilote a démarré. Continuez en créant votre application dans Services.", zh: "您的试点已启动。请在“服务”中创建您的应用程序。" }),
  };
  const state = useApi(() => api.tickets().then((result) => result.tickets), []);
  const resources = useApi(() => Promise.all([api.services(), api.deployments()]).then(([services, deployments]) => ({ services: services.services, deployments: deployments.deployments })), []);
  const [composing, setComposing] = useState(() => searchParams.get("new") === "1");
  // Başka sayfalardan önceden doldurma: `?department=`, `?subject=` ve `?deployment=` (yalnız `?new=1` ile).
  const prefill = parseTicketPrefill(searchParams);
  const [department, setDepartment] = useState<TicketDepartment>(internalMode ? "TECHNICAL" : prefill.department);
  const [priority, setPriority] = useState<TicketPriority>("NORMAL");
  const ossApplication = isOssApplication(searchParams);
  const [subject, setSubject] = useState(ossApplication ? pick(OSS_APPLICATION_SUBJECT) : prefill.subject);
  const [message, setMessage] = useState(ossApplication ? pick(OSS_APPLICATION_MESSAGE) : "");
  const [projectName, setProjectName] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [stack, setStack] = useState("");
  const [targetLaunchDate, setTargetLaunchDate] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [deploymentId, setDeploymentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [pilotStarted, setPilotStarted] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploadWarning, setUploadWarning] = useState(false);

  const prefillDeployment = prefill.deploymentId;
  useEffect(() => {
    if (!prefillDeployment || !resources.data) return;
    const match = resources.data.deployments.find((item) => item.id === prefillDeployment);
    if (!match) return;
    setServiceId(match.service_id);
    setDeploymentId(match.id);
  }, [prefillDeployment, resources.data]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pilotApplication ? (!projectName.trim() || !repoUrl.trim()) : (!subject.trim() || !message.trim())) return;
    setBusy(true); setError(null);
    try {
      if (pilotApplication) {
        await api.claimDesignPartnerPilot({ projectName: projectName.trim(), repoUrl: repoUrl.trim(), stack: stack.trim() || undefined, targetLaunchDate: targetLaunchDate || undefined });
        setPilotStarted(true); setComposing(false); setSearchParams({}, { replace: true });
        return;
      }
      const created = await api.createTicket({ department, priority, subject: subject.trim(), message: message.trim(), serviceId: serviceId || undefined, deploymentId: deploymentId || undefined });
      const messageId = created.ticket.messages?.find((item) => item.sender_role === "CUSTOMER")?.id;
      let attachmentFailed = false;
      if (messageId) {
        for (const file of files) {
          try { await api.uploadTicketAttachment(created.ticket.id, messageId, file); }
          catch { attachmentFailed = true; }
        }
      } else if (files.length) attachmentFailed = true;
      setUploadWarning(attachmentFailed);
      setSent(true); setComposing(false); setSubject(""); setMessage(""); setFiles([]); setServiceId(""); setDeploymentId(""); setSearchParams({}, { replace: true });
      await state.reload();
    } catch (caught) { setError(apiMessage(caught)); }
    finally { setBusy(false); }
  };

  const services = resources.data?.services ?? [];
  const deployments = (resources.data?.deployments ?? []).filter((deployment) => !serviceId || deployment.service_id === serviceId);
  const serviceName = (service: ApiService) => service.label?.trim() || pick(service.plan_name);
  const tickets = state.data ?? [];
  const openTickets = tickets.filter((ticket) => ticket.status === "WAITING_SUPPORT");
  const answeredTickets = tickets.filter((ticket) => ticket.status === "WAITING_CUSTOMER");
  const closedTickets = tickets.filter((ticket) => ticket.status === "CLOSED");

  return <div className="space-y-8">
    <PageHeader title={t("pa.supportTitle")} description={t("pa.supportLead")} action={<div className="flex gap-2"><RefreshButton onRefresh={state.reload} lastLoadedAt={state.lastLoadedAt} /><button type="button" onClick={() => { const next = !composing; setComposing(next); setSent(false); setUploadWarning(false); setError(null); if (!next) setFiles([]); setSearchParams(next ? { new: "1" } : {}, { replace: true }); }} className={`nv-btn ${composing ? "nv-btn-ghost" : "nv-btn-primary"} inline-flex items-center gap-2`}><MessageSquarePlus size={15} />{t("pa.newTicket")}</button></div>} />
    <details className="calm-section"><summary>{pick(COPY.summary)}</summary>
    <div data-tour="support-summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard icon={MessageCircle} label={t("pa.metricTotalTickets")} value={state.data ? tickets.length : "—"} tone="blue" />
      <MetricCard icon={Clock} label={t("pa.metricOpenTickets")} value={state.data ? openTickets.length : "—"} tone="violet" />
      <MetricCard icon={MessageSquarePlus} label={t("pa.metricAnsweredTickets")} value={state.data ? answeredTickets.length : "—"} tone="amber" />
      <MetricCard icon={CheckCircle2} label={t("pa.metricClosedTickets")} value={state.data ? closedTickets.length : "—"} tone="emerald" />
    </div>
    </details>
    {sent && <div className="rounded-2xl border border-success/25 bg-success/[0.07] p-5 text-sm text-fg">{t("pa.ticketCreated")}</div>}
    {uploadWarning && <div role="alert" className="rounded-2xl border border-warning/25 bg-warning/[0.07] p-5 text-sm text-fg">{pick({ tr: "Talep oluşturuldu ancak eklerden biri güvenli biçimde yüklenemedi. Talep içinden yeniden deneyebilirsiniz.", en: "The ticket was created, but one attachment could not be uploaded safely. You can try again from the ticket.", de: "Das Ticket wurde erstellt, aber ein Anhang konnte nicht sicher hochgeladen werden. Versuchen Sie es im Ticket erneut.", fr: "Le ticket a été créé, mais une pièce jointe n’a pas pu être chargée en toute sécurité. Réessayez depuis le ticket.", zh: "工单已创建，但有一个附件未能安全上传。您可以在工单中重试。" })}</div>}
    {pilotStarted && <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-success/25 bg-success/[0.07] p-5 text-sm text-fg"><span>{pilotCopy.started}</span><Link to="/clientarea/services" className="nv-btn nv-btn-ghost panel-btn-sm">{pick({ tr: "Hizmetleri aç", en: "Open services", de: "Dienste öffnen", fr: "Ouvrir les services", zh: "打开服务" })}</Link></div>}
    {composing && <Card className="p-5 sm:p-6"><h2 className="text-sm font-semibold text-fg">{pilotApplication ? pilotCopy.title : t("pa.newTicketHeading")}</h2>{pilotApplication && <p className="mt-2 text-xs leading-5 text-panel-muted">{pilotCopy.lead}</p>}<form onSubmit={(event) => void handleSubmit(event)} className="mt-5 space-y-4">
      {pilotApplication ? <>
        <label className="block text-xs font-medium text-panel-muted">{pilotCopy.project}<input minLength={2} maxLength={120} value={projectName} onChange={(event) => setProjectName(event.target.value)} required className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /></label>
        <label className="block text-xs font-medium text-panel-muted">{pilotCopy.repo}<input type="url" placeholder="https://github.com/owner/repository.git" value={repoUrl} onChange={(event) => setRepoUrl(event.target.value)} required className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /></label>
        <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-medium text-panel-muted">{pilotCopy.stack}<input maxLength={500} value={stack} onChange={(event) => setStack(event.target.value)} placeholder="Next.js, Node.js" className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /></label><label className="text-xs font-medium text-panel-muted">{pilotCopy.launch}<input type="date" value={targetLaunchDate} onChange={(event) => setTargetLaunchDate(event.target.value)} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /></label></div>
      </> : <>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-medium text-panel-muted">{t("pa.department")}<select value={department} onChange={(event) => setDepartment(event.target.value as TicketDepartment)} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70">{SELECTABLE_DEPARTMENTS.map(([value, key]) => <option key={value} value={value}>{t(key)}</option>)}</select></label><label className="text-xs font-medium text-panel-muted">{t("pa.priority")}<select value={priority} onChange={(event) => setPriority(event.target.value as TicketPriority)} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70">{PRIORITIES.map(([value, key]) => <option key={value} value={value}>{t(key)}</option>)}</select></label></div>
      <details className="calm-section" open={Boolean(serviceId)}><summary>{pick(COPY.related)}</summary>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-medium text-panel-muted">{t("pa.relatedService")} <span className="font-normal">({t("pa.optional")})</span><select value={serviceId} onChange={(event) => { setServiceId(event.target.value); setDeploymentId(""); }} disabled={resources.loading} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70 disabled:opacity-50"><option value="">{t("pa.noService")}</option>{services.map((service) => <option key={service.id} value={service.id}>{serviceName(service)}</option>)}</select></label><label className="text-xs font-medium text-panel-muted">{t("pa.relatedDeployment")} <span className="font-normal">({t("pa.optional")})</span><select value={deploymentId} onChange={(event) => setDeploymentId(event.target.value)} disabled={!serviceId || resources.loading} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70 disabled:opacity-50"><option value="">{t("pa.noDeployment")}</option>{deployments.map((deployment: ApiDeployment) => <option key={deployment.id} value={deployment.id}>{deployment.name}{deployment.domain ? ` · ${deployment.domain}` : ""}</option>)}</select></label></div>
      </details>
      <label className="block text-xs font-medium text-panel-muted">{t("pa.subject")}<input minLength={3} maxLength={160} value={subject} onChange={(event) => setSubject(event.target.value)} required placeholder={t("pa.subjectPlaceholder")} className="mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /></label>
      <label className="block text-xs font-medium text-panel-muted">{t("pa.message")}<textarea maxLength={10000} rows={5} value={message} onChange={(event) => setMessage(event.target.value)} required placeholder={t("pa.messagePlaceholder")} className="mt-2 w-full resize-y rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /></label>
      <AttachmentPicker files={files} onChange={setFiles} disabled={busy} />
      </>}
      {error && <p role="alert" className="text-xs text-danger">{t(error.key, error.vars)}</p>}<div className="flex gap-2"><button type="submit" disabled={busy} className="nv-btn nv-btn-primary inline-flex items-center gap-2 disabled:opacity-50"><Send size={15} />{busy ? t("auth.pending") : pilotApplication ? pilotCopy.start : t("pa.send")}</button><button type="button" onClick={() => { setComposing(false); setFiles([]); setSearchParams({}, { replace: true }); navigate("/clientarea/support", { replace: true }); }} className="nv-btn nv-btn-ghost ">{t("pa.cancel")}</button></div>
    </form></Card>}
    <div data-tour="support-list"><AsyncSection state={state} empty={{ when: (tickets) => tickets.length === 0, render: <Card className="p-10 text-center text-sm text-panel-muted">{t("pa.noTickets")}</Card> }}>{(tickets) => <div className="space-y-3">{tickets.map((ticket) => <Card key={ticket.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-3"><h2 className="font-medium"><Link to={`/clientarea/support/${ticket.id}`} className="text-fg hover:text-accent">{ticket.subject}</Link></h2><StatusBadge status={badgeStatus(ticket.status)} /></div><p className="mt-1.5 text-xs text-panel-muted">{ticketNumber(ticket)} · {t(departmentKey(ticket.department))} · {t("pa.priorityLabel")} {t(priorityKey(ticket.priority))} · {ticket.message_count ?? 0} {t("pa.messagesCount")}</p></div><div className="flex shrink-0 items-center gap-4"><span className="text-xs text-panel-muted"><DateText value={ticket.updated_at} withTime /></span><Link to={`/clientarea/support/${ticket.id}`} className="rounded-full border border-panel-border px-4 py-1.5 text-xs text-fg hover:bg-panel-hover">{t("pa.view")}</Link></div></Card>)}</div>}</AsyncSection></div>
  </div>;
}
