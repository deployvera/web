import { useEffect, useState } from "react";
import { api } from "../../api/client";

/**
 * Balon yalnızca `GET /assistant/status` -> `enabled: true` döndüğünde görünür. Durum bir oturum
 * için bir kez sorulur; her başarısızlık (özellik yok, ağ, yetki) "kapalı" sayılır, çünkü kullanıcıya
 * gösterilecek bir şey yoktur: balon hiç çizilmez ve DOM'a girmez.
 * `eligible` false ise (oturum yok ya da yönetici hesabı, Veyra'ya 403 alır) istek hiç atılmaz.
 */
export function useVeyraEnabled(eligible: boolean, userId: string | undefined): boolean {
  const [enabledFor, setEnabledFor] = useState<string | null>(null);

  useEffect(() => {
    if (!eligible || !userId) {
      setEnabledFor(null);
      return;
    }
    let cancelled = false;
    api
      .assistantStatus()
      .then((status) => {
        if (!cancelled) setEnabledFor(status.enabled === true ? userId : null);
      })
      .catch(() => {
        if (!cancelled) setEnabledFor(null);
      });
    return () => {
      cancelled = true;
    };
  }, [eligible, userId]);

  return eligible && userId !== undefined && enabledFor === userId;
}
