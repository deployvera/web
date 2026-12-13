import { useEffect, useState } from "react";
import { Check, Square, X } from "lucide-react";
import { usePreferences } from "../../i18n/context";
import { BUILD_PHASES, type BuildPhase, type BuildProgress } from "./build-phases";
import "./build-progress.css";

type L = { tr: string; en: string; de: string; fr: string; zh: string };
type PhaseCopy = { short: L; active: L; failed: L; hint: L };

const PHASE_COPY: Record<BuildPhase, PhaseCopy> = {
  source: {
    short: { tr: "Kaynak kod", en: "Source", de: "Quellcode", fr: "Source", zh: "源代码" },
    active: { tr: "Kaynak kod alınıyor", en: "Fetching source code", de: "Quellcode wird abgerufen", fr: "Récupération du code source", zh: "正在获取源代码" },
    failed: { tr: "Kaynak kod alınamadı", en: "Source code could not be fetched", de: "Quellcode konnte nicht abgerufen werden", fr: "Le code source n'a pas pu être récupéré", zh: "无法获取源代码" },
    hint: { tr: "Depo erişimini ve dalı kontrol edin.", en: "Check repository access and the branch.", de: "Prüfen Sie den Repository-Zugriff und den Branch.", fr: "Vérifiez l'accès au dépôt et la branche.", zh: "请检查仓库访问权限和分支。" },
  },
  install: {
    short: { tr: "Paketler", en: "Packages", de: "Pakete", fr: "Paquets", zh: "依赖" },
    active: { tr: "Bağımlılıklar yükleniyor", en: "Installing dependencies", de: "Abhängigkeiten werden installiert", fr: "Installation des dépendances", zh: "正在安装依赖" },
    failed: { tr: "Bağımlılıklar yüklenemedi", en: "Dependencies could not be installed", de: "Abhängigkeiten konnten nicht installiert werden", fr: "Les dépendances n'ont pas pu être installées", zh: "依赖安装失败" },
    hint: { tr: "Paket dosyalarını ve kilit dosyasını kontrol edin.", en: "Check your package manifest and lockfile.", de: "Prüfen Sie Paketdatei und Lockfile.", fr: "Vérifiez votre fichier de paquets et le lockfile.", zh: "请检查依赖清单和锁文件。" },
  },
  build: {
    short: { tr: "Derleme", en: "Build", de: "Build", fr: "Build", zh: "构建" },
    active: { tr: "Uygulama derleniyor", en: "Building the app", de: "App wird gebaut", fr: "Compilation de l'application", zh: "正在构建应用" },
    failed: { tr: "Uygulama derlenemedi", en: "The app could not be built", de: "Die App konnte nicht gebaut werden", fr: "L'application n'a pas pu être compilée", zh: "应用构建失败" },
    hint: { tr: "Logdaki ilk hatayı inceleyin.", en: "Look at the first error in the log.", de: "Sehen Sie sich den ersten Fehler im Log an.", fr: "Consultez la première erreur du journal.", zh: "请查看日志中的第一个错误。" },
  },
  image: {
    short: { tr: "İmaj", en: "Image", de: "Image", fr: "Image", zh: "镜像" },
    active: { tr: "İmaj hazırlanıyor", en: "Preparing the image", de: "Image wird vorbereitet", fr: "Préparation de l'image", zh: "正在准备镜像" },
    failed: { tr: "İmaj hazırlanamadı", en: "The image could not be prepared", de: "Das Image konnte nicht vorbereitet werden", fr: "L'image n'a pas pu être préparée", zh: "镜像准备失败" },
    hint: { tr: "Dockerfile'ı ve çıktı klasörünü kontrol edin.", en: "Check the Dockerfile and the output directory.", de: "Prüfen Sie das Dockerfile und das Ausgabeverzeichnis.", fr: "Vérifiez le Dockerfile et le dossier de sortie.", zh: "请检查 Dockerfile 和输出目录。" },
  },
  provision: {
    short: { tr: "Kaynaklar", en: "Resources", de: "Ressourcen", fr: "Ressources", zh: "资源" },
    active: { tr: "Sistem kaynakları hazırlanıyor", en: "Preparing system resources", de: "Systemressourcen werden vorbereitet", fr: "Préparation des ressources système", zh: "正在准备系统资源" },
    failed: { tr: "Sistem kaynakları hazırlanamadı", en: "System resources could not be prepared", de: "Systemressourcen konnten nicht vorbereitet werden", fr: "Les ressources système n'ont pas pu être préparées", zh: "系统资源准备失败" },
    hint: { tr: "Birkaç dakika sonra yeniden deneyin.", en: "Try again in a few minutes.", de: "Versuchen Sie es in einigen Minuten erneut.", fr: "Réessayez dans quelques minutes.", zh: "请几分钟后重试。" },
  },
  start: {
    short: { tr: "Başlatma", en: "Start", de: "Start", fr: "Démarrage", zh: "启动" },
    active: { tr: "Uygulama başlatılıyor", en: "Starting the app", de: "App wird gestartet", fr: "Démarrage de l'application", zh: "正在启动应用" },
    failed: { tr: "Uygulama başlatılamadı", en: "The app could not start", de: "Die App konnte nicht starten", fr: "L'application n'a pas pu démarrer", zh: "应用启动失败" },
    hint: { tr: "Başlangıç komutunu, portu ve ortam değişkenlerini kontrol edin.", en: "Check the start command, port and environment variables.", de: "Prüfen Sie Startbefehl, Port und Umgebungsvariablen.", fr: "Vérifiez la commande de démarrage, le port et les variables d'environnement.", zh: "请检查启动命令、端口和环境变量。" },
  },
  live: {
    short: { tr: "Yayında", en: "Live", de: "Live", fr: "En ligne", zh: "已上线" },
    active: { tr: "Yayına alınıyor", en: "Going live", de: "Wird live geschaltet", fr: "Mise en ligne", zh: "正在上线" },
    failed: { tr: "Yayına alınamadı", en: "Could not go live", de: "Live-Schaltung fehlgeschlagen", fr: "Mise en ligne impossible", zh: "上线失败" },
    hint: { tr: "", en: "", de: "", fr: "", zh: "" },
  },
};

