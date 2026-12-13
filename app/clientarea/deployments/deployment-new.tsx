import { ShoppingCart } from "lucide-react";
import { Link } from "react-router";
import type { Route } from "./+types/deployment-new";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { databaseReauthIntent, type ApiService } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { PageHeader, AsyncSection, EmptyState } from "../ui";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { DeploymentWizard } from "./new/deployment-wizard";
import { isDeployable, useDeploymentForm } from "./new/use-deployment-form";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}

const REAUTH_INTENT = {
  github: databaseReauthIntent.githubDisconnect,
  gitlab: databaseReauthIntent.gitlabDisconnect,
  gitea: databaseReauthIntent.giteaDisconnect,
} as const;

/** `/clientarea/deployments/new`: a three-step guided flow (repository, settings, review). */
export default function DeploymentNew() {
  const { t } = usePreferences();
  const form = useDeploymentForm();
  const { disconnectReauth, closeReauth, disconnectAuthorized } = form.connections;

  return (
    <div className="space-y-8">
      <PageHeader title={t("dp.newTitle")} description={t("dp.newLead")} />

      <AsyncSection
        state={form.services}
        empty={{
          when: (services: ApiService[]) => !services.some(isDeployable),
          render: (
            <EmptyState
              icon={<ShoppingCart size={26} />}
              title={t("dp.needService")}
              description={t("dp.needServiceLead")}
              action={
                <Link to="/clientarea/order?category=container" className="nv-btn nv-btn-primary inline-flex items-center gap-2">
                  {t("sv.orderTitle")}
                </Link>
              }
            />
          ),
        }}
      >
        {(services: ApiService[]) => <DeploymentWizard form={form} services={services} />}
      </AsyncSection>

      {disconnectReauth && (
        <DatabaseReauthDialog
          purpose="security"
          intent={REAUTH_INTENT[disconnectReauth]()}
          onClose={closeReauth}
          onAuthorized={async (token) => {
            await disconnectAuthorized(disconnectReauth, token);
            closeReauth();
          }}
        />
      )}
    </div>
  );
}
