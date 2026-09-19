import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { usePreferences } from "../i18n/context";
import type { TranslationKey } from "../i18n/translations";

export const PANEL_TOUR_EVENT = "deployvera:start-panel-tour";


type TargetRect = { top: number; left: number; width: number; height: number };
type TourStep = {
  route: string;
  target: string;
  title: TranslationKey;
  body: TranslationKey;
};

  { route: "/clientarea", target: "dashboard", title: "panel.dashboard", body: "tour.dashboardPageBody" },
];

/** Layout seviyesinde yaşar; rota değişirken kapanmadan bütün paneli tanıtır. */
export default function PanelTour() {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<TargetRect | null>(null);
  const current = TOUR_STEPS[step];

  const start = useCallback(() => {
    setStep(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onStart = () => start();
    window.addEventListener(PANEL_TOUR_EVENT, onStart);
      start();
    }
    return () => window.removeEventListener(PANEL_TOUR_EVENT, onStart);
  }, [start]);

  useEffect(() => {
    if (open && location.pathname !== current.route) navigate(current.route);
  }, [current.route, location.pathname, navigate, open]);

  const measure = useCallback(() => {
    const element = elements.find((candidate) => {
      const rect = candidate.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
    if (!element) {
      setTarget(null);
      return;
    }
    const rect = element.getBoundingClientRect();
    setTarget({
      top: Math.max(8, rect.top - 6),
      left: Math.max(8, rect.left - 6),
      width: Math.min(window.innerWidth - 16, rect.width + 12),
      height: rect.height + 12,
    });
  }, [current.target]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(measure);
    const delayedMeasure = window.setTimeout(measure, 180);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        window.localStorage.setItem(STORAGE_KEY, "done");
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(delayedMeasure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [location.pathname, measure, open]);

  const close = () => {
    window.localStorage.setItem(STORAGE_KEY, "done");
    setOpen(false);
  };
  const progress = useMemo(
    () => t("tour.progress", { current: step + 1, total: TOUR_STEPS.length }),
    [step, t],
  );

  if (!open || typeof document === "undefined") return null;

  const tooltipWidth = Math.min(380, window.innerWidth - 32);
  const tooltipLeft = target
    ? Math.min(window.innerWidth - tooltipWidth - 16, Math.max(16, target.left + target.width + 18))
    : Math.max(16, (window.innerWidth - tooltipWidth) / 2);
  const tooltipTop = target
    ? Math.min(window.innerHeight - 270, Math.max(16, target.top - 12))
    : Math.max(16, window.innerHeight / 2 - 130);

  return createPortal(
    <div className="fixed inset-0 z-[250]" role="dialog" aria-modal="true" aria-label={t("tour.label")}>
      {target ? (
        <div
          aria-hidden="true"
          style={target}
        />
      ) : (
      )}
      <section
        style={{ top: tooltipTop, left: tooltipLeft, width: tooltipWidth }}
      >
        <div className="flex items-center justify-between gap-3">
            <X size={17} />
          </button>
        </div>
        <h2 className="mt-4 text-lg font-semibold">{t(current.title)}</h2>
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={step === 0}
          >
            <ArrowLeft size={14} /> {t("tour.back")}
          </button>
          <div className="flex items-center gap-2">
              {t("tour.skip")}
            </button>
            <button
              type="button"
              onClick={() => step === TOUR_STEPS.length - 1 ? close() : setStep((value) => value + 1)}
            >
              {step === TOUR_STEPS.length - 1 ? <>{t("tour.finish")} <Check size={14} /></> : <>{t("tour.next")} <ArrowRight size={14} /></>}
            </button>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}
