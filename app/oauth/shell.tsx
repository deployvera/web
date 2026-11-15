import { useEffect, useState, type ReactNode } from "react";
import { HostingApiError } from "../api/client";
import { LogoWordmark } from "../components/logo";
import { Card } from "../clientarea/ui";
import "../clientarea/com.css";
import "../clientarea/client-panel.css";

/** Panel iskeleti olmadan, oturum gerektiren tek kartlık sayfa (ajan OAuth ve onay ekranları). */
export function AgentPageShell({ children }: { children: ReactNode }) {
  return (
    <RequireSession>
      <div className="client-glass-shell flex min-h-screen items-center justify-center bg-panel-bg p-4 text-panel-text antialiased">
        <main className="w-full max-w-md">
          <div className="mb-5 flex justify-center"><LogoWordmark /></div>
          <Card className="p-5 sm:p-6">{children}</Card>
        </main>
      </div>
    </RequireSession>
  );
}

export type Loaded<T> = { loading: true } | { loading: false; data: T; error?: undefined } | { loading: false; data?: undefined; error: { code?: string; status?: number } };

/** HTTP durumunu ve hata kodunu koruyan yükleyici (useApi bunları çeviri anahtarına çevirip kaybeder). */
export function useLoad<T>(fetcher: () => Promise<T>, key: string): Loaded<T> & { reload: () => void } {
  const [state, setState] = useState<Loaded<T>>({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setState((current) => (current.loading || tick === 0 ? { loading: true } : current));
    fetcher().then(
      (data) => { if (!cancelled) setState({ loading: false, data }); },
      (caught: unknown) => {
        if (cancelled) return;
        const error = caught instanceof HostingApiError ? { code: caught.code, status: caught.httpStatus } : {};
        setState({ loading: false, error });
      },
    );
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yeniden yükleme yalnız anahtar/tik ile.
  }, [key, tick]);
  return { ...state, reload: () => setTick((value) => value + 1) };
}
