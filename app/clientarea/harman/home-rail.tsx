import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { Check, Copy, Star, X } from "lucide-react";
import { api, type ApiDeployment, type ApiService } from "../../api/client";
import { useApi } from "../../api/use-api";
import { cachedRead } from "../../api/read-cache";
import { usePreferences } from "../../i18n/context";
import { internalMode } from "../../lib/internal-mode";
import { commitFreshnessKey, commitFreshnessSupported } from "../deployments/commit-freshness-badge";
import { ERROR_TRACKING_COPY, useErrorTrackingOffer } from "../dashboard/error-tracking-announcement";
import { ResourceSummary } from "../resource-summary";
import { fill, hc } from "./copy";
import { toneOf } from "./project-row";

const STORE = "dv-hm-rail:";
// Rail cards render only after client-side data loads, so reading storage in the initializer cannot mismatch SSR.
const readStore = (key: string) => (typeof window === "undefined" ? null : window.localStorage.getItem(STORE + key));
const writeStore = (key: string, value: string) => { try { window.localStorage.setItem(STORE + key, value); } catch { /* private mode: dismissal lasts this visit */ } };

/** Dismissal that survives reloads; `stamp` lets a changed situation (new problems) show the card again. */
function useDismissed(key: string, stamp = "1") {
  const [dismissed, setDismissed] = useState(() => readStore(key) === stamp);
  useEffect(() => setDismissed(readStore(key) === stamp), [key, stamp]);
  return [dismissed, () => { writeStore(key, stamp); setDismissed(true); }] as const;
}

function RailCard({ title, onDismiss, children, testId, closeTestId }: { title: string; onDismiss: () => void; children: ReactNode; testId: string; closeTestId?: string }) {
  const { pick } = usePreferences();
  return (
    <section className="hm-card" aria-label={title} data-testid={testId}>
      <header><h2>{title}</h2><button type="button" className="hm-x" aria-label={`${pick(hc.dismiss)}: ${title}`} data-testid={closeTestId} onClick={onDismiss}><X aria-hidden="true" /></button></header>
      {children}
    </section>
  );
}

/** Failed builds now; live versions behind their branch once the (cached, shared with the row badges) status arrives. */
function AttentionCard({ deployments, unpaid }: { deployments: ApiDeployment[]; unpaid: number }) {
  const { pick } = usePreferences();
  const live = deployments.filter((deployment) => deployment.status === "LIVE" && toneOf(deployment) !== "err" && commitFreshnessSupported(deployment)).slice(0, 20);
  const behind = useApi(async () => {
    const results = await Promise.allSettled(live.map((deployment) =>
      cachedRead(commitFreshnessKey(deployment), 180_000, () => api.deploymentCommitStatus(deployment.id))));
    // Locked or unreachable sources stay silent here; the row badge explains them.
    return live.filter((_, index) => { const result = results[index]; return result.status === "fulfilled" && result.value.state === "behind"; });
  }, [live.map(commitFreshnessKey).join("|")]);
  const project = (deployment: ApiDeployment, why: string, tone: string, hash = "") =>
    ({ key: `${deployment.id}:${tone}`, name: deployment.name, why, tone, to: `/clientarea/deployments/${deployment.id}${hash}` });
  const items = [
    ...(unpaid > 0 ? [{ key: `invoices:${unpaid}`, name: fill(pick(hc.unpaid), { n: unpaid }).replace(/[.。]$/, ""), why: pick(hc.toBilling), tone: "err", to: "/clientarea/invoices?status=unpaid" }] : []),
    ...deployments.filter((deployment) => toneOf(deployment) === "err").map((deployment) => project(deployment, pick(hc.attnFailed), "err", "#tab=activity")),
    ...(behind.data ?? []).map((deployment) => project(deployment, pick(hc.attnBehind), "warn")),
  ];
  const stamp = items.map((item) => item.key).sort().join(",");
  const [dismissed, dismiss] = useDismissed("attention", stamp);
  if (items.length === 0 || dismissed) return null;
  return (
    <RailCard title={pick(hc.attention)} onDismiss={dismiss} testId="hm-attention">
      <ul className="hm-attn">
        {items.map(({ key, name, why, tone, to }) => (
          <li key={key} data-tone={tone}>
            <Link to={to}><b>{name}</b><small>{why}</small></Link>
          </li>
        ))}
      </ul>
    </RailCard>
  );
}

