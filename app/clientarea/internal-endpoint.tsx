import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { InternalEndpoint as Endpoint } from "../api/client";
import { usePreferences } from "../i18n/context";

export function InternalEndpoint({ endpoint, protocol = "TCP", connectionVariable = "DATABASE_URL" }: { endpoint?: Endpoint | null; protocol?: "HTTP" | "TCP"; connectionVariable?: string }) {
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
    {protocol === "TCP" && <p className="mt-2 text-xs leading-relaxed text-panel-muted">{pick({tr:"Bu yalnız TCP sunucu adresidir; HTTP adresi veya tam veritabanı bağlantısı değildir. DATABASE_URL için yukarıdaki Bağlantıyı kopyala düğmesini kullanın.",en:"This is only the TCP server address. For DATABASE_URL, use Copy connection above to include the database protocol and credentials.",de:"Dies ist nur die TCP-Serveradresse. Nutzen Sie für DATABASE_URL oben Verbindung kopieren für Protokoll und Zugangsdaten.",fr:"Ceci est uniquement l’adresse TCP. Pour DATABASE_URL, utilisez Copier la connexion ci-dessus pour inclure protocole et identifiants.",zh:"这只是 TCP 服务器地址。设置 DATABASE_URL 时，请使用上方的复制连接按钮，以包含数据库协议和凭据。"}).replaceAll("DATABASE_URL", connectionVariable)}</p>}
    <p className="mt-2 text-xs leading-relaxed text-panel-muted">{t("network.scope")}</p>
    {error && <p role="alert" className="mt-2 text-xs text-danger">{t("network.copyError")}</p>}
  </div>;
}
