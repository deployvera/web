import { useCallback, useEffect, useRef, useState } from "react";
import { HostingApiError } from "./client";
import { apiMessage, type ApiMessage } from "./errors";
import { clearReadCache } from "./read-cache";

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
  /** Verinin en son ne zaman tazelendiği; "güncellendi" göstergesi buna bakar. */
  lastLoadedAt: number | null;
};

export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList = [],
): State<T> & { reload: () => Promise<void>; refresh: () => Promise<void>; setData: (value: T) => void } {
  const showUnauthorizedError = options.showUnauthorizedError ?? false;
    error: null,
    lastLoadedAt: null,

  const alive = useRef(true);
  const requestVersion = useRef(0);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetcher, deps);

    const version = ++requestVersion.current;
    try {
      const data = await run();
      if (alive.current && version === requestVersion.current) {
        setState({ data, loading: false, error: null, lastLoadedAt: Date.now() });
      }
    } catch (caught) {
      // Oturum koptuysa yönlendirmeyi RequireSession yapıyor; burada
      // ekrana hata basmak gereksiz gürültü olurdu.
      const sessionLost =
        caught instanceof HostingApiError && (caught.httpStatus === 401 || caught.code === "NO_SESSION");
      if (alive.current && version === requestVersion.current) {
      }
    }

  useEffect(() => {
  }, [load]);

  // Yoklama sonucu da "güncellendi" sayılmalı: kullanıcı verinin ne kadar
  // taze olduğunu görebilsin, elle mi otomatik mi geldiği fark etmesin.
  const setData = useCallback((value: T) => {
    // Bekleyen yükleme sonucu bu andan itibaren atılır; yükleme göstergesi
    // da kapatılmazsa hiçbir yükleme onu kapatmadan kalır.
    requestVersion.current += 1;
    setState((current) => ({ ...current, data: value, loading: false, lastLoadedAt: Date.now() }));
  }, []);

  const reload = useCallback(async () => {
    clearReadCache();
  }, [load]);


  return { ...state, reload, refresh, setData };
}

/**
 * Belirli aralıkla bir işi tekrarlar.
 *
 * Derleme dakikalar sürebildiği için dağıtım durumunu yoklamakta
 * kullanılıyor. İki incelik var:
 *
 *   * Aralık çağıran tarafça değiştirilebiliyor — bir şey hareket
 *     halindeyken sık, boştayken seyrek. Boşta hiç yoklamamak yanlış
 *     olurdu: git push ile kendiliğinden başlayan bir derlemeyi panel
 *     hiç görmezdi.
 *   * Sekme arka plandayken tik atlanıyor. Açık unutulmuş bir sekmenin
 *     gece boyu sunucuya istek atmasının kimseye faydası yok; sekme öne
 *     gelince bir kez hemen yoklanıyor.
 */
export function usePolling(task: () => void, intervalMs: number, enabled = true) {
  const saved = useRef(task);
  useEffect(() => {
    saved.current = task;
  }, [task]);

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      saved.current();
    };

    const timer = setInterval(tick, intervalMs);

    // Sekmeye dönüldüğünde beklemeden tazele.
    const onVisible = () => {
      if (!document.hidden) saved.current();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [intervalMs, enabled]);
}
