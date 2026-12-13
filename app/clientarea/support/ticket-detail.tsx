import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Send } from "lucide-react";
import type { Route } from "./+types/ticket-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiTicket, type ApiTicketAttachment, type TicketPriority } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { DateText } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { formatTicketNumber } from "../../lib/ticket-number";
import type { TranslationKey } from "../../i18n/translations";
import { Card, StatusBadge, AsyncSection } from "../ui";
import { AttachmentList, AttachmentPicker } from "./ticket-attachments";

export function meta({ matches }: Route.MetaArgs) { return metaFor("support", langFromMatches(matches)); }
const PRIORITY_KEYS: Record<TicketPriority, TranslationKey> = { LOW: "pa.priorityLow", NORMAL: "pa.priorityNormal", HIGH: "pa.priorityHigh" };
const badgeStatus = (status: ApiTicket["status"]) => status === "CLOSED" ? "closed" : status === "WAITING_CUSTOMER" ? "answered" : "open";

export default function TicketDetail() {
  const { t, pick } = usePreferences();
  const { id = "" } = useParams();
  const state = useApi(() => api.ticket(id).then((result) => result.ticket), [id]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploadFailed, setUploadFailed] = useState(false);
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (!draft.trim()) return; setBusy(true); setError(null); setSent(false); setUploadFailed(false); try { const result = await api.replyTicket(id, draft.trim()); const ownMessages = result.ticket.messages?.filter((item) => item.sender_role === "CUSTOMER") ?? []; const messageId = ownMessages.at(-1)?.id; let failed = false; if (messageId) { for (const file of files) { try { await api.uploadTicketAttachment(id, messageId, file); } catch { failed = true; } } } else if (files.length) failed = true; setUploadFailed(failed); setDraft(""); setFiles([]); setSent(true); await state.reload(); } catch (caught) { setError(apiMessage(caught)); } finally { setBusy(false); } };
  const download = (attachment: ApiTicketAttachment) => api.downloadTicketAttachment(id, attachment.id);

  return <div className="space-y-8"><Link to="/clientarea/support" className="inline-flex items-center gap-1.5 text-sm text-panel-muted hover:text-fg"><ArrowLeft size={15} />{t("tk.back")}</Link><AsyncSection state={state}>{(ticket) => <><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl text-fg sm:text-3xl">{ticket.subject}</h1><StatusBadge status={badgeStatus(ticket.status)} /></div><p className="mt-2 text-sm text-panel-muted">{formatTicketNumber(ticket)} · {ticket.department} · {t("pa.priorityLabel")} {t(PRIORITY_KEYS[ticket.priority])}</p></div></div><div className="mt-8 space-y-3">{ticket.messages?.map((message) => { const mine = message.sender_role === "CUSTOMER"; return <div key={message.id} className={`flex gap-3 ${mine ? "flex-row-reverse" : ""}`}><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${mine ? "bg-accent/15 text-accent" : "bg-elev-2 text-fg-muted"}`}>{message.author_name.slice(0, 2).toUpperCase()}</span><div className={`max-w-[min(100%,620px)] ${mine ? "text-right" : ""}`}><p className="text-xs text-panel-muted">{message.author_name} · <DateText value={message.created_at} withTime /></p><div className={`mt-1.5 inline-block whitespace-pre-wrap rounded-2xl border p-4 text-left text-sm leading-relaxed ${mine ? "border-accent/25 bg-accent/[0.07]" : "border-panel-border bg-panel-card"}`}>{message.body}</div><AttachmentList attachments={message.attachments} onDownload={download} /></div></div>; })}</div>{ticket.status === "CLOSED" ? <p className="mt-8 rounded-xl border border-dashed border-panel-border p-5 text-center text-sm text-panel-muted">{t("tk.closedHint")}</p> : <Card className="mt-8 p-5"><form onSubmit={(event) => void submit(event)}><label className="mb-2 block text-sm font-medium text-fg">{t("tk.reply")}</label><textarea maxLength={10000} rows={4} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t("tk.replyPlaceholder")} className="w-full resize-y rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none focus:border-accent/70" /><div className="mt-3"><AttachmentPicker files={files} onChange={setFiles} disabled={busy} /></div>{sent && <p className="mt-2 text-xs text-success">{t("tk.replySent")}</p>}{uploadFailed && <p className="mt-2 text-xs text-warning">{pick({ tr: "Yanıt gönderildi ancak eklerden biri güvenli biçimde yüklenemedi.", en: "The reply was sent, but one attachment could not be uploaded safely.", de: "Die Antwort wurde gesendet, aber ein Anhang konnte nicht sicher hochgeladen werden.", fr: "La réponse a été envoyée, mais une pièce jointe n’a pas pu être chargée en toute sécurité.", zh: "回复已发送，但有一个附件未能安全上传。" })}</p>}{error && <p className="mt-2 text-xs text-danger">{t(error.key, error.vars)}</p>}<div className="mt-3 flex justify-end"><button type="submit" disabled={busy || !draft.trim()} className="nv-btn nv-btn-primary inline-flex items-center gap-2 disabled:opacity-40"><Send size={15} />{busy ? t("auth.pending") : t("tk.send")}</button></div></form></Card>}</>}</AsyncSection></div>;
}