/** Teammates: shares on the first few projects (one cached read each; a locked panel reads as "not yet"). */
const hasTeammate = (deployments: ApiDeployment[]) => Promise.allSettled(deployments.slice(0, 3).map((deployment) =>
  cachedRead(`deployment-shares:${deployment.id}`, 300_000, () => api.deploymentShares(deployment.id))))
  .then((results) => results.some((result) => result.status === "fulfilled" && (result.value.shares?.length ?? 0) > 0));

function ChecklistCard({ deployments }: { deployments: ApiDeployment[] }) {
  const { pick } = usePreferences();
  const [manual, setManual] = useState<string[]>(() => { try { return JSON.parse(readStore("setup") ?? "[]"); } catch { return []; } });
  const team = useApi(() => hasTeammate(deployments), [deployments.slice(0, 3).map((deployment) => deployment.id).join(",")]);
  const [dismissed, dismiss] = useDismissed("setup-dismissed");
  const first = deployments.find((deployment) => deployment.status === "LIVE") ?? deployments[0];
  const project = first ? `/clientarea/deployments/${first.id}` : "/clientarea/deployments";
  const items = [
    { key: "live", label: pick(hc.setupLive), to: "/clientarea/deployments/new", auto: deployments.some((deployment) => deployment.status === "LIVE") },
    { key: "domain", label: pick(hc.setupDomain), to: "/clientarea/domains", auto: deployments.some((deployment) => deployment.custom_domain) },
    // Reading env vars needs a password re-check, so this one is ticked by hand.
    { key: "env", label: pick(hc.setupEnv), to: `${project}#tab=environment`, auto: false },
    { key: "team", label: pick(hc.setupTeam), to: `${project}#tab=access`, auto: team.data === true },
  ].map((item) => ({ ...item, done: item.auto || manual.includes(item.key) }));
  const doneCount = items.filter((item) => item.done).length;
  if (dismissed || doneCount === items.length) return null;
  const toggle = (key: string) => {
    const next = manual.includes(key) ? manual.filter((item) => item !== key) : [...manual, key];
    setManual(next);
    writeStore("setup", JSON.stringify(next));
  };
  return (
    <RailCard title={`${pick(hc.setup)} · ${doneCount}/${items.length}`} onDismiss={dismiss} testId="hm-setup">
      <ul className="hm-check">
        {items.map((item) => (
          <li key={item.key} data-done={item.done ? "true" : undefined}>
            <input type="checkbox" checked={item.done} disabled={item.auto} onChange={() => toggle(item.key)} aria-label={item.label} />
            <Link to={item.to}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </RailCard>
  );
}

function InviteCard({ inviteUrl, totalInvited, discountPercent }: { inviteUrl: string; totalInvited: number; discountPercent: number }) {
  const { pick } = usePreferences();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const [dismissed, dismiss] = useDismissed("invite");
  if (dismissed) return null;
  const copy = () => {
    void navigator.clipboard?.writeText(inviteUrl);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <RailCard title={pick(hc.invite)} onDismiss={dismiss} testId="hm-invite">
      <p className="hm-card-lead">{pick(hc.inviteLead)}</p>
      <div className="hm-copy">
        <input readOnly value={inviteUrl} aria-label={pick(hc.inviteLink)} onFocus={(event) => event.currentTarget.select()} />
        <button type="button" className="hm-btn hm-btn--sm" onClick={copy}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{pick(copied ? hc.copied : hc.copyLink)}</button>
      </div>
      <p className="hm-card-meta">{fill(pick(hc.invited), { n: totalInvited })}{discountPercent > 0 && <> · {fill(pick(hc.discount), { n: discountPercent })}</>}</p>
    </RailCard>
  );
}

/** Small review ask, same eligibility as the classic first-deploy card; dismissal is stored by the API. */
function ReviewCard({ deploymentId, onChanged }: { deploymentId?: string | null; onChanged: () => void }) {
  const { pick } = usePreferences();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "failed">("idle");
  useEffect(() => {
    if (state !== "sent") return;
    const timer = setTimeout(onChanged, 4000);
    return () => clearTimeout(timer);
  }, [state, onChanged]);
  const send = () => {
    setState("busy");
    // Not published: this compact card does not ask for the public-quote consent the classic card has.
    api.submitFeedback({ rating, comment: comment.trim(), deploymentId, allowPublic: false })
      .then(() => setState("sent"), () => setState("failed"));
  };
  return (
    <RailCard title={pick(hc.review)} onDismiss={() => void api.dismissFeedback().then(onChanged, onChanged)} testId="hm-review">
      {state === "sent" ? <p className="hm-card-lead">{pick(hc.thanks)}</p> : (
        <>
          <p className="hm-card-lead">{pick(hc.reviewLead)}</p>
          <div className="hm-stars">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" aria-pressed={rating === value} aria-label={fill(pick(hc.stars), { n: value })} data-on={value <= rating ? "true" : undefined} onClick={() => setRating(value)}><Star aria-hidden="true" /></button>
            ))}
          </div>
          {rating > 0 && (
            <>
              <textarea rows={2} maxLength={1000} value={comment} placeholder={pick(hc.reviewNote)} aria-label={pick(hc.reviewNote)} onChange={(event) => setComment(event.target.value)} />
              <button type="button" className="hm-btn hm-btn--sm hm-btn--pri" disabled={state === "busy"} onClick={send}>{pick(hc.send)}</button>
              {state === "failed" && <p className="hm-card-meta" role="alert">{pick(hc.sendFailed)}</p>}
            </>
          )}
        </>
      )}
    </RailCard>
  );
}

