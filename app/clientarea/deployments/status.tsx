import { Link } from "react-router";
import { api } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { BuildFailureNotice } from "./build-failure";
import type { DeploymentStatus } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import type { TranslationKey } from "../../i18n/translations";
import { blockReasonFromError, type BlockReason } from "./queue-state";
import { failureHelpPath } from "../support/ticket-prefill";

/** Engellenmiş dağıtım: kuyrukta değil, "Sırada" yerine nedeni gösterilir. */
export const BLOCK_LABELS: Record<BlockReason, { tr: string; en: string; de: string; fr: string; zh: string }> = {
  security: { tr: "Güvenlik nedeniyle engellendi", en: "Blocked by security policy", de: "Durch Sicherheitsrichtlinie blockiert", fr: "Bloqué par la politique de sécurité", zh: "因安全策略被阻止" },
  quarantine: { tr: "Karantinada", en: "Quarantined", de: "In Quarantäne", fr: "En quarantaine", zh: "已隔离" },
  scan: { tr: "Güvenlik taraması tamamlanamadı", en: "Security scan incomplete", de: "Sicherheitsprüfung unvollständig", fr: "Analyse de sécurité incomplète", zh: "安全扫描未完成" },
  notStarted: { tr: "Derleme başlatılamadı", en: "Build could not start", de: "Build konnte nicht starten", fr: "Le build n’a pas pu démarrer", zh: "构建未能启动" },
};

/**
 * Dağıtım durumunun görsel karşılığı.
 *
 * Renkler durumun aciliyetine göre: yayında yeşil, derleme ve başlatma sarı,
 * bekleyen sarı, hata kırmızı, durdurulmuş nötr.
 */
const TONES: Record<DeploymentStatus, string> = {
  LIVE: "green",
  BUILDING: "amber",
  STARTING: "amber",
  QUEUED: "amber",
  FAILED: "red",
  STOPPED: "neutral",
};

const LABELS: Record<DeploymentStatus, TranslationKey> = {
  LIVE: "dp.live",
  BUILDING: "dp.building",
  STARTING: "dp.starting",
  QUEUED: "dp.queued",
  FAILED: "dp.failed",
  STOPPED: "dp.stopped",
};

/** Durum değişmeye devam ediyor mu — yoklamanın sürüp sürmeyeceğini belirler. */
export const isTransitional = (status: DeploymentStatus) =>
  status === "QUEUED" || status === "BUILDING" || status === "STARTING";

/** Elle durdurulmuş uygulamaya push geldi: Başlat'ta yayınlanacak. */
export const STOPPED_PENDING = { tr: "Durduruldu — yeni commit bekliyor", en: "Stopped — new commit waiting", de: "Angehalten — neuer Commit wartet", fr: "Arrêtée — nouveau commit en attente", zh: "已停止 — 有新提交待发布" };

export function DeployStatus({ status, lastError, compact = false, blocked = null, pendingCommitAt = null }: { status: DeploymentStatus; lastError?: string | null; compact?: boolean; blocked?: BlockReason | null; pendingCommitAt?: string | null }) {
  const { t, pick } = usePreferences();
  // LIVE/BUILDING gerçek durumdur; engel yalnız bekleyen/başarısız/durdurulmuş satırın etiketini değiştirir.
  const block = status === "LIVE" || status === "BUILDING" || status === "STARTING" ? null : blocked ?? blockReasonFromError(lastError);
  const label = block ? pick(BLOCK_LABELS[block]) : status === "STOPPED" && pendingCommitAt ? pick(STOPPED_PENDING) : t(lastError === "runtime_crash_loop" ? "dp.crashLoop" : lastError === "runtime_restarting" ? "dp.restarting" : LABELS[status]);

  return (
    <span
      title={label}
      data-tone={block ? "red" : TONES[status]}
      data-blocked={block ?? undefined}
      className="status-pill"
    >
      {/* Geçiş halindeyken nokta yanıp söner: bir şeyin sürdüğü belli olsun. */}
      {!block && isTransitional(status) && (
        <span className="h-1.5 w-1.5 motion-safe:animate-pulse rounded-full bg-current" />
      )}
      <span className="min-w-0 whitespace-normal">{compact && lastError === "runtime_crash_loop" ? pick({ tr: "Başlatma hatası", en: "Startup failure", de: "Startfehler", fr: "Échec au démarrage", zh: "启动失败" }) : label}</span>
    </span>
  );
}


