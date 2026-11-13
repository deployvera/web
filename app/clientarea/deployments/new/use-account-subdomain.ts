import { useMemo, useState } from "react";
import { api } from "../../../api/client";
import { useApi } from "../../../api/use-api";

export type AccountSubdomainChoice = ReturnType<typeof useAccountSubdomain>;

/**
 */
export function useAccountSubdomain(projectName: string, hidden: boolean) {
  const state = useApi(() => api.accountDomains(), []);
  const [edited, setEdited] = useState<string | null>(null);
    [state.data, hidden],
  );
  const label = edited ?? slugifyLabel(projectName);
  return {
    domain,
    label,
    optOut,
    setOptOut,
    setLabel: setEdited,
    payload,
    invalid: Boolean(domain) && !optOut && edited !== null && edited.length > 0 && !isValidLabel(edited),
  };
}
