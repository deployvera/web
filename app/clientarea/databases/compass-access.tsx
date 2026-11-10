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
    <button type="button" onClick={() => expanded ? setExpanded(false) : void inspect()} aria-expanded={expanded} className="text-sm font-medium text-accent">{pick({ tr: "Compass ile bağlan", en: "Connect with Compass",
 de: "Mit Compass verbinden",
 fr: "Se connecter avec Compass", zh: "使用 Compass 连接" })}</button>
    {expanded && <div className="mt-3 space-y-3 text-xs text-panel-muted">
      <p>{pick({ tr: "Bilgisayarınızdaki MongoDB Compass için 30 dakikalık, TLS korumalı erişim açın. Yalnız mevcut IP adresiniz ve bu veritabanı için geçerlidir. Yeni erişim oluşturmak önceki bağlantıyı kapatır.", en: "Open 30-minute TLS access for MongoDB Compass on your computer. Restricted to your current IP and this database. Creating new access closes the previous connection.",
 de: "Aktivieren Sie einen 30-minütigen TLS-Zugang für MongoDB Compass auf Ihrem Computer. Er gilt nur für Ihre aktuelle IP-Adresse und diese Datenbank. Ein neuer Zugang beendet die vorherige Verbindung.",
 fr: "Activez un accès TLS de 30 minutes pour MongoDB Compass sur votre ordinateur. Il est limité à votre adresse IP actuelle et à cette base de données. Un nouvel accès ferme la connexion précédente.", zh: "为电脑上的 MongoDB Compass 开启 30 分钟 TLS 访问，仅限当前 IP 和此数据库。新访问将关闭之前的连接。" })}</p>
      {expiresAt && <p className="text-fg">{pick({ tr: "Erişim bitişi", en: "Access expires",
 de: "Der Zugang erlischt",
 fr: "L'accès expire", zh: "访问到期" })}: {new Date(expiresAt).toLocaleTimeString()}</p>}
      {credentials && <>
        <p>{pick({ tr: "Compass → Add new connection alanına yapıştırın. Bu adres geçici şifre içerir; paylaşmayın.", en: "Paste into Compass → Add new connection. This address contains a temporary password; do not share it.",
 de: "Fügen Sie die Adresse in Compass unter „Add new connection“ ein. Sie enthält ein temporäres Passwort und darf nicht weitergegeben werden.",
 fr: "Collez l’adresse dans Compass → Add new connection. Elle contient un mot de passe temporaire : ne la partagez pas.", zh: "粘贴到 Compass → Add new connection。此地址包含临时密码，请勿分享。" })}</p>
        <p>IP: {credentials.ip}</p>
        <button type="button" className="rounded-full border border-panel-border px-4 py-2 text-fg" onClick={async () => { try { await navigator.clipboard.writeText(credentials.uri); setCopied(true); } catch { setError(true); } }}>{copied ? pick({ tr: "Kopyalandı", en: "Copied",
 de: "Kopiert",
 fr: "Copié", zh: "已复制" }) : pick({ tr: "Compass adresini kopyala", en: "Copy Compass URI",
 de: "Compass-Verbindungsadresse kopieren",
 fr: "Copier l’URI Compass", zh: "复制 Compass URI" })}</button>
      </>}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={disabled || busy} onClick={() => setVerify(true)} className="nv-btn nv-btn-ghost panel-btn-sm disabled:opacity-40">{pick({ tr: "30 dakikalık erişim oluştur", en: "Create 30-minute access",
 de: "30-Minuten-Zugriff erstellen",
 fr: "Créer un accès 30 minutes", zh: "创建 30 分钟访问" })}</button>
        <button type="button" disabled={busy} onClick={() => void close()} className="rounded-full border border-panel-border px-4 py-2 text-fg disabled:opacity-40">{pick({ tr: "Erişimi kapat", en: "Revoke access",
 de: "Zugriff widerrufen",
 fr: "Révoquer l’accès", zh: "撤销访问" })}</button>
      </div>
      {error && <p role="alert" className="text-danger">{pick({ tr: "Geçici bağlantı işlemi tamamlanamadı. Tekrar deneyin veya Mongo Express’i kullanın.", en: "Could not complete the temporary connection operation. Try again or use Mongo Express.",
 de: "Die temporäre Verbindung kann nicht beendet werden. Versuchen Sie es erneut oder verwenden Sie Mongo Express.",
 fr: "Impossible de terminer l'opération de connexion temporaire. Essayez à nouveau ou utilisez Mongo Express.", zh: "无法完成临时连接操作。请重试或使用 Mongo Express。" })}</p>}
    </div>}
    {verify && <DatabaseReauthDialog intent={databaseReauthIntent.managedCompass(id)} onClose={() => setVerify(false)} onAuthorized={async token => {
      const result = await api.openCompass(id, token);
      setCredentials({ uri: result.uri, ip: result.ip }); setExpiresAt(result.expiresAt); setCopied(false); setError(false);
    }} />}
  </div>;
}
