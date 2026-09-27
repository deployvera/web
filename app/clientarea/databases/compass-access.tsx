import { useEffect, useState } from "react";
import { api, databaseReauthIntent } from "../../api/client";
import { usePreferences } from "../../i18n/context";
import { DatabaseReauthDialog } from "./database-reauth";

export function CompassAccess({ id, disabled }: { id: string; disabled: boolean }) {
  const { pick } = usePreferences();
  const [expanded, setExpanded] = useState(false);
  const [verify, setVerify] = useState(false);
  const [busy, setBusy] = useState(false);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<{ uri: string; ip: string } | null>(null);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!expiresAt) return;
    const timeout = window.setTimeout(() => { setCredentials(null); setExpiresAt(null); }, Math.max(0, Date.parse(expiresAt) - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [expiresAt]);
  const inspect = async () => {
    setExpanded(true); setBusy(true); setError(false);
    try { const result = await api.compassStatus(id); setExpiresAt(result.active ? result.expiresAt : null); }
    catch { setError(true); }
    finally { setBusy(false); }
  };
  const close = async () => {
    setBusy(true); setError(false);
    try { await api.closeCompass(id); setCredentials(null); setExpiresAt(null); }
    catch { setError(true); }
    finally { setBusy(false); }
  };
  return <div className="mt-3 border-t border-panel-border pt-3">
    {expanded && <div className="mt-3 space-y-3 text-xs text-panel-muted">
      {credentials && <>
        <p>IP: {credentials.ip}</p>
      </>}
      <div className="flex flex-wrap gap-2">
      </div>
    </div>}
    {verify && <DatabaseReauthDialog intent={databaseReauthIntent.managedCompass(id)} onClose={() => setVerify(false)} onAuthorized={async token => {
      const result = await api.openCompass(id, token);
      setCredentials({ uri: result.uri, ip: result.ip }); setExpiresAt(result.expiresAt); setCopied(false); setError(false);
    }} />}
  </div>;
}
