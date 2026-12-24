import { Link } from "react-router";
import { CheckCircle2, ExternalLink, Globe2 } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { internalMode } from "../../lib/internal-mode";
import { Card, Grid } from "../ui";
import { InternalEndpoint } from "../internal-endpoint";
import { UpgradeLink } from "../upgrade-link";
import PreviewProtection from "./preview-protection";
import PublicPort from "./public-port";
import { PublicAccessLine } from "./public-access-line";
import { ShareCard } from "./share-card";
import { detailCopy } from "./detail-copy";
import type { DetailCtx } from "./detail-context";

const actionClass =
  "inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover disabled:opacity-50";

function DomainCard({ ctx }: { ctx: DetailCtx }) {
  const { t } = usePreferences();
  const { item } = ctx;
  return (
    <Card className="p-5 sm:p-6" data-testid="domain-card">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-accent/10 p-2 text-accent"><Globe2 size={18} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-medium text-fg">{t("dp.customDomainTitle")}</h2>
          {item.service_is_trial && <p className="mt-1 text-xs leading-relaxed text-panel-muted">{t("dp.customDomainTrial")}</p>}
          {item.exposure === "PRIVATE" && <p className="mt-1 text-xs leading-relaxed text-panel-muted">{t("network.domainPrivate")}</p>}
          {!item.service_is_trial && item.exposure !== "PRIVATE" &&
            (item.custom_domain ? (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
                  {[item.custom_domain, ...(item.custom_domain_www === false ? [] : [`www.${item.custom_domain}`])].map((host) => (
                    <a key={host} href={`https://${host}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 break-all text-accent hover:underline">
                      {host}<ExternalLink size={11} />
                    </a>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/12 px-2.5 py-0.5 text-[11px] font-medium text-success">
                    <CheckCircle2 size={12} aria-hidden="true" />{t("dp.domainCard.active")}
                  </span>
                  <Link to="/clientarea/domains" className="text-xs font-medium text-accent hover:underline">{t("dp.domainCard.manage")}</Link>
                </div>
              </div>
            ) : item.plan_id === "container-free" ? (
              <div className="mt-1">
                <p className="text-xs leading-relaxed text-panel-muted">{t("dp.domainCard.freePlan")}</p>
                <UpgradeLink className="nv-btn nv-btn-ghost panel-btn-sm mt-3 inline-flex">{t("dp.domainCard.upgrade")}</UpgradeLink>
              </div>
            ) : (
              <div className="mt-1">
                <p className="text-xs leading-relaxed text-panel-muted">{t("dp.domainCard.none")}</p>
                <Link to={`/clientarea/domains/connect?deployment=${encodeURIComponent(item.id)}`} className="nv-btn nv-btn-ghost panel-btn-sm mt-3 inline-flex">
                  {t("dp.domainCard.connect")}
                </Link>
              </div>
            ))}
        </div>
      </div>
    </Card>
  );
}

function ExposureCard({ ctx }: { ctx: DetailCtx }) {
  const { t } = usePreferences();
  const { item, busy, paymentBlocked, run } = ctx;
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!internalMode && (
          <div>
            <h2 className="text-sm font-medium text-fg">{t("network.access")}</h2>
            <p className="mt-1 text-xs text-panel-muted">{t(item.exposure === "PRIVATE" ? "network.private" : "network.public")}</p>
          </div>
        )}
        {!internalMode && item.coolify_resource_kind !== "SERVICE" && (
          <button
            type="button"
            disabled={busy || paymentBlocked || ["BUILDING", "STARTING"].includes(item.status)}
            className={actionClass}
            onClick={() => void run(() => api.setDeploymentExposure(item.id, item.exposure === "PRIVATE" ? "PUBLIC" : "PRIVATE"), t("network.saved"))}
          >
            {t(item.exposure === "PRIVATE" ? "network.makePublic" : "network.makePrivate")}
          </button>
        )}
      </div>
      {!internalMode && <p className="mt-3 text-xs leading-relaxed text-panel-muted">{t("network.modeHint")}</p>}
      <InternalEndpoint key={item.internal_endpoint?.address} endpoint={item.internal_endpoint} protocol="HTTP" />
    </Card>
  );
}

/** Alan adı ve erişim: önizleme parolası, açık/özel erişim, alan adı, genel port ve paylaşım. */
export function AccessTab({ ctx }: { ctx: DetailCtx }) {
  const { pick } = usePreferences();
  const { user } = useAuth();
  const { item, access, busy, paymentBlocked } = ctx;
  const freeLocked = !internalMode && item.plan_id === "container-free";
  const showPort = !internalMode && item.coolify_resource_kind !== "SERVICE" && item.build_pack !== "dockercompose" && item.exposure !== "PRIVATE";
  return (
    <section id="access-security" aria-label={pick(detailCopy.security)} className="scroll-mt-24">
      <Grid cols={2}>
        {access.manage && (
          <>
            {internalMode ? (
              <PublicAccessLine deploymentId={item.id} publicDomain={item.public_domain} isAdmin={user?.role === "admin"} />
            ) : (
              <DomainCard ctx={ctx} />
            )}
            <ExposureCard ctx={ctx} />
            {item.exposure !== "PRIVATE" && <PreviewProtection deploymentId={item.id} locked={freeLocked} />}
            {showPort && <PublicPort deploymentId={item.id} locked={freeLocked} defaultPort={item.port} disabled={busy || paymentBlocked} />}
          </>
        )}
        <div className="dv-span-full min-w-0" data-testid="deployment-settings-column">
          <ShareCard deploymentId={item.id} access={access} />
        </div>
      </Grid>
    </section>
  );
}
