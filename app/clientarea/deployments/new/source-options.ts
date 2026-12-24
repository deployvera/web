import type { SourceKind } from "./form-values";

type Localized = { tr: string; en: string; de: string; fr: string; zh: string };
type ProviderState = { configured?: boolean; connected?: boolean } | null | undefined;

export type SourceOptionInput = {
  /** Build-time Internal Workspace switch. Production keeps its four fixed tabs. */
  internal: boolean;
  github: ProviderState;
  gitlab: ProviderState;
  /** API-authoritative Gitea permission (connectorAllowed). */
  giteaAvailable: boolean;
  /** `GET /deployments/capabilities` -> `zipUpload.enabled`; false/absent hides the ZIP option. */
  zipAvailable?: boolean;
};

/**
 * Source tabs the repository step offers. In the internal install a provider that the server has not
 * configured (no GitHub App / GitLab application on an offline network) is not offered at all, while an
 * existing connection keeps working. Gitea and the public URL option are always reachable there.
 */
export function sourceOptions({ internal, github, gitlab, giteaAvailable, zipAvailable = false }: SourceOptionInput): Array<{ source: SourceKind; icon: boolean }> {
  const usable = (state: ProviderState) => state?.configured === true || state?.connected === true;
  const providers = [
    ...(!internal || usable(github) ? [{ source: "github" as const, icon: true }] : []),
    ...(!internal || usable(gitlab) ? [{ source: "gitlab" as const, icon: true }] : []),
    ...(giteaAvailable ? [{ source: "gitea" as const, icon: true }] : []),
  ];
  const publicUrl = { source: "public" as const, icon: false };
  // Dahili kurulumda kurum içi URL ilk seçenektir; DeployVera'da özel depolar önce, herkese açık URL en sonda.
  const zip = zipAvailable ? [{ source: "zip" as const, icon: false }] : [];
  return internal ? [publicUrl, ...providers, ...zip] : [...providers, ...zip, publicUrl];
}

/** Copy for the public-URL option in the internal install (any http(s) Git server, no sign-in). */
export const INTERNAL_PUBLIC_LABEL: Localized = {
  tr: "Herkese açık depo (URL)",
  en: "Public repository (URL)",
  de: "Öffentliches Repository (URL)",
  fr: "Dépôt public (URL)",
  zh: "公开仓库（URL）",
};

export const INTERNAL_PUBLIC_HINT: Localized = {
  tr: "Kimlik doğrulaması gerektirmeyen herhangi bir http(s) Git deposu adresi (ör. kurum içi Gitea). Adres kaydetmeden önce denetlenir; dal boş bırakılırsa deponun varsayılan dalı kullanılır.",
  en: "Any http(s) Git repository address that needs no sign-in (for example the internal Gitea). The address is checked before saving; if the branch is left empty the repository default branch is used.",
  de: "Eine beliebige http(s)-Git-Repository-Adresse ohne Anmeldung (z. B. das interne Gitea). Die Adresse wird vor dem Speichern geprüft; bleibt der Branch leer, wird der Standard-Branch verwendet.",
  fr: "Toute adresse de dépôt Git http(s) sans authentification (par exemple le Gitea interne). L'adresse est vérifiée avant l'enregistrement ; sans branche, la branche par défaut du dépôt est utilisée.",
  zh: "任何无需登录的 http(s) Git 仓库地址（例如内部 Gitea）。保存前会检查该地址；分支留空时使用仓库默认分支。",
};

export const INTERNAL_PUBLIC_PLACEHOLDER = "http://192.168.1.7:81/ekip/proje.git";
