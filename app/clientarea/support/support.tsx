import type { Route } from "./+types/support";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { CheckCircle2, Clock, MessageCircle, MessageSquarePlus, Send } from "lucide-react";
import { api, type ApiDeployment, type ApiService, type ApiTicket, type TicketDepartment, type TicketPriority } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { DateText } from "../../components/datetime";
import { Card, PageHeader, StatusBadge, AsyncSection, MetricCard, RefreshButton } from "../ui";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";

export function meta({ matches }: Route.MetaArgs) { return metaFor("support", langFromMatches(matches)); }

const DEPARTMENTS: Array<[TicketDepartment, TranslationKey]> = [
  ["TECHNICAL", "pa.deptTechnical"], ["SALES", "pa.deptSales"], ["BILLING", "pa.deptBilling"],
];
const PRIORITIES: Array<[TicketPriority, TranslationKey]> = [
  ["LOW", "pa.priorityLow"], ["NORMAL", "pa.priorityNormal"], ["HIGH", "pa.priorityHigh"],
];
const priorityKey = (value: TicketPriority) => PRIORITIES.find(([item]) => item === value)?.[1] ?? "pa.priorityNormal";
const departmentKey = (value: TicketDepartment) => DEPARTMENTS.find(([item]) => item === value)?.[1] ?? "pa.deptTechnical";
const badgeStatus = (status: ApiTicket["status"]) => status === "CLOSED" ? "closed" : status === "WAITING_CUSTOMER" ? "answered" : "open";

export default function Support() {
  const { t, pick } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();
  const state = useApi(() => api.tickets().then((result) => result.tickets), []);
  const resources = useApi(() => Promise.all([api.services(), api.deployments()]).then(([services, deployments]) => ({ services: services.services, deployments: deployments.deployments })), []);
  const [composing, setComposing] = useState(() => searchParams.get("new") === "1");
  const [priority, setPriority] = useState<TicketPriority>("NORMAL");
  const [serviceId, setServiceId] = useState("");
  const [deploymentId, setDeploymentId] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setError(null);
    try {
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
    <div data-tour="support-summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard icon={MessageCircle} label={t("pa.metricTotalTickets")} value={state.data ? tickets.length : "—"} tone="blue" />
      <MetricCard icon={Clock} label={t("pa.metricOpenTickets")} value={state.data ? openTickets.length : "—"} tone="violet" />
      <MetricCard icon={MessageSquarePlus} label={t("pa.metricAnsweredTickets")} value={state.data ? answeredTickets.length : "—"} tone="amber" />
      <MetricCard icon={CheckCircle2} label={t("pa.metricClosedTickets")} value={state.data ? closedTickets.length : "—"} tone="emerald" />
    </div>
    </form></Card>}
  </div>;
}
