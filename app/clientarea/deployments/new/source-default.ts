export type ProviderStatus = { configured?: boolean; connected?: boolean } | null | undefined;
type PreferredSource = "github" | "gitlab" | "public";

/**
 * Which repository source the wizard opens on once the Git providers' status is known.
 * Agencies keep client code in private repositories, so a connected provider wins, then a provider that
 * can be connected in one click; the paste-a-URL path for public repositories is only the default when no
 * provider is available at all. It never replaces a source the customer already picked.
 */
export function preferredSource(github: ProviderStatus, gitlab: ProviderStatus): PreferredSource {
  if (github?.connected) return "github";
  if (gitlab?.connected) return "gitlab";
  if (github?.configured) return "github";
  if (gitlab?.configured) return "gitlab";
  return "public";
}
