/**
 * Static-mode publish directory check, mirroring the API's
 * `normalizePublishDirectory` (host-api `src/lib/deployments.js`). The API
 * stays authoritative; this only lets the form explain the problem before
 * the user submits.
 *
 * - `allowRoot`: public repositories may publish `/` (the content is already public and the repo is usually not the user's to restructure); the API enforces the same.
 * - `root`: the repository root (`/`, `.`, `/.`). Serving it would publish
 *   every file in the repository (README, configuration, leaked secrets), so
 *   plain-HTML sites must move their files into a folder such as `/public`.
 * - `invalid`: any other path the API rejects.
 */
export type PublishDirectoryProblem = "root" | "invalid" | null;

export function publishDirectoryProblem(input: string, { allowRoot = false }: { allowRoot?: boolean } = {}): PublishDirectoryProblem {
  const value = input.trim();
  // An empty field falls back to /dist on submit.
  if (!value) return null;
  const normalized = `/${value.replace(/^\/+/, "").replace(/\/+$/, "")}`;
  const segments = normalized.split("/").slice(1);
  if (segments.every((segment) => segment === "" || segment === ".")) return allowRoot ? null : "root";
  if (
    normalized.length > 200 ||
    normalized.includes("..") ||
    !/^\/(?:[a-z0-9._-]+\/)*[a-z0-9._-]+$/i.test(normalized) ||
    segments.some((segment) => /^\.+$/.test(segment))
  ) {
    return "invalid";
  }
  return null;
}
