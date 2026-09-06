import { useApi, usePolling } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { formatDuration } from "../../i18n/datetime";
import { TimeAgo } from "../../components/datetime";
import type { TranslationKey } from "../../i18n/translations";
import { Card } from "../ui";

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

  const [log, setLog] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const running = RUNNING.has(build.status);


    try {
      setLog(full.log ?? "");
    } catch (error) {
      console.warn("[builds] kayıt alınamadı", error);
    }

  return (
    <div className="border-t border-panel-border py-3 first:border-t-0 first:pt-0">
        >

          </span>
        )}



      )}
    </div>
  );
}



  return (
    <Card className="p-5 sm:p-6">

      <div className="mt-4">
            .slice(0, 10)
          <p className="text-xs text-panel-muted">
            {state.loading ? t("common.loading") : t("dp.buildsEmpty")}
          </p>
        )}
      </div>
    </Card>
  );
}
