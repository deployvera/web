import { useEffect, useRef, useState } from "react";
import { Check, GitCommitHorizontal, LoaderCircle } from "lucide-react";
import { api, type ApiDeployment } from "../../api/client";
import { useApi, usePolling } from "../../api/use-api";
import { cachedRead } from "../../api/read-cache";
import { usePreferences } from "../../i18n/context";

export function CommitFreshnessBadge({
  deployment,
}: {
  deployment: ApiDeployment;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  const active = ["QUEUED", "BUILDING", "STARTING"].includes(deployment.status);
  const enabled = visible && supported && deployment.status === "LIVE";
  const state = useApi(
  );
  const result = state.error
    ? "unknown"
  const checking =
    supported &&
    deployment.status === "LIVE" &&
    (!visible || (state.loading && !state.data));
  const label = active
    ? pick({
        tr: "Dağıtım sürüyor",
        en: "Deployment in progress",
        de: "Deployment läuft",
        fr: "Déploiement en cours",
        zh: "部署进行中",
      })
    : checking
      ? pick({
          tr: "Commit kontrol ediliyor",
          en: "Checking commit",
          de: "Commit wird geprüft",
          fr: "Vérification du commit",
          zh: "正在检查提交",
        })
      : result === "current"
        ? pick({
            tr: "Son commit yayında",
            en: "Latest commit live",
            de: "Neuester Commit live",
            fr: "Dernier commit en ligne",
            zh: "最新提交已上线",
          })
        : result === "behind"
          ? pick({
              de: "Neuer Commit verfügbar",
              fr: "Nouveau commit disponible",
              zh: "有新提交",
            })
          : pick({
              de: "Commit nicht verifiziert",
              fr: "Commit non vérifié",
              zh: "提交未验证",
            });
  const Icon =
    checking || active
      ? LoaderCircle
      : result === "current"
        ? Check
        : GitCommitHorizontal;
  const tone =
    active || checking
      : result === "current"
        : result === "behind"
          : "text-panel-muted";
  if (!supported && !active) return null;
  return (
    <span
      ref={ref}
      title={
        state.data
          ? `Live: ${state.data.deployed ?? "—"} · Git: ${state.data.latest ?? "—"}`
          : label
      }
    >
      <Icon
        size={12}
        className={active ? "motion-safe:animate-spin shrink-0" : "shrink-0"}
      />
    </span>
  );
}
