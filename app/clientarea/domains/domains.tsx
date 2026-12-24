import { useState } from "react";
import { internalMode } from "../../lib/internal-mode";
import { Link } from "react-router";
import { Ban, CheckCircle2, CircleDot, Clock3, FolderGit2, Globe2, Layers, Plus, ShoppingCart, XCircle } from "lucide-react";
import type { Route } from "./+types/domains";
import { api, type AccountDomain, type DomainCheckResult, type DomainConnection, type DomainRegistration } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import { confirmAction } from "../../components/confirmation-dialog";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { formatDate } from "../../i18n/datetime";
import { usePreferences } from "../../i18n/context";
import { AsyncSection, Card, EmptyState, PageHeader } from "../ui";
import { AccountDomainCard } from "./account-domain-card";
import { SubdomainPublisher } from "./account-domain-parts";
import { ENTER_ITEM, staggerStyle } from "./motion";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domains", langFromMatches(matches));
}

const REGISTRATION_TONE: Record<DomainRegistration["status"], "green" | "amber" | "red" | "blue" | "neutral"> = {
  ACTIVE: "green",
  PENDING_PAYMENT: "amber",
  REGISTERING: "blue",
  FAILED: "red",
  CANCELLED: "neutral",
  EXPIRED: "neutral",
};

const REGISTRATION_ICON = {
  ACTIVE: CheckCircle2,
  PENDING_PAYMENT: Clock3,
  REGISTERING: Clock3,
  FAILED: XCircle,
  CANCELLED: Ban,
  EXPIRED: CircleDot,
} as const;

function RegistrationBadge({ status }: { status: DomainRegistration["status"] }) {
  const { t } = usePreferences();
  const Icon = REGISTRATION_ICON[status] ?? CircleDot;
  return (
    <span data-tone={REGISTRATION_TONE[status] ?? "neutral"} className="status-pill">
      <Icon size={12} aria-hidden="true" />
      {t(`dm.status.${status}` as "dm.status.ACTIVE")}
    </span>
  );
}

type CheckState = { loading: boolean; result?: DomainCheckResult; error?: ApiMessage };

function ConnectionRow({
  connection,
  check,
  onCheck,
  onRemove,
  removing,
}: {
  connection: DomainConnection;
  check?: CheckState;
  onCheck: () => void;
  onRemove: () => void;
  removing: boolean;
}) {
  const { t, lang } = usePreferences();
  const allOk = check?.result?.checks.every((item) => item.pointsToTarget) ?? false;
  return (
    <li className="p-4 sm:p-5" data-testid="domain-connection">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://${connection.hostname}`}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 break-all font-mono text-[15px] font-medium text-fg hover:text-accent"
            >
              {connection.hostname}
            </a>
            {connection.includeWww && <span className="nv-chip">{t("dm.wwwChip")}</span>}
          </div>
          <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[auto_minmax(0,1fr)]">
            <dt className="text-panel-muted">{t("dm.project")}</dt>
            <dd className="min-w-0">
              <Link to={`/clientarea/deployments/${connection.deploymentId}`} className="font-medium text-accent hover:underline">
                {connection.deploymentName}
              </Link>
            </dd>
            <dt className="text-panel-muted">{t("dm.dnsTarget")}</dt>
            <dd className="min-w-0 break-all font-mono text-[13px] text-fg">{connection.dnsTarget}</dd>
          </dl>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" onClick={onCheck} disabled={check?.loading} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-60">
            {check?.loading ? t("dm.checking") : t("dm.checkDns")}
          </button>
          <button type="button" onClick={onRemove} disabled={removing} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-60">
            {t("dm.remove")}
          </button>
        </div>
      </div>

      <div aria-live="polite" className="empty:hidden">
        {check?.error && <p role="alert" className="mt-4 text-sm text-danger"><ApiErrorText error={check.error} /></p>}
        {check?.result && (
          <div className="mt-4 rounded-xl border border-panel-border p-3.5">
            <ul className="space-y-1.5">
              {check.result.checks.map((item) => (
                <li key={item.hostname} className="flex items-start gap-2 text-sm">
                  {item.pointsToTarget ? (
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <Clock3 size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
                  )}
                  <span className="min-w-0 break-all text-fg">
                    {t(item.pointsToTarget ? "dm.checkOk" : "dm.checkPending", { hostname: item.hostname })}
                  </span>
                </li>
              ))}
            </ul>
            {!allOk && <p className="mt-2.5 text-xs leading-relaxed text-panel-muted">{t("dm.checkHint")}</p>}
            <p className="mt-2 text-[11px] text-fg-subtle">
              {t("dm.checkedAt", { time: formatDate(check.result.checkedAt, lang, { withTime: true }) })}
            </p>
          </div>
        )}
      </div>
    </li>
  );
}

