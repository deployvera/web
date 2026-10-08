import type { ReactNode } from "react";
import { Link, useRouteLoaderData } from "react-router";
import { ArrowLeft, Check } from "lucide-react";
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

  const root = useRouteLoaderData<{ publication: { panel: boolean } }>("root");

  return (
      {/* Form tarafı */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LanguageSelect />
              to={root?.publication.panel ? "https://deployvera.com" : "/"}
              className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg transition-colors"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">{t("auth.backHome")}</span>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center py-12">
          <div className="w-full max-w-sm">
              {title}
            </h1>

            <div className="mt-9">{children}</div>

            <div className="mt-7 text-sm text-fg-muted">{footer}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              key={doc.slug}
              to={`/legal/${doc.slug}`}
              className="text-xs text-fg-subtle hover:text-fg-muted transition-colors"
            >
              {pick(doc.short)}
            </Link>
          ))}
        </div>
      </div>

            </p>
          </blockquote>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
