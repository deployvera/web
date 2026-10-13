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

}
