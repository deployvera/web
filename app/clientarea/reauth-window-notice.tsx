import { useEffect, useState, useSyncExternalStore } from "react";
import { ShieldCheck } from "lucide-react";
import { reauthWindowSecondsLeft, subscribeReauthWindow } from "../api/reauth-window";
import { usePreferences } from "../i18n/context";

/** Doğrulama penceresi açıkken kalan süreyi gösterir; kapalıyken hiçbir şey çizmez. */
export function ReauthWindowNotice({ className = "" }: { className?: string }) {
  const { pick } = usePreferences();
  const [, tick] = useState(0);
  const left = useSyncExternalStore(subscribeReauthWindow, () => reauthWindowSecondsLeft(), () => 0);
  useEffect(() => {
    if (left <= 0) return;
    const id = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [left > 0]);
  const seconds = reauthWindowSecondsLeft();
  if (seconds <= 0) return null;
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <p role="status" className={`inline-flex items-center gap-1.5 text-xs text-accent ${className}`}>
      <ShieldCheck size={13} aria-hidden />
      {pick({
        tr: `Doğrulandı: ${clock} boyunca günlük ve ortam değişkenleri için tekrar şifre sorulmaz.`,
        en: `Verified: no password prompt for logs and environment variables for ${clock}.`,
        de: `Bestätigt: ${clock} lang keine Passwortabfrage für Protokolle und Umgebungsvariablen.`,
        fr: `Vérifié : pas de mot de passe pour les journaux et variables d’environnement pendant ${clock}.`,
        zh: `已验证：${clock} 内查看日志和环境变量无需再次输入密码。`,
      })}
    </p>
  );
}
