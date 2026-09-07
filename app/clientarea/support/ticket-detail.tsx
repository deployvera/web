import { useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Send } from "lucide-react";
import type { Route } from "./+types/ticket-detail";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { DateText } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";
import { Card, StatusBadge, AsyncSection } from "../ui";

export function meta({ matches }: Route.MetaArgs) { return metaFor("support", langFromMatches(matches)); }
const PRIORITY_KEYS: Record<TicketPriority, TranslationKey> = { LOW: "pa.priorityLow", NORMAL: "pa.priorityNormal", HIGH: "pa.priorityHigh" };
const badgeStatus = (status: ApiTicket["status"]) => status === "CLOSED" ? "closed" : status === "WAITING_CUSTOMER" ? "answered" : "open";

export default function TicketDetail() {
  const { id = "" } = useParams();
  const state = useApi(() => api.ticket(id).then((result) => result.ticket), [id]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

}
