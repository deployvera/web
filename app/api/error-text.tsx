import type { ApiMessage } from "./errors";
import { usePreferences } from "../i18n/context";
import { AdminUnlockHint } from "../clientarea/admin-unlock-context";

/**
 * API hatasını çeviriyle gösterir. Hata "yönetim kilidi gerekli" ise yanında
 * kilidi açma eylemi çıkar; `onUnlocked` verilirse güvenli bir okuma yeniden
 * denenir, verilmezse kullanıcıya "tekrar deneyin" notu kalır (yazma
 * işlemleri kendiliğinden yeniden gönderilmez).
 */
export function ApiErrorText({ error, onUnlocked }: { error: ApiMessage; onUnlocked?: () => void }) {
  const { t, pick } = usePreferences();
  return <>{t(error.key, error.vars)}{error.code && <span className="mt-1 block select-text text-xs">
    {pick({ tr: "Destek için hata kodu", en: "Error code for support", de: "Fehlercode für den Support", fr: "Code d’erreur pour le support", zh: "支持错误代码" })}: <code>{error.code}</code>
  </span>}<AdminUnlockHint errorKey={error.key} onUnlocked={onUnlocked} /></>;
}
