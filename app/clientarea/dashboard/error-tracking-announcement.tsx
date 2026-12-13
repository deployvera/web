import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Bug, X } from "lucide-react";
import { api, type ApiService } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { Panel } from "../ui";
import { cardView } from "../services/error-tracking";
import { ANNOUNCE_KEY, dismiss, isDismissed, probeTargets } from "./announce-state";

  badge: { tr: "Yeni", en: "New", de: "Neu", fr: "Nouveau", zh: "新功能" },
  title: { tr: "Hata takibi artık panelde", en: "Error tracking is now in the panel", de: "Fehlerverfolgung jetzt im Panel", fr: "Le suivi des erreurs est dans le panel", zh: "错误追踪现已上线" },
  body: {
    tr: "Uygulamanızdaki çalışma zamanı hataları kullanıcılarınızdan önce size ulaşsın. Hata takibini hizmet başına tek tıkla açarsınız; hatalar gruplanır, yığın izi panelde görünür, yeni bir hata türünde e-posta alırsınız.",
    en: "Hear about runtime errors in your app before your users do. Turn error tracking on per service in one click: errors are grouped, stack traces show in the panel, and you get an e-mail when a new kind of error appears.",
    de: "Erfahren Sie von Laufzeitfehlern Ihrer App vor Ihren Nutzern. Die Fehlerverfolgung aktivieren Sie pro Dienst mit einem Klick: Fehler werden gruppiert, Stacktraces erscheinen im Panel, bei einer neuen Fehlerart erhalten Sie eine E-Mail.",
    fr: "Soyez prévenu des erreurs d'exécution de votre app avant vos utilisateurs. Activez le suivi des erreurs par service en un clic : les erreurs sont regroupées, les piles d'appels s'affichent dans le panel et vous recevez un e-mail pour toute nouvelle erreur.",
    zh: "比用户更早发现应用的运行时错误。按服务一键开启错误追踪：错误自动归并，堆栈跟踪在面板中查看，出现新类型的错误时您会收到电子邮件。",
  },
  facts: {
  },
  open: { tr: "Hata izlemeyi aç", en: "Open error tracking", de: "Fehlerverfolgung öffnen", fr: "Ouvrir le suivi des erreurs", zh: "开启错误追踪" },
  learn: { tr: "Nasıl çalışır", en: "How it works", de: "So funktioniert es", fr: "Comment ça marche", zh: "了解详情" },
  close: { tr: "Duyuruyu kapat", en: "Dismiss announcement", de: "Hinweis schließen", fr: "Fermer l'annonce", zh: "关闭公告" },
};

/**
 * Genel bakışta kapatılabilir duyuru. Yalnızca hata takibi gerçekten açılabilir durumdaysa
 * (etkin konteyner hizmeti, uygun plan, henüz kapalı, API bu özelliği sunuyor) çizilir;
 * özellik yoksa ya da zaten açıksa hiçbir şey göstermez. Kapatma localStorage'da hatırlanır.
 */
  const [hidden, setHidden] = useState(true);
  const [targetId, setTargetId] = useState<string | null>(null);
  const targets = probeTargets(services);
  const probeKey = targets.map((s) => s.id).join(",");

  useEffect(() => {
    if (typeof window === "undefined" || isDismissed(window.localStorage)) return;
    let live = true;
    Promise.allSettled(targets.map((s) => api.errorTracking(s.id))).then((results) => {
      if (!live) return;
      const at = results.findIndex((r) => r.status === "fulfilled" && cardView(r.value) === "off");
      if (at < 0) return;
      setTargetId(targets[at].id);
      setHidden(false);
    });
    return () => { live = false; };
    // targets yalnızca probeKey değişince yeniden hesaplanır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [probeKey]);

  return (
    <Panel
      tone="accent"
      className="relative"
    >
      <button
        type="button"
        className="nv-btn nv-btn-ghost panel-btn-sm absolute right-3 top-3"
        data-testid="announce-error-tracking-close"
      >
        <X size={16} aria-hidden="true" />
      </button>
      <div data-testid="announce-error-tracking" data-key={ANNOUNCE_KEY}>
        <div className="mt-4 flex flex-wrap items-center gap-3">
        </div>
      </div>
    </Panel>
  );
}
