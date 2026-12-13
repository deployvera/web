import type { ReactNode } from "react";
import { Link, useRouteLoaderData } from "react-router";
import { ArrowLeft, Check } from "lucide-react";
import Logo, { BRAND_NAME, LogoMark } from "../components/logo";
import { internalMode } from "../lib/internal-mode";
import { platformOffer } from "../data/offer-copy";
import "./auth-shell.css";
import { LEGAL_DOCUMENTS } from "../legal/documents";
import { usePreferences } from "../i18n/context";
import { LanguageSelect } from "../components/preference-controls";

type AuthShellProps = {
  title: ReactNode;
  /** Parçalı/italik başlıklarda ekran okuyucunun kelimeleri birleştirmesini önler. */
  titleAriaLabel?: string;
  subtitle: string;
  children: ReactNode;
  /** Form altındaki yönlendirme satırı. */
  footer: ReactNode;
};

export default function AuthShell({
  title,
  titleAriaLabel,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  const { t, pick, lang } = usePreferences();
  // Dahili kurulumda deneme, iade ve fiyat vaadi yoktur; yalnızca ürün güvenceleri gösterilir.
  const proof = internalMode
    ? [t("auth.proof2"), t("auth.proof3")]
    : [platformOffer(lang).trialNote, t("auth.proof2"), t("auth.proof3")];
  const root = useRouteLoaderData<{ publication: { panel: boolean } }>("root");

  return (
    <div className="auth-shell min-h-screen bg-bg lg:grid lg:grid-cols-2">
      {/* Form tarafı */}
      <div className="auth-form-side flex flex-col min-h-screen px-5 sm:px-10 lg:px-14 py-8">
        <div className="flex items-center justify-between gap-3">
          <Logo wordmarkClassName="text-xl" size={32} />
          <div className="flex items-center gap-2">
            <LanguageSelect />
            {!internalMode && <Link viewTransition
              to={root?.publication.panel ? "https://deployvera.com" : "/"}
              className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg transition-colors"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">{t("auth.backHome")}</span>
            </Link>}
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center py-12">
          <div className="w-full max-w-sm">
            <h1
              aria-label={titleAriaLabel}
              className="text-3xl sm:text-4xl text-fg tracking-[-0.04em] leading-[1.1]"
            >
              {title}
            </h1>
            <p className="mt-3 text-sm text-fg-muted leading-relaxed">
              {subtitle}
            </p>

            <div className="mt-9">{children}</div>

            <div className="mt-7 text-sm text-fg-muted">{footer}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {!internalMode && LEGAL_DOCUMENTS.slice(0, 3).map((doc) => (
            <Link viewTransition
              key={doc.slug}
              to={`/legal/${doc.slug}`}
              className="text-xs text-fg-subtle hover:text-fg-muted transition-colors"
            >
              {pick(doc.short)}
            </Link>
          ))}
        </div>
      </div>

      <aside className="auth-brand-side hidden lg:flex">
        <div className="auth-mark-stage" aria-hidden="true">
          <div className="auth-glass-plane auth-glass-rear" />
          <div className="auth-glass-plane auth-glass-front">
            <LogoMark size={220} />
          </div>
          <span>{BRAND_NAME}</span>
        </div>
        <div className="auth-brand-copy">
          <blockquote>
            <p>
              “{t("auth.quoteLead")} {t("auth.quote")}”
            </p>
            <footer>{t("auth.quoteAuthor")}</footer>
          </blockquote>
          <ul>
            {proof.map((point) => (
              <li key={point}>
                <Check size={15} />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
