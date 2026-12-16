import { useCallback, useEffect, useRef, useState } from "react";
import { api, type RepositoryStartupInspection } from "../../../api/client";
import { isRepositoryUrl, type SourceKind } from "./form-values";

const BRANCH_LOOKUP_DELAY_MS = 400;
const INSPECTION_TIMEOUT_MS = 20_000;
const DEFAULT_BRANCH = "main";

/** What the wizard treats as "inspection did not work"; never blocks the user. */
export const UNAVAILABLE_INSPECTION: RepositoryStartupInspection = {
  manifestFound: false, packageName: null, startScript: null, suggestedStartCommand: null, warning: "unavailable", detection: null,
};

const timeout = (ms: number) => new Promise<never>((_, reject) => setTimeout(() => reject(new Error("inspection timeout")), ms));

/** The API client throws on failure; an absent or malformed body (older API, mock) is also treated as unavailable. */
export async function inspectRepository(input: { repoUrl: string; source: SourceKind; branch: string }): Promise<RepositoryStartupInspection> {
  try {
    const response = await Promise.race([
      api.inspectDeploymentRepository({ repoUrl: input.repoUrl.trim(), source: input.source, branch: input.branch.trim() || DEFAULT_BRANCH }),
      timeout(INSPECTION_TIMEOUT_MS),
    ]);
    const inspection = response?.inspection;
    return inspection && typeof inspection === "object" ? inspection : UNAVAILABLE_INSPECTION;
  } catch {
    return UNAVAILABLE_INSPECTION;
  }
}

/**
 * Branch list for the chosen repository. The first branch (preferring `main`)
 * is picked automatically unless the user already typed or chose one.
 */
export function useRepositoryBranches({
  repoUrl,
  source,
  hasBranch,
  onDefaultBranch,
}: {
  repoUrl: string;
  source: SourceKind;
  hasBranch: () => boolean;
  onDefaultBranch: (branch: string) => void;
}) {
  const [branches, setBranches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [manual, setManual] = useState(false);
  const manualRef = useRef(false);
  const setManualBranch = useCallback((value: boolean) => {
    manualRef.current = value;
    setManual(value);
  }, []);
  // The callbacks only read current form state; keep the latest without re-running the lookup.
  const latest = useRef({ hasBranch, onDefaultBranch });
  latest.current = { hasBranch, onDefaultBranch };

  useEffect(() => {
    let active = true;
    const trimmed = repoUrl.trim();
    // ZIP deposunun tek dalı vardır; dal araması yapılmaz.
    if (source === "zip" || !isRepositoryUrl(trimmed)) {
      setBranches([]);
      setLoading(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setLoading(true);
      void api.newDeploymentRepositoryBranches({ repoUrl: trimmed, source })
        .then(({ branches: found }) => {
          if (!active) return;
          const next = [...new Set(found.filter(Boolean))];
          setBranches(next);
          if (!manualRef.current && !latest.current.hasBranch() && next.length) {
            latest.current.onDefaultBranch(next.includes(DEFAULT_BRANCH) ? DEFAULT_BRANCH : next[0]);
          }
        })
        .catch(() => { if (active) setBranches([]); })
        .finally(() => { if (active) setLoading(false); });
    }, BRANCH_LOOKUP_DELAY_MS);
    return () => { active = false; window.clearTimeout(timer); };
  }, [repoUrl, source]);

  return { branches, loading, manual, setManualBranch };
}
