import { Trash2 } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import type { ApiService } from "../../api/client";
import { Grid, Panel, Section } from "../ui";
import { BuildSettings } from "./build-settings";
import { DependencyPatchSwitch } from "./dependency-patch-switch";
import PersistentStorage from "./persistent-storage";
import { ProjectSettingsForm } from "./detail-project-form";
import { detailCopy } from "./detail-copy";
import type { DetailCtx, MoveProgress } from "./detail-context";

/** Ayarlar: proje ve kaynak, teknik ayarlar, en altta tehlike bölgesi. */
export function SettingsTab({
  ctx,
  services,
  servicesLoading,
  refreshServices,
  onMoveProgress,
  onMoveDialog,
  onBusy,
  onClearMessages,
  onDelete,
}: {
  ctx: DetailCtx;
  services: ApiService[];
  servicesLoading: boolean;
  refreshServices: () => void;
  onMoveProgress: (update: (current: MoveProgress | null) => MoveProgress | null) => void;
  onMoveDialog: (open: boolean) => void;
  onBusy: (busy: boolean) => void;
  onClearMessages: () => void;
  onDelete: () => void;
}) {
  const { t, pick } = usePreferences();
  const { item, access, busy, paymentBlocked, refreshAll } = ctx;
  return (
    <div className="grid gap-[var(--dv-section-gap)]">
      <Grid cols={2}>
        <ProjectSettingsForm
          ctx={ctx}
          services={services}
          servicesLoading={servicesLoading}
          refreshServices={refreshServices}
          onMoveProgress={onMoveProgress}
          onMoveDialog={onMoveDialog}
          onBusy={onBusy}
          onClearMessages={onClearMessages}
        />
        <Section id="technical-settings" title={pick(detailCopy.technical)} description={pick(detailCopy.technicalLead)}>
          <BuildSettings deployment={item} disabled={busy || paymentBlocked} onUpdated={refreshAll} />
        </Section>
      </Grid>
      {!item.adopted && item.coolify_resource_kind !== "SERVICE" && <DependencyPatchSwitch deploymentId={item.id} disabled={busy || paymentBlocked} />}
      {!item.adopted && <PersistentStorage deploymentId={item.id} disabled={busy || paymentBlocked} />}
      {access.delete && !item.adopted && (
        <Panel tone="danger" title={pick(detailCopy.danger)} description={pick(detailCopy.dangerLead)}>
          <button
            type="button"
            disabled={busy}
            onClick={onDelete}
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-danger/40 px-5 py-2 text-xs font-medium text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
          >
            <Trash2 size={13} aria-hidden="true" />
            {t("dp.delete")}
          </button>
        </Panel>
      )}
    </div>
  );
}
