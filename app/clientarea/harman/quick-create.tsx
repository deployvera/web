import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { api, databaseReauthIntent, HostingApiError, type ApiManagedDatabase, type ApiService } from "../../api/client";
import { apiMessage } from "../../api/errors";
import { usePreferences } from "../../i18n/context";
import { trackJourney } from "../../marketing/analytics";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { detectionDefaults, type DetectionDefaults } from "../deployments/new/detection-defaults";
import { buildDeploymentPayload, initialValues, isRepositoryUrl } from "../deployments/new/form-values";
import { inspectRepository } from "../deployments/new/use-repository-lookup";
import { deploymentDetailPath } from "../deployments/new/first-build";
import { isDeployable } from "../deployments/new/use-deployment-form";
import { publishDirectoryProblem } from "../deployments/publish-directory";
import { fill, hc } from "./copy";
import { generateSecret, normaliseRepoUrl, planEnv, projectNameFrom, sourceForUrl, type EnvAction } from "./env-plan";

type DbAction = Extract<EnvAction, { kind: "database" }>;
type Review = {
  url: string;
  source: "github" | "gitlab" | "public";
  branch: string;
  name: string;
  defaults: DetectionDefaults;
  service: ApiService;
  set: Record<string, string>;
  generated: string[];
  fixed: string[];
  asks: string[];
  db: DbAction | null;
};
type Phase =
  | { at: "idle" }
  | { at: "reading"; url: string }
  | { at: "blocked"; url?: string; message: string; links: Array<{ to: string; label: string }> }
  | { at: "review"; review: Review }
  | { at: "done"; review: Review; deploymentId: string; buildStarted?: boolean; empty: string[] };
type DbState = { at: "none" } | { at: "creating" } | { at: "password"; database: ApiManagedDatabase } | { at: "ready"; database: ApiManagedDatabase };

const CONNECTION_RETRIES = 5;
const CONNECTION_RETRY_MS = 2000;
const ENGINE_LABEL = { POSTGRESQL: "PostgreSQL", MONGODB: "MongoDB" } as const;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The connection secret can lag a few seconds behind creation; retry only that case. */
async function connectionUri(databaseId: string, token: string): Promise<string> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return (await api.managedDatabaseConnection(databaseId, token)).uri;
    } catch (caught) {
      const pending = caught instanceof HostingApiError && caught.code === "DATABASE_CONNECTION_PENDING";
      if (!pending || attempt >= CONNECTION_RETRIES) throw caught;
      await wait(CONNECTION_RETRY_MS);
    }
  }
}

/**
 * One-step project creation behind the paste-a-repo prompt: branch, build method, port and the free
 * address come from the existing inspection endpoints; secrets are generated, a needed database is
 * offered, and only values nobody but the user knows are asked (optional).
 */
