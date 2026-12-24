import { Link } from "react-router";
import { ExternalLink, Globe2 } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import { safeExternalUrl } from "../../lib/safe-external-url";
import { Card } from "../ui";
import { publicAccessCopy as copy, publicUrlFromHost } from "../../shared/public-access";

/**
 * Internal: kullanıcının gördüğü salt okunur dış ağ durumu. Kullanıcı dış ağa açamaz, alan adı bağlayamaz;
 * açık/kapalı durumunu ve (açıksa) dış adresi görür. Yönetici ayrıca yönetim sayfasına bağlantı alır
 * (işlem kanıtı yalnız yönetim alanında istenir).
 */
export function PublicAccessLine({ deploymentId, publicDomain, isAdmin }: { deploymentId: string; publicDomain?: string | null; isAdmin: boolean }) {
  const { pick } = usePreferences();
  const url = publicUrlFromHost(publicDomain);
  const href = url ? safeExternalUrl(url) : null;
  return (
    <Card className="p-5 sm:p-6" data-testid="public-access-line">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-accent/10 p-2 text-accent"><Globe2 size={18} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-medium text-fg">{pick(copy.title)}</h2>
          {href ? (
            <p className="mt-1 text-xs leading-relaxed text-panel-muted">
              {pick(copy.open)}:{" "}
              <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all font-mono text-accent hover:underline">{url}<ExternalLink size={11} aria-hidden="true" /></a>
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-panel-muted">{pick(copy.closed)}</p>
          )}
          {isAdmin && <Link to={`/tiramisu/deployments/${encodeURIComponent(deploymentId)}`} className="mt-3 inline-block text-xs font-medium text-accent hover:underline">{pick(copy.manageInAdmin)}</Link>}
        </div>
      </div>
    </Card>
  );
}
