import { useMemo, useState } from "react";
import { api } from "../../../api/client";
import { useApi } from "../../../api/use-api";
import { accountSubdomainPayload, isValidLabel, pickAccountDomain, slugifyLabel } from "../../domains/account-domains";

export type AccountSubdomainChoice = ReturnType<typeof useAccountSubdomain>;

/**
 * Yeni projede "hesap alan adında yayınla" seçimi. Doğrulanmış tüm alan adları sunulur; varsayılan
 * (autoAssign) önseçilidir. Liste yüklenemezse satır hiç görünmez ve istek gövdesine alan eklenmez
 * (eski API ile uyumlu). Varsayılan yoksa kutu işaretsiz başlar (isteğe bağlı).
 */
export function useAccountSubdomain(projectName: string, hidden: boolean) {
  const state = useApi(() => api.accountDomains(), []);
  const [edited, setEdited] = useState<string | null>(null);
  const [optOutState, setOptOut] = useState<boolean | null>(null);
  const [selectedId, setDomainId] = useState<string | null>(null);
  const domains = useMemo(
    () => (hidden ? [] : (state.data?.domains ?? []).filter((item) => item.status === "VERIFIED")),
    [state.data, hidden],
  );
  const hasDefault = domains.some((item) => item.autoAssign);
  const domain = pickAccountDomain(domains, selectedId);
  const optOut = optOutState ?? !hasDefault;
  const label = edited ?? slugifyLabel(projectName);
  // Varsayılan yokken kullanıcı kutuya dokunmadıysa hiçbir şey gönderilmez; seçilen alan adı yalnız
  // varsayılandan farklıysa (ya da varsayılan yoksa) açıkça gönderilir.
  const untouchedOptIn = optOutState === null && !hasDefault;
  const payload = !domain || untouchedOptIn
    ? {}
    : accountSubdomainPayload({ optOut, editedLabel: edited, domain: domain.autoAssign ? null : domain.domain });
  return {
    domain,
    domains,
    hasDefault,
    label,
    optOut,
    setOptOut,
    setLabel: setEdited,
    setDomainId,
    payload,
    invalid: Boolean(domain) && !optOut && edited !== null && edited.length > 0 && !isValidLabel(edited),
  };
}
