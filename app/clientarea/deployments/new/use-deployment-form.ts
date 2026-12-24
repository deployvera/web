import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { api, HostingApiError, type ApiService, type RepositoryStartupInspection, type ZipUploadCapabilities } from "../../../api/client";
import { zipSuggestedName } from "../../../api/zip-file";
import type { ComposeIssueDto } from "./compose-issues";
import { useApi } from "../../../api/use-api";
import { apiMessage, githubCallbackMessage, type ApiMessage } from "../../../api/errors";
import { parseDotenv } from "../../../api/dotenv";
import { APP_TEMPLATES } from "../../../data/app-templates";
import { internalMode } from "../../../lib/internal-mode";
import { trackJourney } from "../../../marketing/analytics";
import type { TranslationKey } from "../../../i18n/translations";
import { previewCredentialIssue } from "../preview-credentials";
import { publishDirectoryProblem } from "../publish-directory";
import { detectionDefaults, methodOf, methodSettings, type DetectionDefaults, type ProjectMethod } from "./detection-defaults";
import { emptyEnvNames } from "./env-names";
import { deploymentDetailPath } from "./first-build";
import { preferredSource } from "./source-default";
import { buildDeploymentPayload, initialValues, isSourceReady, suggestedName, type FormValues, type SourceKind } from "./form-values";
import { inspectRepository, useRepositoryBranches } from "./use-repository-lookup";
import { useSourceConnections } from "./use-source-connections";
import { generatePreviewPassword } from "../preview-password";
import { installableTemplate, templateValues } from "./template-values";
import { useAccountSubdomain } from "./use-account-subdomain";
import { useZipUpload } from "./use-zip-upload";

export type WizardStep = 1 | 2 | 3;
export const FIRST_STEP: WizardStep = 1;
export const LAST_STEP: WizardStep = 3;

/** Only active container services can receive a deployment. */
export const isDeployable = (service: ApiService) => service.plan_kind === "CONTAINER" && service.status === "ACTIVE";

/** `?template=n8n`: yalnız izinli şablon kimlikleri, sabit depo adresiyle; keyfi depo parametresi yok. */
function templateOverrides(params: URLSearchParams): Partial<FormValues> {
  const template = installableTemplate(APP_TEMPLATES, params.get("template"));
  return template ? templateValues(template, generatePreviewPassword()) : {};
}

function sourceFromQuery(params: URLSearchParams): SourceKind {
  if (params.get("gitea") === "connected") return "gitea";
  if (params.get("gitlab") === "connected") return "gitlab";
  if (params.get("github") === "connected") return "github";
  // Agencies keep client code in private repositories: open on the provider connection; the effect below
  // falls back to the public URL path when no provider is available.
  return "github";
}

function errorFromQuery(params: URLSearchParams): ApiMessage | null {
  if (params.get("gitea") === "error") return { key: "err.giteaUnavailable" };
  if (params.get("gitlab") === "error") return { key: "err.gitlabUnavailable" };
  if (params.get("github") === "error") return githubCallbackMessage(params.get("code"));
  return null;
}

const inspectionKey = (values: FormValues) => `${values.source}|${values.repoUrl.trim()}|${values.branch.trim() || "main"}`;

