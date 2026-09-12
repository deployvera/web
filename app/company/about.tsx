import { Link } from "react-router";
import type { Route } from "./+types/about";
import PageShell from "../components/page-shell";
import { usePreferences } from "../i18n/context";

}

const copy = {
  tr: {
      {
      },
      {
      },
      {
      },
    ],
  },
  en: {
    ],
    ],
    ],
  },
  zh: {
    ],
  },
} as const;


export default function AboutPage() {
  const { lang } = usePreferences();
  const t = copy[lang];

  return (
    <PageShell>
      <main className="overflow-hidden bg-bg text-fg">
        <section className="relative border-b border-line px-5 pb-20 pt-24 sm:px-8 sm:pb-28 sm:pt-32">
          <div className="relative mx-auto max-w-6xl">
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-6xl">
                return (
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-elev px-5 py-20 sm:px-8 sm:py-28">
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28">
          </div>
        </section>
      </main>
    </PageShell>
  );
}
