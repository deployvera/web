import type { ReactNode } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { LEGAL_DOCUMENTS } from "../legal/documents";
import { usePreferences } from "../i18n/context";

type AuthShellProps = {
  title: ReactNode;
  subtitle: string;
  children: ReactNode;
  /** Form altındaki yönlendirme satırı. */
  footer: ReactNode;
};


  return (
      {/* Form tarafı */}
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
