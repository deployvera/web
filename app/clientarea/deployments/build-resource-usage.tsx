import { api } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";

export default function BuildResourceUsage({
  deploymentId,
  buildId,
  active = true,
}: {
  deploymentId: string;
  buildId: string;
  active?: boolean;
}) {
  const { pick, lang } = usePreferences();
  const state = useApi(
    () => api.buildResourceUsage(deploymentId, buildId).then((r) => r.buildUsage),
    [deploymentId, buildId],
  );
  usePolling(() => void state.refresh(), 30000, active);

  const data = state.data;
  const format = (n: number | null | undefined, unit: string) =>
    n === null || n === undefined
      ? "—"
      : `${n.toLocaleString(lang, { maximumFractionDigits: unit === "MB" ? 0 : 2 })} ${unit}`;

  const missing = !data?.current;
  const labels = {
    cpu: "CPU",
    ram: "RAM",
    peak: pick({ tr: "Pik RAM", en: "Peak RAM", de: "Max. RAM", fr: "Pic RAM", zh: "峰值内存" }),
  };
  return (
    <section
      role="region"
      aria-label={pick({
        tr: "Derleme kaynak ölçümü",
        en: "Build resource measurements",
        de: "Build-Ressourcenmessung",
        fr: "Mesures des ressources du build",
        zh: "构建资源测量",
      })}
      className="mt-2.5 rounded-lg border border-panel-border bg-panel-bg/60 px-3 py-2 text-xs text-panel-muted"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <dl className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {([
            [labels.cpu, format(data?.current?.cpuVcpu, "vCPU")],
            [labels.ram, format(data?.current?.memoryMb, "MB")],
            [labels.peak, format(data?.peakMemoryMb, "MB")],
          ] as const).map(([label, value]) => (
            <div key={label} className="flex gap-1">
              <dt>{label}:</dt>
              <dd className="font-mono text-fg tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <span className="text-[11px] text-panel-muted">
          {data?.sampledAt
            ? new Date(data.sampledAt).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" })
            : state.error
              ? pick({ tr: "Ölçüm yok", en: "Unavailable", de: "Nicht verfügbar", fr: "Indisponible", zh: "不可用" })
              : pick({ tr: "Örnekleniyor…", en: "Sampling…", de: "Messung läuft…", fr: "Mesure…", zh: "采样中…" })}
        </span>
      </div>
      <p className="mt-1.5 text-[11px] leading-5">
        {pick({
          tr: "Yalnızca derleme yardımcısı yaklaşık dakikada bir örneklenir; paylaşılan Docker derleme motorunun toplam tüketimini kapsamaz.",
          en: "Only the build helper is sampled roughly once per minute; it does not include the shared Docker build engine's total usage.",
          de: "Nur der Build-Helfer wird etwa minütlich gemessen; der Gesamtverbrauch der gemeinsamen Docker-Build-Engine ist nicht enthalten.",
          fr: "Seul l'auxiliaire de build est échantillonné environ chaque minute ; la consommation totale du moteur Docker partagé n'est pas incluse.",
          zh: "仅对构建辅助容器约每分钟采样一次，不含共享 Docker 构建引擎的总消耗。",
        })}
        {missing && " " + pick({
          tr: "Eksik ölçümler sıfır olarak gösterilmez.",
          en: "Missing measurements are not shown as zero.",
          de: "Fehlende Messwerte werden nicht als null angezeigt.",
          fr: "Les mesures manquantes ne sont pas affichées comme zéro.",
          zh: "缺失的测量值不会显示为零。",
        })}
      </p>
    </section>
  );
}