/** Everything the three steps share: values, step, detection, validation and submit. */
export function useDeploymentForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const services = useApi(() => api.services().then((r) => r.services), []);

  const [draft, setValues] = useState<FormValues>(() =>
    initialValues({ serviceId: searchParams.get("service") ?? "", source: sourceFromQuery(searchParams), ...templateOverrides(searchParams) }),
  );
  const valuesRef = useRef(draft);
  valuesRef.current = draft;
  const update = useCallback((patch: Partial<FormValues>) => setValues((previous) => ({ ...previous, ...patch })), []);

  const targetService = (services.data ?? []).find((service) => service.id === draft.serviceId) ?? (services.data ?? []).find(isDeployable);
  // The free plan refuses these two: every reader (review, validation, payload) sees them off; the draft keeps the choice for a paid service.
  const freeTarget = !internalMode && targetService?.plan_id === "container-free";
  const values = freeTarget ? { ...draft, autoDeploy: false, previewEnabled: false } : draft;
  const accountSubdomain = useAccountSubdomain(values.name, values.exposure === "PRIVATE" || targetService?.is_trial === true);

  const [step, setStep] = useState<WizardStep>(FIRST_STEP);
  const [formError, setFormError] = useState<ApiMessage | null>(() => errorFromQuery(searchParams));
  const [repoError, setRepoError] = useState<TranslationKey | null>(null);
  const [previewInvalid, setPreviewInvalid] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [inspection, setInspection] = useState<RepositoryStartupInspection | null>(null);
  const [defaults, setDefaults] = useState<DetectionDefaults | null>(null);
  // Compose seçeneği yalnız sunucu bayrağı açıkken görünür; istek başarısızsa kapalı kalır.
  const [composeEnabled, setComposeEnabled] = useState(false);
  // ZIP seçeneği yalnız API `zipUpload.enabled: true` dediğinde görünür (eski API'de alan yok = kapalı).
  const [zipCaps, setZipCaps] = useState<ZipUploadCapabilities | null>(null);
  const [composeIssues, setComposeIssues] = useState<ComposeIssueDto[]>([]);
  const inspectedFor = useRef<string | null>(null);
  const nameTouched = useRef(false);
  const mounted = useRef(true);
  const giteaAutoDeployDefaulted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let active = true;
    api.deploymentCapabilities().then((caps) => {
      if (!active) return;
      setComposeEnabled(caps?.compose?.enabled === true);
      setZipCaps(caps?.zipUpload?.enabled === true ? caps.zipUpload : null);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const clearRepository = useCallback(() => update({ repoUrl: "", branch: "" }), [update]);
  const zip = useZipUpload({
    caps: zipCaps,
    onUploaded: (result) => { update({ repoUrl: result.repoUrl, branch: result.branch }); setRepoError(null); setFormError(null); },
    onCleared: clearRepository,
  });
  const connections = useSourceConnections({ setFormError, clearRepository });
  const { giteaState, githubState, gitlabState, giteaConnectorAvailable } = connections;
  const branchLookup = useRepositoryBranches({
    repoUrl: values.repoUrl,
    source: values.source,
    hasBranch: () => Boolean(valuesRef.current.branch),
    onDefaultBranch: (branch) => update({ branch }),
  });

  useEffect(() => {
    if (values.source === "gitea" && giteaState.data?.autoDeployAvailable && !giteaAutoDeployDefaulted.current) {
      update({ autoDeploy: true });
      giteaAutoDeployDefaulted.current = true;
    }
  }, [giteaState.data?.autoDeployAvailable, values.source, update]);

  useEffect(() => {
    if (giteaState.data && !giteaConnectorAvailable && values.source === "gitea") {
      update({ source: "public", repoUrl: "", branch: "", autoDeploy: false });
    }
  }, [giteaConnectorAvailable, giteaState.data, values.source, update]);

  // Once both providers' status is known, open on the best source unless the customer already chose one or
  // came back from a provider connection (the query decides then).
  const sourceChosen = useRef(false);
  const cameFromProvider = searchParams.get("github") === "connected" || searchParams.get("gitlab") === "connected" || searchParams.get("gitea") === "connected";
  useEffect(() => {
    if (sourceChosen.current || cameFromProvider || githubState.loading || gitlabState.loading) return;
    const next = preferredSource(githubState.data, gitlabState.data);
    if (valuesRef.current.source !== next && !valuesRef.current.repoUrl) update({ source: next });
  }, [cameFromProvider, githubState.loading, gitlabState.loading, githubState.data, gitlabState.data, update]);

  useEffect(() => {
    if (searchParams.get("github") === "connected" || searchParams.get("gitlab") === "connected" || searchParams.get("gitea") === "connected") {
      trackJourney("source_connection", "completed");
    }
  }, [searchParams]);

  const setName = useCallback((name: string) => { nameTouched.current = true; update({ name }); }, [update]);

  /** Switching provider tab clears the picked repository so a hidden URL is never submitted. */
  const chooseSource = useCallback((source: SourceKind) => {
    sourceChosen.current = true;
    if (valuesRef.current.source !== source) {
      update({ repoUrl: "", branch: "", ...(source === "gitea" ? { autoDeploy: false } : {}) });
      zip.reset();
    }
    update({ source });
  }, [update, zip.reset]);

  const selectRepository = useCallback((repoUrl: string, branch: string) => {
    update({ repoUrl, branch });
    setRepoError(null);
    trackJourney("repository_selection", "completed");
  }, [update]);

  const setMethod = useCallback((method: ProjectMethod) => {
    update({ ...methodSettings(method), ...(method === "static" ? { phpVersion: "auto" as const } : {}) });
  }, [update]);

  const method = methodOf(values.buildPack, values.isStatic);

  const validateRepository = (): boolean => {
    if (isSourceReady(values.source, values.repoUrl)) { setRepoError(null); return true; }
    if (values.source === "zip") setFormError({ key: "dw.zipNeed" });
    else if (values.source !== "public") setFormError({ key: "err.repoInvalid" });
    else setRepoError("err.repoInvalid");
    return false;
  };

  /** Step 2 checks, same rules and order as the single-page form. Opens Advanced when the problem is inside it. */
  const validateSettings = (): boolean => {
    if (values.previewEnabled && values.exposure === "PUBLIC" && previewCredentialIssue(values.previewUsername, values.previewPassword)) {
      setPreviewInvalid(true);
      setAdvancedOpen(true);
      return false;
    }
    setPreviewInvalid(false);
    if (accountSubdomain.invalid) {
      setFormError({ key: "acd.err.subdomainInvalid", code: "ACCOUNT_SUBDOMAIN_INVALID" });
      return false;
    }
    if (parseDotenv(values.initialEnv).invalid.length) {
      setFormError({ key: "err.envKeyInvalid", code: "ENV_PARSE_INVALID" });
      setAdvancedOpen(true);
      return false;
    }
    const publishProblem = publishDirectoryProblem(values.publishDirectory, { allowRoot: values.source === "public" });
    if (values.isStatic && values.buildPack === "nixpacks" && publishProblem) {
      setFormError({ key: publishProblem === "root" ? "dp.publishDirectoryRoot" : "err.publishDirectoryInvalid", code: "PUBLISH_DIRECTORY_INVALID" });
      setAdvancedOpen(true);
      return false;
    }
    return true;
  };

  const goToStep = useCallback((next: WizardStep) => { setFormError(null); setStep(next); }, []);

  const continueFromRepository = async () => {
    setFormError(null);
    if (!validateRepository()) return;
    const key = inspectionKey(values);
    if (inspectedFor.current !== key) {
      setInspecting(true);
      const found = await inspectRepository(values);
      if (!mounted.current) return;
      const mapped = detectionDefaults(found.detection);
      inspectedFor.current = key;
      setInspection(found);
      setDefaults(mapped);
      update({
        buildPack: mapped.buildPack, isStatic: mapped.isStatic, publishDirectory: mapped.publishDirectory,
        nodeVersion: mapped.nodeVersion, pythonVersion: mapped.pythonVersion, phpVersion: mapped.phpVersion,
        ...(mapped.port ? { port: mapped.port } : {}),
      });
      setInspecting(false);
    }
    if (!nameTouched.current) update({ name: valuesRef.current.source === "zip" ? zipSuggestedName(zip.state.status === "done" ? zip.state.fileName : "") : suggestedName(valuesRef.current.repoUrl) });
    setStep(2);
  };

  const continueFromSettings = () => {
    setFormError(null);
    if (validateSettings()) setStep(3);
  };

  const deploy = async (available: ApiService[]) => {
    setFormError(null);
    setComposeIssues([]);
    if (!validateRepository()) { setStep(1); return; }
    if (!validateSettings()) { setStep(2); return; }
    const target = values.serviceId || available.find(isDeployable)?.id;
    if (!target) return;
    setPending(true);
    trackJourney("deployment_creation", "attempted");
    try {
      const { deployment, buildStarted } = await api.createDeployment(target, { ...buildDeploymentPayload(values, parseDotenv(values.initialEnv).vars), ...accountSubdomain.payload });
      trackJourney("deployment_creation", "completed");
      trackJourney("build_start", "attempted");
      // The API starts the first build itself; the detail page only retries when it could not.
      navigate(deploymentDetailPath(deployment.id, buildStarted));
    } catch (caught) {
      trackJourney("deployment_creation", "failed");
      setFormError(apiMessage(caught));
      if (caught instanceof HostingApiError && caught.issues?.length) { setComposeIssues(caught.issues); setStep(2); }
      setPending(false);
    }
  };

  const envVars = useMemo(() => parseDotenv(values.initialEnv).vars, [values.initialEnv]);
  const envCount = envVars.length;
  const emptyEnv = useMemo(() => emptyEnvNames(envVars), [envVars]);

  return {
    services, values, update, step, goToStep, method, setMethod, setName, chooseSource, selectRepository, clearRepository,
    composeEnabled, zip, zipCaps, composeIssues, formError, setFormError, repoError, setRepoError, previewInvalid, advancedOpen, setAdvancedOpen,
    accountSubdomain, freeTarget, pending, inspecting, inspection, defaults, envCount, emptyEnv, connections, branchLookup,
    continueFromRepository, continueFromSettings, deploy,
  };
}

export type DeploymentForm = ReturnType<typeof useDeploymentForm>;