export function QuickCreate({ services, onCreated }: { services?: ApiService[]; onCreated: () => void }) {
  const { pick, t } = usePreferences();
  const location = useLocation();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [repo, setRepo] = useState("");
  const [phase, setPhase] = useState<Phase>({ at: "idle" });
  const [asked, setAsked] = useState<Record<string, string>>({});
  const [db, setDb] = useState<DbState>({ at: "none" });
  const [reauthFor, setReauthFor] = useState<ApiManagedDatabase | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // "Proje oluştur" in the sidebar or tab bar lands here with this state.
  useEffect(() => {
    if ((location.state as { harmanCreate?: boolean } | null)?.harmanCreate) {
      inputRef.current?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [location.key, location.state]);

  const reset = () => { setPhase({ at: "idle" }); setAsked({}); setDb({ at: "none" }); setError(null); };

  const read = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const url = normaliseRepoUrl(repo);
    if (!isRepositoryUrl(url)) { setPhase({ at: "blocked", message: pick(hc.badUrl), links: [] }); inputRef.current?.focus(); return; }
    const service = services?.find(isDeployable);
    if (!service) { setPhase({ at: "blocked", url, message: pick(hc.needPlan), links: [{ to: "/clientarea/order", label: pick(hc.choosePlan) }] }); return; }
    if (service.deployment_count !== undefined && service.deployment_count >= service.app_quota) {
      setPhase({ at: "blocked", url, message: pick(hc.full), links: [{ to: "/clientarea/order", label: pick(hc.upgrade) }] });
      return;
    }
    setPhase({ at: "reading", url });
    setAsked({});
    setDb({ at: "none" });
    trackJourney("repository_selection", "completed");
    const [github, gitlab] = await Promise.allSettled([api.githubStatus(), api.gitlabStatus()]);
    const source = sourceForUrl(url, {
      github: github.status === "fulfilled" && github.value.github.connected,
      gitlab: gitlab.status === "fulfilled" && gitlab.value.gitlab.connected,
    });
    let branches: string[];
    try {
      branches = (await api.newDeploymentRepositoryBranches({ repoUrl: url, source })).branches.filter(Boolean);
    } catch {
      setPhase({ at: "blocked", url, message: pick(hc.unreachable), links: [{ to: "/clientarea/settings/git-connections", label: t("panel.settings") }, { to: "/clientarea/deployments/new", label: pick(hc.fullWizard) }] });
      return;
    }
    const branch = branches.includes("main") ? "main" : branches[0] ?? "";
    const inspection = await inspectRepository({ repoUrl: url, source, branch });
    const defaults = detectionDefaults(inspection.detection);
    // Cases that need a human choice (compose files, a site without a folder to publish) keep the wizard.
    if (defaults.buildPack === "dockercompose" || (defaults.isStatic && publishDirectoryProblem(defaults.publishDirectory))) {
      setPhase({ at: "blocked", url, message: pick(hc.detected[defaults.headline] ?? hc.detected.unknown), links: [{ to: "/clientarea/deployments/new", label: pick(hc.fullWizard) }] });
      return;
    }
    const plan = planEnv(defaults.envNames);
    const set: Record<string, string> = {};
    for (const action of plan) {
      if (action.kind === "generate") set[action.name] = generateSecret(action.format);
      if (action.kind === "fixed") set[action.name] = action.value;
    }
    setPhase({
      at: "review",
      review: {
        url, source, branch, name: projectNameFrom(url), defaults, service, set,
        generated: plan.filter((action) => action.kind === "generate").map((action) => action.name),
        fixed: plan.filter((action) => action.kind === "fixed").map((action) => action.name),
        asks: plan.filter((action) => action.kind === "ask").map((action) => action.name),
        db: (plan.find((action) => action.kind === "database") as DbAction | undefined) ?? null,
      },
    });
  };

  const skipDb = (review: Review) => {
    if (!review.db) return;
    setPhase({ at: "review", review: { ...review, db: null, asks: [review.db.name, ...review.asks] } });
  };

  const createDb = async (review: Review) => {
    if (!review.db) return;
    setError(null);
    setDb({ at: "creating" });
    try {
      const { quota } = await api.managedDatabases(review.service.id);
      if (quota.used >= quota.limit) { setError(pick(hc.dbFull)); setDb({ at: "none" }); skipDb(review); return; }
      const { database } = await api.createManagedDatabase(review.service.id, { name: `${review.name}-db`.slice(0, 48), engine: review.db.engine });
      setDb({ at: "password", database });
      setReauthFor(database);
    } catch (caught) {
      const message = apiMessage(caught);
      setError(t(message.key, message.vars));
      setDb({ at: "none" });
    }
  };

  const connectDb = async (token: string, review: Review) => {
    if (!reauthFor || !review.db) return;
    const uri = await connectionUri(reauthFor.id, token);
    setPhase({ at: "review", review: { ...review, set: { ...review.set, [review.db.name]: uri } } });
    setDb({ at: "ready", database: reauthFor });
  };

  const publish = async (review: Review) => {
    setBusy(true);
    setError(null);
    const { defaults } = review;
    const values = initialValues({
      serviceId: review.service.id, source: review.source, repoUrl: review.url, branch: review.branch, name: review.name,
      buildPack: defaults.buildPack, isStatic: defaults.isStatic, publishDirectory: defaults.publishDirectory,
      nodeVersion: defaults.nodeVersion, pythonVersion: defaults.pythonVersion, phpVersion: defaults.phpVersion,
      ...(defaults.port ? { port: defaults.port } : {}),
    });
    const askedVars = review.asks.filter((name) => asked[name]?.trim()).map((name) => ({ key: name, value: asked[name].trim() }));
    const envVars = [...Object.entries(review.set).map(([key, value]) => ({ key, value })), ...askedVars];
    trackJourney("deployment_creation", "attempted");
    try {
      const { deployment, buildStarted } = await api.createDeployment(review.service.id, buildDeploymentPayload(values, envVars));
      trackJourney("deployment_creation", "completed");
      setPhase({ at: "done", review, deploymentId: deployment.id, buildStarted, empty: review.asks.filter((name) => !asked[name]?.trim()) });
      setRepo("");
      onCreated();
    } catch (caught) {
      trackJourney("deployment_creation", "failed");
      const message = apiMessage(caught);
      setError(t(message.key, message.vars));
    } finally {
      setBusy(false);
    }
  };

  const review = phase.at === "review" ? phase.review : null;
  const dbBusy = db.at === "creating";

  return (
    <>
      {phase.at !== "idle" && (
        <ul className="hm-out" aria-live="polite">
          {"url" in phase && phase.url && <li className="m">› {phase.url}</li>}
          {phase.at === "reading" && <li><span className="y">…</span>{pick(hc.reading)}</li>}
          {phase.at === "blocked" && (
            <li className="hm-block">
              <span className="r">✗ </span>{phase.message}
              {phase.links.length > 0 && <span className="hm-actions" style={{ marginTop: 8 }}>{phase.links.map((link) => <Link key={link.to} to={link.to} className="hm-btn hm-btn--sm">{link.label}</Link>)}</span>}
            </li>
          )}
          {review && (
            <>
              <li><span className="g">✓</span>{pick(hc.detected[review.defaults.headline] ?? hc.detected.unknown)}{review.branch && ` · ${fill(pick(hc.branchLine), { branch: review.branch })}`}{!review.defaults.isStatic && ` · ${fill(pick(hc.portLine), { port: review.defaults.port ?? "3000" })}`}</li>
              <li><span className="g">✓</span>{pick(hc.domainLine)}</li>
              {review.generated.length > 0 && <li><span className="g">✓</span>{fill(pick(hc.generated), { n: review.generated.length, names: review.generated.join(", ") })}</li>}
              {review.fixed.length > 0 && <li><span className="g">✓</span>{fill(pick(hc.fixedLine), { names: review.fixed.join(", ") })}</li>}
              {review.db && db.at === "ready" && <li><span className="g">✓</span>{fill(pick(hc.dbReady), { db: db.database.name, name: review.db.name })}</li>}
              {review.db && db.at !== "ready" && (
                <li className="hm-block">
                  <span className="y">? </span>{fill(pick(hc.dbNeeded), { name: review.db.name })}
                  {db.at === "password" && <> {pick(hc.dbNoPassword)}</>}
                  <span className="hm-actions" style={{ marginTop: 8 }}>
                    {db.at === "password"
                      ? <button type="button" className="hm-btn hm-btn--pri hm-btn--sm" onClick={() => setReauthFor(db.database)}>{pick(hc.dbConnect)}</button>
                      : <button type="button" className="hm-btn hm-btn--pri hm-btn--sm" disabled={dbBusy} onClick={() => void createDb(review)}>{dbBusy ? pick(hc.dbCreating) : fill(pick(hc.dbCreate), { engine: ENGINE_LABEL[review.db.engine] })}</button>}
                    {db.at === "none" && <button type="button" className="hm-btn hm-btn--sm" onClick={() => skipDb(review)}>{pick(hc.dbSkip)}</button>}
                  </span>
                </li>
              )}
              {review.asks.length > 0 && (
                <li className="hm-block">
                  <span className="y">? </span>{pick(hc.askTitle)}
                  <span className="hm-envs">
                    {review.asks.map((name) => (
                      <label key={name}>
                        <span>{name} <span className="m">· {pick(hc.optional)}</span></span>
                        <input value={asked[name] ?? ""} onChange={(event) => setAsked((previous) => ({ ...previous, [name]: event.target.value }))} autoComplete="off" spellCheck={false} />
                      </label>
                    ))}
                  </span>
                </li>
              )}
              <li className="hm-actions">
                <button type="button" className="hm-btn hm-btn--pri" disabled={busy || dbBusy} onClick={() => void publish(review)}>{busy ? pick(hc.publishing) : `${pick(hc.publish)} → ${review.name}`}</button>
                <button type="button" className="hm-btn" disabled={busy} onClick={reset}>{pick(hc.cancel)}</button>
              </li>
            </>
          )}
          {phase.at === "done" && (
            <li className="hm-block">
              <span className="g">● {pick(hc.doneTitle)}</span>
              <span style={{ display: "block", marginTop: 6 }}>✓ {fill(pick(hc.doneCreated), { name: phase.review.name })}</span>
              {phase.review.generated.length > 0 && <span style={{ display: "block" }}>✓ {fill(pick(hc.generated), { n: phase.review.generated.length, names: phase.review.generated.join(", ") })}</span>}
              {db.at === "ready" && phase.review.db && <span style={{ display: "block" }}>✓ {fill(pick(hc.dbReady), { db: db.database.name, name: phase.review.db.name })}</span>}
              <span style={{ display: "block" }}>✓ {pick(hc.domainLine)}</span>
              {phase.empty.length > 0 && <span style={{ display: "block" }} className="y">• {fill(pick(hc.doneEmpty), { names: phase.empty.join(", ") })}</span>}
              <span className="hm-actions" style={{ marginTop: 10 }}>
                <Link to={deploymentDetailPath(phase.deploymentId, phase.buildStarted)} className="hm-btn hm-btn--pri hm-btn--sm">{pick(hc.watch)}</Link>
                <Link to={`/clientarea/deployments/${phase.deploymentId}#tab=settings`} className="hm-btn hm-btn--sm">{pick(hc.changeSettings)}</Link>
              </span>
            </li>
          )}
          {error && <li className="r" role="alert">✗ {error}</li>}
        </ul>
      )}
      <form className="hm-prompt" onSubmit={(event) => void read(event)} noValidate>
        <label htmlFor={inputId}>$<span className="sr-only"> {pick(hc.repoLabel)}</span></label>
        <input
          ref={inputRef} id={inputId} value={repo} onChange={(event) => setRepo(event.target.value)}
          placeholder={pick(hc.placeholder)} autoComplete="off" spellCheck={false} enterKeyHint="go" inputMode="url"
          disabled={phase.at === "reading" || busy}
        />
        <button className="hm-btn hm-btn--pri hm-btn--sm" type="submit" disabled={phase.at === "reading" || busy}>{pick(hc.create)}</button>
      </form>
      {reauthFor && review && (
        <DatabaseReauthDialog
          intent={databaseReauthIntent.managedConnection(reauthFor.id)}
          purpose="database"
          onAuthorized={(token) => connectDb(token, review)}
          onClose={() => setReauthFor(null)}
        />
      )}
    </>
  );
}
