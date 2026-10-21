import type { ApiMessage } from "./errors";
import { usePreferences } from "../i18n/context";

  const { t, pick } = usePreferences();
  return <>{t(error.key, error.vars)}{error.code && <span className="mt-1 block select-text text-xs">
    {pick({ tr: "Destek için hata kodu", en: "Error code for support", de: "Fehlercode für den Support", fr: "Code d’erreur pour le support", zh: "支持错误代码" })}: <code>{error.code}</code>
}
