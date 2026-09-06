import { useCallback, useEffect, useRef, useState } from "react";
import { HostingApiError } from "./client";
import { apiMessage, type ApiMessage } from "./errors";

/**
 * Panel sayfalarının veri çekme kancası.
 *
 * Her sayfanın kendi yükleniyor/hata durumunu elle yazması hem tekrar hem
 * de tutarsızlık üretiyordu. Burada tek yerde: yükleniyor, veri, çeviri
 * anahtarına dönüştürülmüş hata ve elle tazeleme.
 *
 * Bileşen sökülmüşse durum yazılmıyor — arka planda dönen bir istek geri
 * geldiğinde React uyarısı çıkmasın diye.
 */

type State<T> = {
  data: T | undefined;
  loading: boolean;
  error: ApiMessage | null;
};

export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList = [],
    error: null,

  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetcher, deps);

    try {
      const data = await run();
    } catch (caught) {
      // Oturum koptuysa yönlendirmeyi RequireSession yapıyor; burada
      // ekrana hata basmak gereksiz gürültü olurdu.
      const sessionLost =
        caught instanceof HostingApiError && (caught.httpStatus === 401 || caught.code === "NO_SESSION");
      }
    }

  useEffect(() => {
  }, [load]);

  const setData = useCallback((value: T) => {
  }, []);

}

/**
 */
  const saved = useRef(task);
  useEffect(() => {
    saved.current = task;
  }, [task]);

  useEffect(() => {
    if (!enabled) return;
  }, [intervalMs, enabled]);
}
