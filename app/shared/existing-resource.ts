import type { Localized } from "./public-access.ts";

/** Kullanıcı panelinde (deployment-detail) bağlı kaynak rozeti. */
export const EXISTING_RESOURCE_LABEL: Localized = { tr: "Mevcut kaynak", en: "Existing resource", de: "Bestehende Ressource", fr: "Ressource existante", zh: "现有资源" };
export const EXISTING_RESOURCE_HINT: Localized = {
  tr: "Bu kaynak yönetici tarafından bağlandı; başlatabilir, durdurabilir ve loglarına bakabilirsiniz, silinemez.",
  en: "This resource was linked by an administrator; you can start, stop and read its logs, but it cannot be deleted.",
  de: "Diese Ressource wurde von einem Administrator verknüpft; Sie können sie starten, stoppen und Logs lesen, aber nicht löschen.",
  fr: "Cette ressource a été liée par un administrateur ; vous pouvez la démarrer, l’arrêter et lire ses journaux, mais pas la supprimer.",
  zh: "此资源由管理员关联；您可以启动、停止并查看日志，但无法删除。",
};
