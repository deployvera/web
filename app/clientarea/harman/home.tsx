import { Link } from "react-router";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { onDeploymentUpdates } from "../../api/deployment-updates";
import { useApi } from "../../api/use-api";
import { useAuth } from "../../api/auth";
import { usePreferences } from "../../i18n/context";
import { SecurityNotices } from "../security-notices";
import { fill, hc } from "./copy";
import { QuickCreate } from "./quick-create";
import { planName } from "./harman-shell";
import { HomeExtras, PlanNotices } from "./home-extras";
import { gettingStartedState } from "../dashboard/getting-started-state";
import { gettingStartedCopy } from "../dashboard/getting-started";
import { ticketPrefillPath } from "../support/ticket-prefill";
import { internalMode } from "../../lib/internal-mode";

const COUNT_ORDER: Tone[] = ["ok", "busy", "err", "off"];

export default function HarmanHome() {
  const { pick, lang } = usePreferences();
  const { user } = useAuth();
  const services = useApi(() => api.services().then((result) => result.services), []);
  const deployments = useApi(() => api.deployments().then((result) => result.deployments), []);
  const invoices = useApi(() => api.invoices().then((result) => result.invoices).catch(() => []), []);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => onDeploymentUpdates((updates, path) => {
    if (path === "/deployments") deployments.setData(updates);
    else if (deployments.data) deployments.setData(deployments.data.map((item) => ({ ...item, ...updates.find((update) => update.id === item.id) })));
  }), [deployments.data, deployments.setData]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
      document.querySelector<HTMLButtonElement>(`[aria-controls="hm-row-${openId}"]`)?.focus();
      setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  const list = deployments.data ?? [];
  const loading = deployments.data === undefined && deployments.loading;
  const first = !loading && !deployments.error && list.length === 0;
  const live = list.filter((deployment) => deployment.status === "LIVE").length;
  const unpaid = (invoices.data ?? []).filter((invoice) => invoice.status === "UNPAID").length;
  const firstName = user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "";
  const offersFirstSetup = !internalMode && gettingStartedState(services.data ?? [], list).offersFirstSetup;
  const reload = () => { void deployments.reload(); void services.reload(); };

  return (
      <div className="hm-hello">
        {first ? (
          <>
            <span className="hm-mono">{pick(hc.starting)}</span>
            <h1>{fill(pick(hc.hello), { name: firstName })}</h1>
            <p className="hm-dim">{pick(hc.helloLead)}</p>
          </>
        ) : (
          <>
            <span className="hm-mono">{pick(hc.projects)}</span>
            {!loading && (
                {COUNT_ORDER.filter((tone) => count(tone)).map((tone) => (
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <PlanNotices services={services.data} />

      <section className="hm-win hm-dark" aria-label={pick(hc.projects)}>
        <div className="hm-tb" aria-hidden="true"><i /><i /><i /><span className="hm-mono">{pick(hc.log)}</span>{live > 0 && <span className="hm-live">● {fill(pick(hc.live), { n: live })}</span>}</div>
        {deployments.error && !deployments.data ? (
          <p className="hm-cmt">{pick(hc.loadError)} <button type="button" className="hm-btn hm-btn--sm" onClick={() => void deployments.reload()}>{pick(hc.retry)}</button></p>
        ) : first ? (
          <ol className="hm-cmt">
            <li># 1  <b>{pick(hc.steps[0])}</b>   github.com/…/…</li>
            <li># 2  <b>{pick(hc.steps[1])}</b></li>
            <li># 3  <b>{pick(hc.steps[2])}</b> → ….apps.deployvera.com</li>
          </ol>
        ) : (
        )}
        <QuickCreate services={services.data} onCreated={reload} />
      </section>

      {first && offersFirstSetup && (
        <div className="hm-together">
          <p>{pick(hc.together)}<small>{pick(hc.togetherLead)}</small></p>
          <Link to={ticketPrefillPath({ department: "TECHNICAL", subject: gettingStartedCopy[lang].helpSubject })} className="hm-btn hm-btn--sm">{pick(hc.askHelp)}</Link>
        </div>
      )}
      <div className="hm-after">
        <SecurityNotices />
        {list.length > 0 && <p className="hm-dim" style={{ margin: 0, fontSize: 13 }}><Link to="/clientarea/deployments" className="hm-link">{pick(hc.allProjects)} →</Link></p>}
      </div>
    </div>
  );
}

  const { pick } = usePreferences();
  const service = services?.find((item) => item.status === "ACTIVE" && item.plan_kind === "CONTAINER");
  if (!services) return null;
  return (
    <Link to={service ? "/clientarea/invoices" : "/clientarea/order"} className="hm-planline">
      <ChevronRight size={14} aria-hidden="true" />
    </Link>
  );
}
