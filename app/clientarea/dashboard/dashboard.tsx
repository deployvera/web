import {
  ArrowRight,
  CreditCard,
  LifeBuoy,
  Server,
} from "lucide-react";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("dashboard", langFromMatches(matches));
}

export default function Dashboard() {

    {
      label: t("panel.activeServices"),
      icon: Server,
      to: "/clientarea/services",
    },
    {
    },
    {
      label: t("panel.unpaidInvoices"),
      icon: CreditCard,
    {
      label: t("panel.openTickets"),
      icon: LifeBuoy,
      to: "/clientarea/support",
    },
  ];

  return (
      <PageHeader
        description={t("panel.welcomeLead")}
        action={
        }
      />


            </div>
          )}
        </div>

          <Link
          >
          </Link>
        </div>


                />
              </div>


                </div>

                </div>
    </div>
  );
}