function RegistrationRow({ registration, projectName }: { registration: DomainRegistration; projectName?: string }) {
  const { t, lang } = usePreferences();
  return (
    <li className="p-4 sm:p-5" data-testid="domain-registration">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="min-w-0 break-all font-mono text-[15px] font-medium text-fg">{registration.domain}</span>
            <RegistrationBadge status={registration.status} />
          </div>
          <p className="text-xs text-panel-muted">
            {t("dm.years", { count: registration.years })}
            {registration.status === "ACTIVE" && registration.expiresAt && <> · {t("dm.expires", { date: formatDate(registration.expiresAt, lang) })}</>}
          </p>
          {registration.status === "PENDING_PAYMENT" && <p className="text-xs text-panel-muted">{t("dm.pendingLead")}</p>}
          {registration.status === "REGISTERING" && <p className="text-xs text-panel-muted">{t("dm.registeringLead")}</p>}
          {registration.status === "FAILED" && <p className="text-xs text-danger">{t("dm.failedLead")}</p>}
          {registration.asAccountDomain && registration.status !== "ACTIVE" && registration.status !== "FAILED" && (
            <p className="text-xs text-panel-muted">{t("dm.accountPlanned")}</p>
          )}
          {registration.status === "ACTIVE" && registration.asAccountDomain && (
            <p className="text-sm text-panel-muted" data-testid="registration-account-state">
              {registration.accountDomainId ? (
                <>
                  {t("dm.accountReady")}{" "}
                  <Link to={`/clientarea/domains#account-domain-${registration.accountDomainId}`} className="font-medium text-accent hover:underline">
                    {t("dm.accountOpenCard")}
                  </Link>
                </>
              ) : (
                t("dm.accountSettingUp")
              )}
            </p>
          )}
          {registration.status === "ACTIVE" && !registration.asAccountDomain && (
            <p className="text-sm text-panel-muted">
              {registration.deploymentId ? (
                <>
                  {t("dm.connectedTo")}:{" "}
                  <Link to={`/clientarea/deployments/${registration.deploymentId}`} className="font-medium text-accent hover:underline">
                    {projectName ?? registration.deploymentId}
                  </Link>
                </>
              ) : (
                t("dm.notConnected")
              )}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {!internalMode && registration.status === "PENDING_PAYMENT" && registration.invoiceId && (
            <Link to={`/clientarea/invoices/${registration.invoiceId}/pay`} className="nv-btn nv-btn-primary panel-btn-sm">
              {t("dm.payNow")}
            </Link>
          )}
          {registration.status === "FAILED" && (
            <Link to="/clientarea/support" className="nv-btn nv-btn-ghost panel-btn-sm">
              {t("dm.contactSupport")}
            </Link>
          )}
          {registration.status === "ACTIVE" && !registration.deploymentId && !registration.asAccountDomain && (
            <Link to="/clientarea/domains/connect" className="nv-btn nv-btn-ghost panel-btn-sm">
              {t("dm.connectAction")}
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

function AccountDomainsSection({
  domains,
  loading,
  error,
  onChange,
  onRemoved,
}: {
  domains: AccountDomain[] | undefined;
  loading: boolean;
  error: ApiMessage | null;
  onChange: (next: AccountDomain) => void;
  onRemoved: (domain: AccountDomain) => void;
}) {
  const { t } = usePreferences();
  // Eski bir API bu uç noktayı bilmeyebilir; bölüm sessizce gizlenir, sayfanın geri kalanı çalışır.
  if (error && domains === undefined) return null;
  if (loading && domains === undefined) return <div className="h-28 animate-pulse rounded-2xl border border-panel-border bg-panel-card motion-reduce:animate-none" aria-hidden="true" />;
  if (!domains) return null;
  return (
    <section aria-labelledby="acd-title" className="space-y-3" data-testid="account-domains">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="acd-title" className="text-base font-medium text-fg">{t("acd.title")}</h2>
          <p className="mt-1 text-sm text-panel-muted">{t("acd.lead")}</p>
        </div>
        {domains.length > 0 && (
          <Link to="/clientarea/domains/connect?mode=all" className="nv-btn nv-btn-ghost panel-btn-sm">
            <Plus size={14} aria-hidden="true" />
            {t("acd.add")}
          </Link>
        )}
      </div>
      {domains.length === 0 ? (
        <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-start gap-3.5">
            <span className="rounded-xl bg-accent/10 p-2.5 text-accent"><Layers size={18} aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-fg">{t("acd.emptyTitle")}</p>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-panel-muted">{t("acd.emptyLead")}</p>
            </div>
          </div>
          <Link to="/clientarea/domains/connect?mode=all" className="nv-btn nv-btn-primary shrink-0">
            <Plus size={16} aria-hidden="true" />
            {t("acd.add")}
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {domains.map((domain, index) => (
            <AccountDomainCard key={domain.id} domain={domain} index={index} onChange={onChange} onRemoved={onRemoved} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function Domains() {
  const { t } = usePreferences();
  const connections = useApi(() => api.domainConnections(), []);
  const registrar = useApi(() => api.domainRegistrar(), []);
  const registrations = useApi(() => api.domainRegistrations().then((result) => result.registrations), []);
  const accounts = useApi(() => api.accountDomains(), []);
  const [checks, setChecks] = useState<Record<string, CheckState>>({});
  const [removing, setRemoving] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<ApiMessage | null>(null);

  // Satın alma yalnızca API "available" derse görünür; hata da "yok" sayılır.
  const canBuy = !internalMode && registrar.data?.available === true;
  const visibleRegistrations = (registrations.data ?? []).filter((item) => item.status !== "CANCELLED");

  const check = async (deploymentId: string) => {
    setChecks((current) => ({ ...current, [deploymentId]: { loading: true } }));
    try {
      const result = await api.checkDomainConnection(deploymentId);
      setChecks((current) => ({ ...current, [deploymentId]: { loading: false, result } }));
    } catch (caught) {
      setChecks((current) => ({ ...current, [deploymentId]: { loading: false, error: apiMessage(caught) } }));
    }
  };

  const remove = async (connection: DomainConnection) => {
    if (!(await confirmAction(t("dm.removeConfirm", { hostname: connection.hostname })))) return;
    setRemoving(connection.deploymentId);
    setError(null);
    setNotice(null);
    try {
      await api.removeCustomDomain(connection.deploymentId);
      setNotice(t("dm.removed", { hostname: connection.hostname }));
      await connections.refresh();
    } catch (caught) {
      setError(apiMessage(caught));
    } finally {
      setRemoving(null);
    }
  };

  const patchAccount = (next: AccountDomain) => {
    if (!accounts.data) return;
    // Varsayılan tek satırdır: biri açılınca diğerlerinin işareti API tarafında kalkar.
    accounts.setData({
      ...accounts.data,
      domains: accounts.data.domains.map((item) =>
        item.id === next.id ? next : next.autoAssign ? { ...item, autoAssign: false } : item,
      ),
    });
    void connections.refresh();
  };
  const accountRemoved = (domain: AccountDomain) => {
    if (accounts.data) accounts.setData({ ...accounts.data, domains: accounts.data.domains.filter((item) => item.id !== domain.id) });
    setNotice(t("acd.deleted", { domain: domain.domain }));
    void connections.refresh();
  };
  const accountDomains = connections.data?.accountDomains ?? [];
  const quickCandidates = accountDomains.length
    ? (connections.data?.candidates ?? []).filter((item) => item.eligible && !item.customDomain)
    : [];

  const projectNames = new Map((connections.data?.candidates ?? []).map((item) => [item.deploymentId, item.deploymentName]));

  const actions = (
    <div className="flex flex-wrap gap-2">
      <Link to="/clientarea/domains/connect" className="nv-btn nv-btn-primary">
        <Plus size={16} aria-hidden="true" />
        {t("dm.connect")}
      </Link>
      {canBuy && (
        <Link to="/clientarea/domains/register" className="nv-btn nv-btn-ghost">
          <ShoppingCart size={16} aria-hidden="true" />
          {t("dm.buy")}
        </Link>
      )}
    </div>
  );

  const empty =
    (connections.data?.connections.length ?? 0) === 0 &&
    visibleRegistrations.length === 0 &&
    (accounts.data?.domains.length ?? 0) === 0 &&
    !registrations.loading &&
    !registrar.loading &&
    !accounts.loading;

  return (
    <div className="space-y-8">
      <PageHeader title={t("pa.domainsTitle")} description={t("pa.domainsLead")} action={empty ? undefined : actions} />

      <div data-tour="domains-content" className="space-y-8">
        {notice && <p role="status" className="text-sm text-success">{notice}</p>}
        {error && <p role="alert" className="text-sm text-danger"><ApiErrorText error={error} /></p>}

        <AsyncSection state={connections}>
          {(data) =>
            empty ? (
              <EmptyState
                icon={<Globe2 size={26} />}
                title={t("dm.emptyTitle")}
                description={t(canBuy ? "dm.emptyLead" : "dm.emptyLeadConnectOnly")}
                action={actions}
              />
            ) : (
              <>
                <AccountDomainsSection
                  domains={accounts.data?.domains}
                  loading={accounts.loading}
                  error={accounts.error}
                  onChange={patchAccount}
                  onRemoved={accountRemoved}
                />

                {quickCandidates.length > 0 && (
                  <section aria-labelledby="acd-quick" className="space-y-3" data-testid="account-quick-assign">
                    <div>
                      <h2 id="acd-quick" className="text-base font-medium text-fg">{t("acd.quick.title")}</h2>
                      <p className="mt-1 text-sm text-panel-muted">{t("acd.quick.lead")}</p>
                    </div>
                    <Card>
                      <ul className="divide-y divide-panel-border">
                        {quickCandidates.map((candidate, index) => (
                          <li key={candidate.deploymentId} style={staggerStyle(index)} className={`grid gap-3 p-4 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:gap-6 sm:p-5 ${ENTER_ITEM}`} data-testid="account-quick-row">
                            <Link to={`/clientarea/deployments/${candidate.deploymentId}`} className="inline-flex min-w-0 items-start gap-2 text-sm font-medium text-accent hover:underline">
                              <FolderGit2 size={15} className="mt-0.5 shrink-0 text-fg-subtle" aria-hidden="true" />
                              <span className="min-w-0 break-words">{candidate.deploymentName}</span>
                            </Link>
                            <SubdomainPublisher
                              deploymentId={candidate.deploymentId}
                              suggestedLabel={candidate.suggestedLabel}
                              domains={accountDomains}
                              onAssigned={({ hostname }) => {
                                setNotice(t("acd.quick.bound", { hostname }));
                                void connections.refresh();
                                void accounts.refresh();
                              }}
                            />
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </section>
                )}

                {data.connections.length > 0 && (
                  <section aria-labelledby="dm-connected" className="space-y-3">
                    <div>
                      <h2 id="dm-connected" className="text-base font-medium text-fg">{t("dm.connectedTitle")}</h2>
                      <p className="mt-1 text-sm text-panel-muted">{t("dm.connectedLead")}</p>
                    </div>
                    <Card>
                      <ul className="divide-y divide-panel-border">
                        {data.connections.map((connection) => (
                          <ConnectionRow
                            key={connection.deploymentId}
                            connection={connection}
                            check={checks[connection.deploymentId]}
                            onCheck={() => void check(connection.deploymentId)}
                            onRemove={() => void remove(connection)}
                            removing={removing === connection.deploymentId}
                          />
                        ))}
                      </ul>
                    </Card>
                  </section>
                )}

                {visibleRegistrations.length > 0 && (
                  <section aria-labelledby="dm-mine" className="space-y-3">
                    <div>
                      <h2 id="dm-mine" className="text-base font-medium text-fg">{t("dm.myDomainsTitle")}</h2>
                      <p className="mt-1 text-sm text-panel-muted">{t("dm.myDomainsLead")}</p>
                    </div>
                    <Card>
                      <ul className="divide-y divide-panel-border">
                        {visibleRegistrations.map((registration) => (
                          <RegistrationRow
                            key={registration.id}
                            registration={registration}
                            projectName={registration.deploymentId ? projectNames.get(registration.deploymentId) : undefined}
                          />
                        ))}
                      </ul>
                    </Card>
                  </section>
                )}

                {!canBuy && !registrar.loading && <p className="text-xs text-fg-subtle">{t("dm.buyUnavailable")}</p>}
              </>
            )
          }
        </AsyncSection>
      </div>
    </div>
  );
}
