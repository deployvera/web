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

  return (
      aria-label={pick({
        tr: "Derleme kaynak ölçümü",
        en: "Build resource measurements",
        de: "Build-Ressourcenmessung",
        fr: "Mesures des ressources du build",
        zh: "构建资源测量",
      })}
    >
        </span>
      </div>
  );
}