/** The classic error-tracking announcement as a short rail card (same probe, dismissal and test ids). */
function ErrorTrackingCard({ services }: { services: ApiService[] }) {
  const { pick, lang } = usePreferences();
  const [targetId, close] = useErrorTrackingOffer(services);
  if (!targetId) return null;
  return (
    <RailCard title={pick(ERROR_TRACKING_COPY.title)} onDismiss={close} testId="announce-error-tracking" closeTestId="announce-error-tracking-close">
      <p className="hm-card-lead">{pick(ERROR_TRACKING_COPY.facts)}</p>
      <div className="hm-card-actions">
        <Link className="hm-btn hm-btn--sm hm-btn--pri" to={`/clientarea/services/${targetId}#error-tracking`}>{pick(ERROR_TRACKING_COPY.open)}</Link>
        <Link className="hm-link" to={`/docs/${lang}/error-tracking`}>{pick(ERROR_TRACKING_COPY.learn)}</Link>
      </div>
    </RailCard>
  );
}

/** Right rail of the Projects page; every card hides when it does not apply or is dismissed. */
export function HomeRail({ deployments, services, unpaid }: { deployments?: ApiDeployment[]; services?: ApiService[]; unpaid: number }) {
  const { pick } = usePreferences();
  const [searchParams] = useSearchParams();
  const feedback = useApi(() => (internalMode ? Promise.resolve(null) : api.feedbackStatus()), []);
  const referrals = useApi(() => (internalMode ? Promise.resolve(null) : api.referrals()), []);
  const review = feedback.data;
  const askReview = review && !review.review && !review.dismissed && (review.eligible || searchParams.get("feedback") === "1");
  if (!deployments) return null;
  return (
    <aside className="hm-rail">
      <AttentionCard deployments={deployments} unpaid={unpaid} />
      {!internalMode && deployments.length > 0 && <ChecklistCard deployments={deployments} />}
      {!internalMode && services && <ErrorTrackingCard services={services} />}
      {referrals.data?.inviteUrl && <InviteCard inviteUrl={referrals.data.inviteUrl} totalInvited={referrals.data.totalInvited} discountPercent={referrals.data.discountPercent} />}
      {askReview && <ReviewCard deploymentId={review.firstDeploymentId} onChanged={() => void feedback.reload()} />}
      <details className="hm-more">
        <summary>{pick(hc.resourceUsage)}</summary>
        <ResourceSummary collapsibleHistory />
      </details>
    </aside>
  );
}
