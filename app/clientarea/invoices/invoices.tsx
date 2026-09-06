import type { Route } from "./+types/invoices";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { formatPrice } from "../../data/plans";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("invoices", langFromMatches(matches));
}


export default function Invoices() {

  return (
    <div className="space-y-8">
      <PageHeader
      />

          </p>
          <Link
          >
            {t("pa.payNow")}
          </Link>
        </div>
      )}

                >
                    >
    </div>
  );
}
