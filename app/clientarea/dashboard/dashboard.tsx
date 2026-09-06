import type { Route } from "./+types/dashboard";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { useApi } from "../../api/use-api";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { formatPrice } from "../../data/plans";
import { TimeAgo } from "../../components/datetime";
import { ServiceStatusBadge } from "../services/status";
import { DeployStatus } from "../deployments/status";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("dashboard", langFromMatches(matches));
}

/**
 * Panel girişi.
 *
 */
export default function Dashboard() {
  const { t, lang, pick } = usePreferences();
  const { user } = useAuth();

    [],
  );

  const firstName = user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "";

  return (
      <PageHeader
        title={t("panel.welcome", { name: firstName })}
        description={t("panel.welcomeLead")}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link
          </div>
        }
      />

      >


              </div>

                <div className="flex items-center justify-between">
                  <Link
                    to="/clientarea/services"
                    className="text-sm text-panel-muted transition-colors hover:text-fg"
                  >
                    {t("panel.seeAll")}
                  </Link>
                </div>

                          </div>

              </section>

                <section>
                  <div className="flex items-center justify-between">
                      {t("panel.seeAll")}
                    </Link>
                  </div>
                      <Link
                        key={deployment.id}
                        to={`/clientarea/deployments/${deployment.id}`}
                      >
                        </span>
                      </Link>
                    ))}
                  </Card>
                </section>
              )}
    </div>
  );
}
