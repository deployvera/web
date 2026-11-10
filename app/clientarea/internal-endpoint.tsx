import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { InternalEndpoint as Endpoint } from "../api/client";
import { usePreferences } from "../i18n/context";

  const { t, pick } = usePreferences();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  if (!endpoint) return null;
  const address = protocol === "HTTP" ? `http://${endpoint.address}` : endpoint.address;
  return <div className="mt-5 min-w-0 rounded-xl border border-panel-border bg-panel-bg p-4">
    <p className="text-xs font-medium text-panel-muted">{t("network.internal")}</p>
    <div className="mt-2 flex min-w-0 flex-wrap items-center gap-3">
      <code className="min-w-0 flex-1 break-all text-sm text-fg select-all">{address}</code>
      <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-panel-border px-3 text-xs text-fg" onClick={async () => {
        setError(false);
        try { await navigator.clipboard.writeText(address); setCopied(true); }
        catch { setError(true); }
      }}>{copied ? <Check size={14} /> : <Copy size={14} />}{t(copied ? "network.copied" : "network.copy")}</button>
    </div>
    <p className="mt-2 text-xs leading-relaxed text-panel-muted">{t("network.scope")}</p>
    {error && <p role="alert" className="mt-2 text-xs text-danger">{t("network.copyError")}</p>}
  </div>;
}
