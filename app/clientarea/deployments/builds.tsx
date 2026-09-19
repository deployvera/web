import { useCallback, useEffect, useRef, useState } from "react";
import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { formatDuration } from "../../i18n/datetime";
import { TimeAgo } from "../../components/datetime";
import type { TranslationKey } from "../../i18n/translations";
import { Card } from "../ui";
import { LogOutput } from "./log-output";

/** Coolify'ın derleme durumları — bizim dağıtım durumlarımızdan ayrı. */
const RUNNING = new Set(["in_progress", "queued", "running"]);

const TONES: Record<string, string> = {
};

/**
 * Süren derlemenin geçen süresi.
 *
 * Sunucudan saniye başı veri çekmek anlamsız: başlangıç anı belli, gerisi
 * saymaca. Coolify'ın kendi arayüzündeki gibi akan bir sayaç.
 */
function Elapsed({ startedAt }: { startedAt: string }) {
  const { lang } = usePreferences();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.max(0, Math.round((now - new Date(startedAt).getTime()) / 1000));
  return <span className="tabular-nums">{formatDuration(seconds, lang)}</span>;
}

function BuildRow({
  deploymentId,
  build,
  refreshVersion,
  canRollback,
  rollbackDisabled,
  onRollback,
}: {
  deploymentId: string;
  build: ApiBuild;
  refreshVersion: number;
  canRollback: boolean;
  rollbackDisabled: boolean;
  onRollback?: (build: ApiBuild) => Promise<void>;
}) {
  const [log, setLog] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const running = RUNNING.has(build.status);
  const commitMessage = build.commitMessage?.replace(/\s+/g, " ").trim() || null;

  const fetchLog = useCallback(async () => {
    try {
      setLog(full.log ?? "");
    } catch (error) {
      console.warn("[builds] kayıt alınamadı", error);
    }

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    void fetchLog().finally(() => setLoading(false));
  }, [open, fetchLog, refreshVersion]);

  // Derleme sürerken açık kayıt kendiliğinden tazelensin — sayfa açık
  // dursa bile donmuş görünmesin. Bittiğinde son hâlini yakalamak için
  // bir kez daha çekiliyor (poll aralığını beklemeden).
  usePolling(() => void fetchLog(), 10000, open && running);

  const wasRunning = useRef(running);
  useEffect(() => {
    if (open && wasRunning.current && !running) void fetchLog();
    wasRunning.current = running;
  }, [running, open, fetchLog]);

  return (
    <div className="border-t border-panel-border py-3 first:border-t-0 first:pt-0">
        <button
          type="button"
          aria-expanded={open}
        >
          {open ? (
            <ChevronDown size={14} className="shrink-0 text-panel-muted" />
          ) : (
            <ChevronRight size={14} className="shrink-0 text-panel-muted" />
          )}

          <span
          >
          </span>

            {(build.commit || commitMessage) && (
                {build.commit && (
                  </span>
                )}
                {commitMessage && (
                  </span>
                )}
              </span>
            )}
            <span className="block truncate text-[11px] text-panel-muted">
              {build.startedAt && <TimeAgo value={build.startedAt} />}
              <span className="mx-1.5 text-fg-subtle">·</span>
              {t(`dp.trigger.${build.trigger}` as TranslationKey)}
            </span>
          </span>

            ) : build.durationSeconds !== null ? (
              formatDuration(build.durationSeconds, lang)
            ) : (
              "—"
            )}
          </span>
        </button>

        {canRollback && onRollback && (
          <button
            type="button"
            disabled={rollbackDisabled}
            onClick={() => void onRollback(build)}
            title={t("dp.rollbackThis")}
          >
            <History size={13} />
            <span className="hidden sm:inline">{t("dp.rollbackThis")}</span>
          </button>
        )}
      </div>

      {open && (
        <LogOutput className="mt-3 max-h-80 overflow-auto rounded-xl bg-panel-bg p-4 font-mono text-[11px] leading-relaxed text-panel-muted">
        </LogOutput>
      )}
    </div>
  );
}

export function BuildsSection({
  deploymentId,
  refreshVersion = 0,
  rollbackDisabled = false,
  onRollback,
}: {
  deploymentId: string;
  refreshVersion?: number;
  rollbackDisabled?: boolean;
  onRollback?: (build: ApiBuild) => Promise<void>;
}) {
  const { t, pick } = usePreferences();
  const rollbackState = useApi(
    () => api.rollbackOptions(deploymentId).then((r) => r.options),
    [deploymentId, refreshVersion],
  );
  const rollbackOptions = rollbackState.data ?? [];


  return (
    <Card className="p-5 sm:p-6">
      <p className="mt-1 text-xs text-panel-muted">
      </p>

      <div className="mt-4">
            .slice(0, 10)
            .map((build) => {
              return (
                <BuildRow
                  key={build.id}
                  deploymentId={deploymentId}
                  build={build}
                  refreshVersion={refreshVersion}
                  canRollback={canRollback}
                  rollbackDisabled={rollbackDisabled}
                  onRollback={onRollback}
                />
              );
          <p className="text-xs text-panel-muted">
            {state.loading ? t("common.loading") : t("dp.buildsEmpty")}
          </p>
        )}
      </div>
      {rollbackOptions.some((option) => !option.isCurrent) && (
        <p className="mt-3 text-[11px] leading-relaxed text-panel-muted">{t("dp.rollbackHint")}</p>
      )}
    </Card>
  );
}
