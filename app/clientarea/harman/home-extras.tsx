import { useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import type { ApiService } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { internalMode } from "../../lib/internal-mode";
import { FREE_CTA, FREE_PLAN_PATH, FREE_SPEC, FREE_START, TRIAL_ENDED } from "../dashboard/plan-notices";

/** Plan notices above the project list; same rules as the classic dashboard. */
export function PlanNotices({ services }: { services?: ApiService[] }) {
  const { pick, t } = usePreferences();
  if (internalMode || !services) return null;
  const trial = services.find((service) => service.is_trial);
  if (services.length === 0) {
    return (
      <p className="hm-note" data-tone="ok" data-testid="permanent-free-notice">
      </p>
    );
  }
  if (trial && trial.status !== "ACTIVE") {
    return <p className="hm-note" data-tone="err" data-testid="dashboard-priority">{pick(TRIAL_ENDED)} <Link to="/clientarea/invoices">{t("dp.payNow")} →</Link></p>;
  }
  return null;
}

/** `?pilot=design-partner` links from the classic dashboard still open the pilot request. */
export function HomeExtras() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get("pilot") === "design-partner") navigate("/clientarea/support?new=1&pilot=design-partner", { replace: true });
  }, [navigate, searchParams]);
  return null;
}