export function RuntimeNotice({ lastError, compact = false, deploymentId }: { lastError?: string | null; compact?: boolean; deploymentId?:string }) {
  const { t, pick } = usePreferences();
  if (lastError !== "runtime_crash_loop" && lastError !== "runtime_unhealthy") return null;
  return (
    <div role="status" className="mt-3 rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger">
      <p className="font-medium">{t(lastError === "runtime_crash_loop" ? "dp.crashLoop" : "dp.runtimeUnhealthy")}</p>
      {deploymentId && <RuntimeDiagnosis deploymentId={deploymentId} compact={compact} cause={t(lastError === "runtime_crash_loop" ? "dp.crashLoop" : "dp.runtimeUnhealthy")}/>}
      {!compact && <p className="mt-1 text-xs leading-relaxed">{t("dp.runtimeFailureHint")}</p>}
      {!compact && <>
        <p className="mt-2 text-xs leading-relaxed">{pick({ tr: "Uygulama başlarken çıkıyor. Eksik ortam değişkenleri, başlangıç komutu veya erişilemeyen veritabanı olası nedenlerdir; kesin neden çalışma logundaki ilk hatadır. Değişkenleri düzelttikten sonra yeniden dağıtın. Gizli değerleri destek mesajlarında paylaşmayın.", en: "The application exits during startup. Missing environment variables, the start command or an unreachable database are possible causes; the first runtime error identifies the cause. Redeploy after correcting variables. Never share secret values in support messages.", de: "Die Anwendung beendet sich beim Start. Prüfen Sie Umgebungsvariablen, Startbefehl und Datenbank anhand des ersten Laufzeitfehlers. Danach neu bereitstellen; keine geheimen Werte weitergeben.", fr: "L’application quitte au démarrage. Vérifiez variables, commande et base de données selon la première erreur des logs, puis redéployez. Ne partagez pas les secrets.", zh: "应用在启动时退出。请根据首条运行日志错误检查环境变量、启动命令及数据库，然后重新部署。不要分享密钥。" })}</p>
        <p className="mt-2 select-text font-mono text-xs">{lastError === "runtime_crash_loop" ? "RUNTIME_CRASH_LOOP" : "RUNTIME_UNHEALTHY"}</p>
        <a href="#environment" className="mt-2 inline-block text-xs underline">{pick({ tr: "Ortam değişkenlerini kontrol et", en: "Check environment variables", de: "Umgebungsvariablen prüfen", fr: "Vérifier les variables", zh: "检查环境变量" })}</a>
      </>}
    </div>
  );
}

function RuntimeDiagnosis({deploymentId,compact,cause}:{deploymentId:string;compact:boolean;cause:string}) {
 const { pick } = usePreferences();
 const state=useApi(()=>api.runtimeDiagnosis(deploymentId).then(r=>r.diagnosis),[deploymentId]);
 usePolling(()=>void state.refresh(),60000);
 if (state.data && state.data.code!=="unknown") return <BuildFailureNotice diagnosis={state.data} expanded={!compact} deploymentId={deploymentId}/>;
 // No diagnosed cause: the diagnosis notice (which carries its own help link) is absent, so offer the link here.
 if (compact) return null;
 return <Link to={failureHelpPath({ deploymentId, prefix: pick({ tr: "Dağıtım sorunu", en: "Deployment problem", de: "Bereitstellungsproblem", fr: "Problème de déploiement", zh: "部署问题" }), cause })} className="mt-2 inline-block text-xs underline">{pick({ tr: "Bu hata için yardım iste", en: "Get help with this error", de: "Hilfe zu diesem Fehler", fr: "Obtenir de l'aide pour cette erreur", zh: "就此错误寻求帮助" })}</Link>;
}
