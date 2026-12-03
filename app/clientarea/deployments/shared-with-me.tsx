// Proje listesinin altında: benimle paylaşılan projeler (rol rozetiyle). Liste boşsa hiçbir şey çizilmez.
import { Link } from "react-router";
import { ArrowRight, Users } from "lucide-react";
import { api } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";
import { DeployStatus } from "./status";
import { ROLE_LABEL } from "./share-roles";

const copy = {
  title: { tr: "Benimle paylaşılanlar", en: "Shared with me", de: "Mit mir geteilt", fr: "Partagés avec moi", zh: "与我共享" },
  lead: { tr: "Başka hesapların size rol vererek paylaştığı projeler.", en: "Projects other accounts shared with you under a role.", de: "Projekte, die andere Konten mit einer Rolle mit Ihnen geteilt haben.", fr: "Projets que d’autres comptes ont partagés avec vous selon un rôle.", zh: "其他账户以特定角色与您共享的项目。" },
  owner: { tr: "Sahip", en: "Owner", de: "Eigentümer", fr: "Propriétaire", zh: "所有者" },
  open: { tr: "Aç", en: "Open", de: "Öffnen", fr: "Ouvrir", zh: "打开" },
};

export function SharedWithMe() {
  const { pick } = usePreferences();
  const state = useApi(() => api.sharedDeployments().then((r) => r.deployments), []);
  const list = state.data ?? [];
  if (!list.length) return null;
  return (
    <section aria-labelledby="shared-with-me-heading" className="rounded-2xl border border-panel-border bg-panel-card/35 p-4 sm:p-5" data-testid="shared-with-me">
      <div className="mb-4 flex items-start gap-3">
        <span className="rounded-xl bg-accent/10 p-2 text-accent"><Users size={18} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h2 id="shared-with-me-heading" className="text-lg font-semibold tracking-[-0.02em] text-fg">{pick(copy.title)}</h2>
          <p className="mt-1 text-sm text-panel-muted">{pick(copy.lead)}</p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((item) => (
          <Card key={item.id} className="flex h-full flex-col p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="min-w-0 flex-1 truncate text-lg font-medium tracking-[-0.02em] text-fg">{item.name}</h3>
              <DeployStatus status={item.status} />
            </div>
            <p className="mt-2 truncate text-sm text-panel-muted">{pick(copy.owner)}: {item.ownerEmail}</p>
            {item.domain && <p className="mt-1 truncate font-mono text-xs text-fg-subtle">{item.domain}</p>}
            <div className="mt-auto flex items-center justify-between gap-2 pt-5">
              <span className="rounded-full border border-panel-border px-3 py-1 text-xs text-fg">{pick(ROLE_LABEL[item.role])}</span>
              <Link to={`/clientarea/deployments/${item.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-xs font-medium text-fg hover:border-fg/40">
                {pick(copy.open)} <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
