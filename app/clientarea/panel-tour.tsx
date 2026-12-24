import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { usePreferences } from "../i18n/context";
import type { TranslationKey } from "../i18n/translations";
import { internalMode } from "../lib/internal-mode";
import { isInternalBlockedPath } from "../lib/internal-access";

export const PANEL_TOUR_EVENT = "deployvera:start-panel-tour";

const STORAGE_KEY = "deployvera:panel-tour:v3";

type TargetRect = { top: number; left: number; width: number; height: number };
type TourStep = {
  route: string;
  target: string;
  title: TranslationKey;
  body: TranslationKey;
};

const ALL_TOUR_STEPS: TourStep[] = [
  { route: "/clientarea", target: "dashboard", title: "panel.dashboard", body: "tour.dashboardPageBody" },
  { route: "/clientarea", target: "health", title: "tour.healthTitle", body: "tour.healthBody" },
  { route: "/clientarea", target: "summary", title: "tour.summaryTitle", body: "tour.summaryBody" },
  { route: "/clientarea/services", target: "services-summary", title: "tour.servicesSummaryTitle", body: "tour.servicesSummaryBody" },
  { route: "/clientarea/services", target: "services-list", title: "tour.servicesTitle", body: "tour.servicesManageBody" },
  { route: "/clientarea/databases", target: "databases-list", title: "panel.databases", body: "tour.databasesBody" },
  { route: "/clientarea/deployments", target: "deployments-summary", title: "tour.deploymentsSummaryTitle", body: "tour.deploymentsSummaryBody" },
  { route: "/clientarea/deployments", target: "deployments-list", title: "tour.deploymentsTitle", body: "tour.deploymentsManageBody" },
  { route: "/clientarea/order", target: "order-category", title: "tour.orderCategoryTitle", body: "tour.orderCategoryBody" },
  { route: "/clientarea/order", target: "order-plans", title: "tour.orderPlansTitle", body: "tour.orderPlansBody" },
  { route: "/clientarea/domains", target: "domains-content", title: "panel.domains", body: "tour.domainsPageBody" },
  { route: "/clientarea/invoices", target: "invoices-summary", title: "tour.invoicesSummaryTitle", body: "tour.invoicesSummaryBody" },
  { route: "/clientarea/invoices", target: "invoices-list", title: "panel.invoices", body: "tour.invoicesManageBody" },
  { route: "/clientarea/support", target: "support-summary", title: "tour.supportSummaryTitle", body: "tour.supportSummaryBody" },
  { route: "/clientarea/support", target: "support-list", title: "panel.support", body: "tour.supportManageBody" },
  { route: "/clientarea/profile", target: "profile-privacy", title: "tour.profilePrivacyTitle", body: "tour.profilePrivacyBody" },
  { route: "/clientarea/profile", target: "profile-details", title: "panel.profile", body: "tour.profileManageBody" },
  { route: "/clientarea/settings", target: "settings-security", title: "tour.settingsSecurityTitle", body: "tour.settingsSecurityBody" },
  { route: "/clientarea/settings", target: "settings-notifications", title: "tour.settingsNotificationsTitle", body: "tour.settingsNotificationsBody" },
];

/** Dahili kurulumda paket/plan seçimi yoktur; ilgili tur adımları gösterilmez. */
const INTERNAL_HIDDEN_TOUR_TARGETS = new Set(["order-category", "order-plans"]);

const TOUR_STEPS = internalMode
  ? ALL_TOUR_STEPS.filter((item) => !isInternalBlockedPath(item.route) && !INTERNAL_HIDDEN_TOUR_TARGETS.has(item.target))
  : ALL_TOUR_STEPS;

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
    if (window.localStorage.getItem(STORAGE_KEY) !== "done") {
      start();
    }
    return () => window.removeEventListener(PANEL_TOUR_EVENT, onStart);
  }, [start]);

  useEffect(() => {
    if (open && location.pathname !== current.route) navigate(current.route);
  }, [current.route, location.pathname, navigate, open]);

  const measure = useCallback(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(
      `[data-tour="${current.target}"], [data-tour-nav="${current.target}"]`,
    ));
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
    const reveal = window.setTimeout(() => {
      const element = document.querySelector<HTMLElement>(
        `[data-tour="${current.target}"], [data-tour-nav="${current.target}"]`,
      );
      if (!element) return;
      const rect = element.getBoundingClientRect();
      if (rect.top < 12 || rect.bottom > window.innerHeight - 12) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 120);
    return () => window.clearTimeout(reveal);
  }, [current.target, location.pathname, open]);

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
          className="pointer-events-none fixed rounded-xl border-2 border-accent bg-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.64)] transition-all duration-200"
          style={target}
        />
      ) : (
        <div aria-hidden="true" className="fixed inset-0 bg-black/65" />
      )}
      <section
        className="panel-modal-surface fixed rounded-2xl border border-panel-border bg-panel-card p-5 text-fg shadow-2xl"
        style={{ top: tooltipTop, left: tooltipLeft, width: tooltipWidth }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-accent">{progress}</span>
          <button type="button" onClick={close} aria-label={t("tour.skip")} className="rounded-full p-1 text-panel-muted hover:bg-panel-hover hover:text-fg">
            <X size={17} />
          </button>
        </div>
        <h2 className="mt-4 text-lg font-semibold">{t(current.title)}</h2>
        <p className="mt-2 text-sm leading-relaxed text-panel-muted">{t(current.body)}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-panel-border px-4 py-2 text-xs font-medium text-panel-muted hover:bg-panel-hover disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowLeft size={14} /> {t("tour.back")}
          </button>
          <div className="flex items-center gap-2">
            <button type="button" onClick={close} className="rounded-full px-3 py-2 text-xs font-medium text-panel-muted hover:bg-panel-hover hover:text-fg">
              {t("tour.skip")}
            </button>
            <button
              type="button"
              onClick={() => step === TOUR_STEPS.length - 1 ? close() : setStep((value) => value + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 text-xs font-semibold text-brand-ink hover:bg-brand-dark"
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
