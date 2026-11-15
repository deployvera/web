import { useState } from "react";
import { Laptop, LogOut } from "lucide-react";
import { api, type DeviceSession } from "../../api/client";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { DateText } from "../../components/datetime";
import { Card } from "../ui";

function deviceLabel(value: string | null) {
  if (!value) return "—";
  const browser = /Firefox/i.test(value) ? "Firefox" : /Edg/i.test(value) ? "Edge" : /Chrome/i.test(value) ? "Chrome" : /Safari/i.test(value) ? "Safari" : "Browser";
  const os = /Android/i.test(value) ? "Android" : /iPhone|iPad/i.test(value) ? "iOS" : /Mac OS/i.test(value) ? "macOS" : /Windows/i.test(value) ? "Windows" : /Linux/i.test(value) ? "Linux" : "";
  return `${browser}${os ? ` · ${os}` : ""}`;
}

export default function SessionsCard() {
  const { t } = usePreferences();
  const state = useApi(() => api.sessions().then((result) => result.sessions), []);
  const history = useApi(() => api.loginEvents().then((result) => result.events), []);
  const [closing, setClosing] = useState<string | null>(null);
  const [closeError, setCloseError] = useState(false);

  const close = async (session: DeviceSession) => {
    setClosing(session.id);
    setCloseError(false);
    try {
      await api.revokeSession(session.id);
      state.setData((state.data ?? []).filter((item) => item.id !== session.id));
    } catch {
      setCloseError(true);
    } finally {
      setClosing(null);
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5"><Laptop size={17} className="text-accent" /><h2 className="text-sm font-semibold text-fg">{t("pa.activeSessions")}</h2></div>
      <p className="mt-2 text-xs leading-relaxed text-panel-muted">{t("pa.activeSessionsDesc")}</p>
      {closeError && <p role="alert" className="mt-3 text-xs text-danger">{t("pa.closeSessionFailed")}</p>}
      <div className="mt-4 divide-y divide-panel-border">
        {(state.data ?? []).map((session) => (
          <div key={session.id} className="flex items-start justify-between gap-3 py-4">
            <div className="min-w-0 text-xs">
              <p className="font-medium text-fg">{deviceLabel(session.user_agent)}</p>
              <p className="mt-1 break-all text-panel-muted">{session.ip || "—"} · <DateText value={session.created_at} /></p>
              <p className="mt-1 text-fg-subtle">{session.remembered ? t("pa.rememberedSession") : t("pa.browserSession")}</p>
            </div>
            <button type="button" disabled={closing === session.id} onClick={() => void close(session)} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-panel-border px-3 py-2 text-xs text-fg-muted hover:border-danger/40 hover:text-danger disabled:opacity-50"><LogOut size={13} />{t("pa.closeSession")}</button>
          </div>
        ))}
        {!state.loading && (state.data?.length ?? 0) === 0 && <p className="py-4 text-xs text-panel-muted">{t("pa.noSessions")}</p>}
      </div>
      <h3 className="mt-6 border-t border-panel-border pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-panel-muted">{t("pa.recentLogins")}</h3>
      <div className="mt-2 divide-y divide-panel-border">
        {(history.data ?? []).slice(0, 8).map((event) => (
          <div key={event.id} className="flex items-start justify-between gap-3 py-3 text-xs">
            <div><p className="font-medium text-fg">{deviceLabel(event.user_agent)}</p><p className="mt-1 text-panel-muted">{event.ip || "—"} · <DateText value={event.created_at} withTime /></p></div>
            <span className={event.success ? "text-success" : "text-danger"}>{event.success ? t("pa.loginSuccess") : t("pa.loginFailed")}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
