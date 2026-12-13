import type { ApiBuildPhaseId, ApiBuildPhases, ApiBuildPhaseState } from "../../api/client";

/**
 * Customer-facing wording for the deployment phases the API derives from the Coolify log.
 * One table: a deployment is not one long "build", so each phase names itself.
 */
export type PhaseLabel = { tr: string; en: string; de: string; fr: string; zh: string };
type PhaseCopy = { active: PhaseLabel; done: PhaseLabel };

export const PHASE_COPY: Record<ApiBuildPhaseId, PhaseCopy> = {
  queued: {
    active: { tr: "Sırada", en: "Queued", de: "In Warteschlange", fr: "En file d'attente", zh: "排队中" },
    done: { tr: "Sırada beklendi", en: "Waited in queue", de: "Wartezeit", fr: "Attente en file", zh: "已排队等待" },
  },
  source: {
    active: { tr: "Kod alınıyor", en: "Fetching source", de: "Quellcode wird geholt", fr: "Récupération du code", zh: "正在获取代码" },
    done: { tr: "Kod alındı", en: "Source fetched", de: "Quellcode geholt", fr: "Code récupéré", zh: "代码已获取" },
  },
  build: {
    active: { tr: "Derleniyor", en: "Building", de: "Wird gebaut", fr: "Compilation", zh: "正在构建" },
    done: { tr: "Derlendi", en: "Built", de: "Gebaut", fr: "Compilé", zh: "构建完成" },
  },
  image: {
    active: { tr: "İmaj hazırlanıyor", en: "Preparing image", de: "Image wird vorbereitet", fr: "Préparation de l'image", zh: "正在准备镜像" },
    done: { tr: "İmaj hazırlandı", en: "Image ready", de: "Image bereit", fr: "Image prête", zh: "镜像已就绪" },
  },
  start: {
    active: { tr: "Başlatılıyor", en: "Starting", de: "Wird gestartet", fr: "Démarrage", zh: "正在启动" },
    done: { tr: "Başlatıldı", en: "Started", de: "Gestartet", fr: "Démarré", zh: "已启动" },
  },
  health: {
    active: { tr: "Sağlık kontrolü", en: "Health check", de: "Gesundheitsprüfung", fr: "Contrôle de santé", zh: "健康检查" },
    done: { tr: "Sağlık kontrolü geçti", en: "Health check passed", de: "Gesundheitsprüfung bestanden", fr: "Contrôle de santé réussi", zh: "健康检查通过" },
  },
  switch: {
    active: { tr: "Trafik yeni sürüme geçiyor", en: "Switching traffic", de: "Datenverkehr wechselt zur neuen Version", fr: "Bascule du trafic vers la nouvelle version", zh: "流量正在切换到新版本" },
    done: { tr: "Trafik yeni sürümde", en: "Traffic switched", de: "Datenverkehr umgestellt", fr: "Trafic basculé", zh: "流量已切换" },
  },
  live: {
    active: { tr: "Yayında", en: "Live", de: "Live", fr: "En ligne", zh: "已上线" },
    done: { tr: "Yayında", en: "Live", de: "Live", fr: "En ligne", zh: "已上线" },
  },
};

export const REUSED_LABEL: PhaseLabel = {
  tr: "Değişiklik yok, mevcut imaj kullanılıyor",
  en: "No changes, reusing the existing image",
  de: "Keine Änderungen, vorhandenes Image wird verwendet",
  fr: "Aucun changement, image existante réutilisée",
  zh: "无变更，复用现有镜像",
};
export const CACHED_LABEL: PhaseLabel = { tr: "önbellekten", en: "from cache", de: "aus dem Cache", fr: "depuis le cache", zh: "来自缓存" };
export const FAILED_LABEL: PhaseLabel = { tr: "Başarısız", en: "Failed", de: "Fehlgeschlagen", fr: "Échec", zh: "失败" };
export const GENERIC_LABEL: PhaseLabel = { tr: "İşleniyor", en: "In progress", de: "Wird verarbeitet", fr: "En cours", zh: "处理中" };
export const CANCELLED_LABEL: PhaseLabel = { tr: "İptal edildi", en: "Cancelled", de: "Abgebrochen", fr: "Annulé", zh: "已取消" };

export type PhaseRow = {
  id: ApiBuildPhaseId;
  state: ApiBuildPhaseState;
  label: PhaseLabel;
  /** Appended after the label, e.g. "from cache". */
  note: PhaseLabel | null;
  startedAt: string | null;
  seconds: number | null;
};

/** Rows to render, or null when the API sent no usable phase data (caller falls back). */
export function phaseRows(phases: ApiBuildPhases | null | undefined): PhaseRow[] | null {
  if (!phases || phases.generic || !Array.isArray(phases.phases) || !phases.phases.length) return null;
  const rows: PhaseRow[] = [];
  for (const phase of phases.phases) {
    const copy = PHASE_COPY[phase.id];
    if (!copy) continue; // unknown id from a newer API: skip rather than mislabel
    const skipped = phase.state === "skipped";
    const label = skipped ? REUSED_LABEL : phase.state === "done" ? copy.done : copy.active;
    rows.push({
      id: phase.id,
      state: phase.state,
      label,
      note: phase.id === "build" && phase.state !== "skipped" && phase.state !== "pending" && phases.cached ? CACHED_LABEL : null,
      startedAt: phase.startedAt,
      seconds: phase.seconds,
    });
  }
  return rows.length ? rows : null;
}

/** One-line current-phase label for a build row; null when unknown (caller keeps its status text). */
export function currentPhaseLabel(phases: ApiBuildPhases | null | undefined): PhaseLabel | null {
  if (!phases) return null;
  if (phases.generic) return phases.state === "running" ? GENERIC_LABEL : null;
  if (phases.state === "failed") return FAILED_LABEL;
  if (phases.state === "cancelled") return CANCELLED_LABEL;
  if (!phases.current) return null;
  const row = phases.phases.find((phase) => phase.id === phases.current);
  if (row?.state === "skipped") return REUSED_LABEL;
  return PHASE_COPY[phases.current]?.active ?? null;
}