const COPY = {
  aria: { tr: "Derleme adımları", en: "Build steps", de: "Build-Schritte", fr: "Étapes du build", zh: "构建步骤" },
  step: { tr: "Adım {n}/7", en: "Step {n} of 7", de: "Schritt {n} von 7", fr: "Étape {n} sur 7", zh: "第 {n} 步，共 7 步" },
  live: { tr: "Yayında", en: "Live", de: "Live", fr: "En ligne", zh: "已上线" },
  cancelled: { tr: "Derleme iptal edildi", en: "Build cancelled", de: "Build abgebrochen", fr: "Build annulé", zh: "构建已取消" },
  done: { tr: "tamamlandı", en: "done", de: "abgeschlossen", fr: "terminé", zh: "已完成" },
  running: { tr: "sürüyor", en: "in progress", de: "läuft", fr: "en cours", zh: "进行中" },
  failedState: { tr: "hata", en: "failed", de: "fehlgeschlagen", fr: "échec", zh: "失败" },
  pending: { tr: "bekliyor", en: "pending", de: "ausstehend", fr: "en attente", zh: "等待中" },
  cancelledState: { tr: "iptal edildi", en: "cancelled", de: "abgebrochen", fr: "annulé", zh: "已取消" },
} satisfies Record<string, L>;

type SegmentState = "done" | "active" | "failed" | "cancelled" | "pending";

function segmentState(progress: BuildProgress, i: number): SegmentState {
  if (progress.state === "finished" || i < progress.index) return "done";
  if (i > progress.index) return "pending";
  return progress.state === "running" ? "active" : progress.state === "failed" ? "failed" : "cancelled";
}

export function BuildProgressSteps({ progress }: { progress: BuildProgress | null }) {
  const { pick } = usePreferences();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!progress) return null;

  const copy = PHASE_COPY[progress.phase];
  const { state } = progress;
  const sentence =
    state === "running" ? pick(copy.active)
    : state === "failed" ? pick(copy.failed)
    : state === "finished" ? pick(COPY.live)
    : pick(COPY.cancelled);
  const hint = state === "failed" ? pick(copy.hint) : "";

  const label = (
    <span key={`${progress.phase}-${state}`} className={`bp-label text-sm font-medium ${state === "failed" ? "text-danger" : "text-fg"}`}>
      {sentence}
    </span>
  );

  return (
    <section aria-label={pick(COPY.aria)} className="mt-3 rounded-xl border border-panel-border bg-panel-bg/60 p-3.5 sm:p-4">
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="flex h-4 w-4 shrink-0 items-center justify-center">
          {state === "running" && <span className="bp-pulse" />}
          {state === "finished" && <Check size={14} className="text-success" />}
          {state === "failed" && <X size={14} className="text-danger" />}
          {state === "cancelled" && <Square size={12} className="text-panel-muted" />}
        </span>
        {state === "running" ? (
          <div role="status" aria-live="polite" className="min-w-0 flex-1">{label}</div>
        ) : (
          <div className="min-w-0 flex-1">{label}</div>
        )}
        {state !== "finished" && (
          <span className="shrink-0 text-[11px] tabular-nums text-panel-muted">
            {pick(COPY.step).replace("{n}", String(progress.index + 1))}
          </span>
        )}
      </div>
      {hint && <p className="mt-1.5 pl-[26px] text-xs leading-relaxed text-danger/90">{hint}</p>}

      <ol className="mt-3 grid grid-cols-7 gap-1.5">
        {BUILD_PHASES.map((phase, i) => {
          const seg = segmentState(progress, i);
          const short = pick(PHASE_COPY[phase].short);
          const stateText =
            seg === "done" ? COPY.done : seg === "active" ? COPY.running : seg === "failed" ? COPY.failedState : seg === "cancelled" ? COPY.cancelledState : COPY.pending;
          const tone = state === "finished" ? "success" : seg === "done" ? "accent" : seg === "failed" ? "danger" : seg;
          const labelClass =
            state === "finished" || seg === "done" ? "text-panel-muted"
            : seg === "active" ? "font-medium text-fg"
            : seg === "failed" ? "font-medium text-danger"
            : "text-fg-subtle";
          return (
            <li key={phase} aria-current={seg === "active" || seg === "failed" ? "step" : undefined} className="min-w-0">
              <span className="sr-only">{short}: {pick(stateText)}</span>
              <div aria-hidden="true" className="relative h-1 overflow-hidden rounded-full bg-panel-border">
                <span
                  className="bp-fill absolute inset-0 origin-left rounded-full"
                  data-on={ready && seg !== "pending" ? "true" : "false"}
                  data-tone={tone}
                  style={{ "--bp-i": i } as React.CSSProperties}
                >
                  {seg === "active" && <span className="bp-sweep" />}
                </span>
              </div>
              <span aria-hidden="true" className={`mt-1.5 hidden truncate text-[10.5px] leading-tight sm:block ${labelClass}`}>{short}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
