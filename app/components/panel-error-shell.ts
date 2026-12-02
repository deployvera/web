import { createElement, type ReactNode } from "react";

/**
 * Internal Workspace'de hata ve 404 ekranı: yalnızca panel görünümü.
 * Herkese açık gezinme/alt bilgi (Hakkımızda, Blog, sözleşmeler ...) burada hiçbir koşulda çizilmez.
 * JSX kullanılmaz ki birim testte doğrudan render edilebilsin.
 */

export type ErrorShellLang = "tr" | "en" | "de" | "fr" | "zh";

const COPY: Record<ErrorShellLang, { error: string; detail: string; notFound: string; panel: string; login: string }> = {
  tr: { error: "Bir sorun oluştu", detail: "Beklenmeyen bir hata meydana geldi.", notFound: "Aradığınız sayfa bulunamadı.", panel: "Panele dön", login: "Girişe dön" },
  en: { error: "Something went wrong", detail: "An unexpected error occurred.", notFound: "The page you requested could not be found.", panel: "Back to the panel", login: "Back to sign in" },
  de: { error: "Etwas ist schiefgelaufen", detail: "Ein unerwarteter Fehler ist aufgetreten.", notFound: "Die angeforderte Seite wurde nicht gefunden.", panel: "Zurück zum Panel", login: "Zurück zur Anmeldung" },
  fr: { error: "Une erreur s’est produite", detail: "Une erreur inattendue s’est produite.", notFound: "La page demandée est introuvable.", panel: "Retour au panneau", login: "Retour à la connexion" },
  zh: { error: "出现问题", detail: "发生了意外错误。", notFound: "找不到您请求的页面。", panel: "返回面板", login: "返回登录" },
};

export type PanelErrorShellProps = {
  brand: string;
  lang: ErrorShellLang;
  notFound: boolean;
  signedIn: boolean;
  /** Yalnızca geliştirme ortamında verilir. */
  detail?: string;
  stack?: string;
};

export function panelErrorTarget(signedIn: boolean): string {
  return signedIn ? "/clientarea" : "/login";
}

export function PanelErrorShell({ brand, lang, notFound, signedIn, detail, stack }: PanelErrorShellProps): ReactNode {
  const copy = COPY[lang] ?? COPY.tr;
  return createElement(
    "main",
    { className: "flex min-h-screen flex-col items-center justify-center bg-bg px-6 py-16 text-center" },
    createElement("p", { className: "nv-mono font-medium text-accent" }, brand),
    createElement("h1", { className: "mt-4 text-5xl tracking-[-0.04em] text-fg" }, notFound ? "404" : copy.error),
    createElement("p", { className: "mt-4 text-fg-muted" }, notFound ? copy.notFound : (detail ?? copy.detail)),
    createElement("a", { href: panelErrorTarget(signedIn), className: "nv-btn nv-btn-primary mt-8" }, signedIn ? copy.panel : copy.login),
    stack ? createElement("pre", { className: "mt-8 w-full max-w-xl overflow-x-auto rounded-xl border border-line bg-surface p-4 text-left text-xs" }, createElement("code", null, stack)) : null,
  );
}
