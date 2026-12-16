import { api, type BuildPreflightFinding } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";

/**
 * Derleme ön kontrolü (API: build-preflight-gate.js). Son derleme denemesinden önce bulunan
 * sorunları gösterir: engel (derleme başlatılmadı), otomatik düzeltme ve uyarı.
 * Mesajlar API'den TR/EN gelir; de/fr/zh İngilizce gösterir.
 */
const TONE: Record<BuildPreflightFinding["severity"], string> = {
  block: "border-danger/25 bg-danger/10 text-danger",
  fix: "border-success/25 bg-success/[0.07] text-fg",
  warn: "border-warning/25 bg-warning/[0.07] text-fg",
};

export function PreflightNotice({ deploymentId }: { deploymentId: string }) {
  const { pick } = usePreferences();
  const state = useApi(() => api.deploymentPreflight(deploymentId).then((r) => r.preflight), [deploymentId]);
  usePolling(() => void state.refresh(), 30000);
  const findings = state.data?.findings ?? [];
  if (!findings.length) return null;
  const order = { block: 0, fix: 1, warn: 2 } as const;
  const sorted = [...findings].sort((a, b) => order[a.severity] - order[b.severity]);
  const label = (finding: BuildPreflightFinding) => finding.severity === "block"
    ? pick({ tr: "Derlemeyi durdurdu", en: "Stopped the build", de: "Build gestoppt", fr: "Compilation arrêtée", zh: "已阻止构建" })
    : finding.severity === "fix"
      ? (finding.applied
        ? pick({ tr: "Otomatik düzeltildi", en: "Fixed automatically", de: "Automatisch behoben", fr: "Corrigé automatiquement", zh: "已自动修复" })
        : pick({ tr: "Düzeltme önerisi", en: "Suggested fix", de: "Korrekturvorschlag", fr: "Correction suggérée", zh: "建议修复" }))
      : pick({ tr: "Uyarı", en: "Warning", de: "Warnung", fr: "Avertissement", zh: "警告" });
  // Yalnız uygulanmış düzeltmeler varsa başlık "Ne yaptık"tır: kullanıcıdan bir şey istenmez, yapılan bildirilir.
  const onlyDone = sorted.every((finding) => finding.severity === "fix" && finding.applied);
  const anyDone = sorted.some((finding) => finding.severity === "fix" && finding.applied);
  const title = onlyDone
    ? pick({ tr: "Ne yaptık", en: "What we did", de: "Was wir getan haben", fr: "Ce que nous avons fait", zh: "我们做了什么" })
    : pick({ tr: "Derleme ön kontrolü", en: "Build preflight", de: "Build-Vorabprüfung", fr: "Vérification avant compilation", zh: "构建预检" });
  return (
    <section role="status" aria-label={title} data-testid="preflight-notice" className="mt-3 space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium text-fg">{title}</p>
        {anyDone && (
          <a href="#tab=settings" className="text-xs text-accent underline-offset-2 hover:underline">
            {pick({ tr: "Ayarları değiştir", en: "Change settings", de: "Einstellungen ändern", fr: "Modifier les paramètres", zh: "更改设置" })}
          </a>
        )}
      </div>
      <ul className="space-y-2">
        {sorted.map((finding) => (
          <li key={finding.code} data-severity={finding.severity} className={`rounded-xl border px-4 py-3 text-sm ${TONE[finding.severity]}`}>
            <p className="text-xs font-semibold uppercase tracking-wide">{label(finding)}</p>
            <p className="mt-1 leading-relaxed">{pick({ tr: finding.message.tr, en: finding.message.en, zh: finding.message.en })}</p>
            <p className="mt-1 select-text font-mono text-xs opacity-70">{finding.code}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
