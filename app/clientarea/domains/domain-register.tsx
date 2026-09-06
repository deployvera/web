import { useState } from "react";
import type { Route } from "./+types/domain-register";
import { formatPrice } from "../../data/plans";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domainRegister", langFromMatches(matches));
}




  const { t, lang } = usePreferences();
  const [query, setQuery] = useState("");

  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/clientarea/domains"
          className="inline-flex items-center gap-1.5 text-sm text-panel-muted transition-colors hover:text-fg"
        >
        </Link>
        <div className="mt-4">
          <PageHeader title={t("dm.registerTitle")} description={t("dm.registerLead")} />
        </div>
      </div>
    </div>
  );
}
