import type { Route } from "./+types/domain-register";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domainRegister", langFromMatches(matches));
}

export default function DomainRegister() {
  const { t } = usePreferences();

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/clientarea/domains"
          className="inline-flex items-center gap-1.5 text-sm text-panel-muted transition-colors hover:text-fg"
        >
        </Link>
        <div className="mt-4">
        </div>
      </div>
    </div>
  );
}
