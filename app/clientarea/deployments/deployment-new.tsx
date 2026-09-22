import type { Route } from "./+types/deployment-new";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";
import { DatabaseReauthDialog } from "../databases/database-reauth";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("deployments", langFromMatches(matches));
}


export default function DeploymentNew() {

  return (
    <div className="space-y-8">
      <PageHeader title={t("dp.newTitle")} description={t("dp.newLead")} />

      <AsyncSection
        empty={{
          render: (
            <EmptyState
              icon={<ShoppingCart size={26} />}
              title={t("dp.needService")}
              description={t("dp.needServiceLead")}
              action={
                  {t("sv.orderTitle")}
                </Link>
              }
            />
          ),
        }}
      >
      </AsyncSection>
      {disconnectReauth && (
        <DatabaseReauthDialog
          purpose="security"
          onAuthorized={async (token) => {
          }}
        />
      )}
    </div>
  );
}
