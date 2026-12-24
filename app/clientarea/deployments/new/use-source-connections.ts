import { useState } from "react";
import { api } from "../../../api/client";
import { useApi } from "../../../api/use-api";
import { apiMessage, type ApiMessage } from "../../../api/errors";
import { confirmAction } from "../../../components/confirmation-dialog";
import { usePreferences } from "../../../i18n/context";
import { trackJourney } from "../../../marketing/analytics";

export type DisconnectProvider = "github" | "gitlab" | "gitea";

/**
 * Provider connection state and the connect / disconnect actions of the three
 * Git providers (OAuth redirects, Gitea token, reauthenticated disconnect).
 * Behaviour is unchanged from the single-page form.
 */
export function useSourceConnections({
  setFormError,
  clearRepository,
}: {
  setFormError: (error: ApiMessage | null) => void;
  clearRepository: () => void;
}) {
  const { t } = usePreferences();
  const githubState = useApi(() => api.githubStatus().then((r) => r.github), []);
  const gitlabState = useApi(() => api.gitlabStatus().then((r) => r.gitlab), []);
  const giteaState = useApi(() => api.giteaStatus().then((r) => r.gitea), []);
  const [giteaToken, setGiteaToken] = useState("");
  const [githubPending, setGithubPending] = useState(false);
  const [gitlabPending, setGitlabPending] = useState(false);
  const [disconnectReauth, setDisconnectReauth] = useState<DisconnectProvider | null>(null);

  // The API derives this permission from the user's Gitea connector record.
  // It applies in both Internal and public production modes; keep the server
  // response authoritative instead of adding a build-mode-only UI gate.
  const giteaConnectorAvailable = giteaState.data?.connectorAllowed === true;

  const redirectToProvider = async (start: () => Promise<{ url: string }>) => {
    setFormError(null);
    trackJourney("source_connection", "attempted");
    try {
      const { url } = await start();
      window.location.assign(url);
    } catch (caught) {
      trackJourney("source_connection", "failed");
      setFormError(apiMessage(caught));
    }
  };

  const connectGitHub = () => redirectToProvider(() => api.githubConnect());
  const connectGitLab = () => redirectToProvider(() => api.gitlabConnect());
  const connectGitea = async () => {
    const legacy = !giteaState.data?.supportsGranularScopes;
    if (legacy && !(giteaState.data?.legacyOAuthAvailable && (await confirmAction(t("dp.giteaLegacyOAuthConfirm"))))) return;
    await redirectToProvider(() => api.giteaConnect(legacy));
  };

  const connectGiteaWithToken = async () => {
    setFormError(null);
    trackJourney("source_connection", "attempted");
    try {
      await api.giteaConnectWithToken(giteaToken);
      setGiteaToken("");
      await giteaState.reload();
      trackJourney("source_connection", "completed");
    } catch (caught) {
      trackJourney("source_connection", "failed");
      setFormError(apiMessage(caught));
    }
  };

  const askDisconnect = (provider: DisconnectProvider) => async () => {
    const confirmKey = provider === "github" ? "dp.githubDisconnectConfirm" : provider === "gitlab" ? "dp.gitlabDisconnectConfirm" : "dp.giteaDisconnectConfirm";
    if (!(await confirmAction(t(confirmKey)))) return;
    setDisconnectReauth(provider);
  };

  const disconnectAuthorized = async (provider: DisconnectProvider, token: string) => {
    const setPending = provider === "github" ? setGithubPending : provider === "gitlab" ? setGitlabPending : undefined;
    const state = provider === "github" ? githubState : provider === "gitlab" ? gitlabState : giteaState;
    const disconnect = provider === "github" ? api.githubDisconnect : provider === "gitlab" ? api.gitlabDisconnect : api.giteaDisconnect;
    setPending?.(true);
    setFormError(null);
    try {
      await disconnect(token);
      clearRepository();
      await state.reload();
    } catch (caught) {
      setFormError(apiMessage(caught));
    } finally {
      setPending?.(false);
    }
  };

  return {
    githubState,
    gitlabState,
    giteaState,
    giteaConnectorAvailable,
    giteaToken,
    setGiteaToken,
    githubPending,
    gitlabPending,
    disconnectReauth,
    closeReauth: () => setDisconnectReauth(null),
    connectGitHub,
    connectGitLab,
    connectGitea,
    connectGiteaWithToken,
    disconnectGitHub: askDisconnect("github"),
    disconnectGitLab: askDisconnect("gitlab"),
    disconnectGitea: askDisconnect("gitea"),
    disconnectAuthorized,
  };
}

export type SourceConnections = ReturnType<typeof useSourceConnections>;
