import type { ReactNode } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { LEGAL_DOCUMENTS } from "../legal/documents";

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

          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              key={doc.slug}
            >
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
