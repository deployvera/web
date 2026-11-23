import { useEffect, useState } from "react";
import { Check, CircleDashed, FastForward, Square, X } from "lucide-react";
import type { ApiBuildPhases } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { formatDuration } from "../../i18n/datetime";
import { phaseRows, type PhaseRow } from "./deploy-phases";
import "./build-progress.css";

const COPY = {
  aria: { tr: "Dağıtım aşamaları", en: "Deployment phases", de: "Bereitstellungsphasen", fr: "Étapes du déploiement", zh: "部署阶段" },
};

function LiveSeconds({ startedAt }: { startedAt: string }) {
  const { lang } = usePreferences();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000));
  return <span className="tabular-nums">{formatDuration(seconds, lang)}</span>;
}

function Icon({ state }: { state: PhaseRow["state"] }) {
  if (state === "running") return <span className="bp-pulse" />;
  if (state === "done") return <Check size={14} className="text-success" />;
  if (state === "skipped") return <FastForward size={14} className="text-accent" />;
  if (state === "failed") return <X size={14} className="text-danger" />;
  if (state === "cancelled") return <Square size={12} className="text-panel-muted" />;
  return <CircleDashed size={14} className="text-fg-subtle" />;
}

/** Phase-by-phase view of one deployment: what is happening now and how long each step took. */
export function DeployPhaseTimeline({ phases }: { phases: ApiBuildPhases | null | undefined }) {
  const { pick, lang } = usePreferences();
  const rows = phaseRows(phases);
  if (!rows) return null;

  return (
    <ol aria-label={pick(COPY.aria)} className="mt-3 space-y-1.5 rounded-xl border border-panel-border bg-panel-bg/60 p-3.5 sm:p-4">
      {rows.map((row) => {
        const tone =
          row.state === "failed" ? "font-medium text-danger"
          : row.state === "running" ? "font-medium text-fg"
          : row.state === "pending" ? "text-fg-subtle"
          : row.state === "skipped" ? "text-fg"
          : "text-panel-muted";
        return (
          <li key={row.id} aria-current={row.state === "running" || row.state === "failed" ? "step" : undefined} className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className="flex h-4 w-4 shrink-0 items-center justify-center">
              <Icon state={row.state} />
            </span>
            <span className={`min-w-0 flex-1 truncate ${tone}`}>
              {pick(row.label)}
              {row.note && <span className="ml-1.5 text-xs font-normal text-panel-muted">· {pick(row.note)}</span>}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-panel-muted">
              {row.state === "running" && row.startedAt ? <LiveSeconds startedAt={row.startedAt} />
                : row.seconds !== null && row.state !== "pending" && row.state !== "skipped" ? formatDuration(row.seconds, lang)
                : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
