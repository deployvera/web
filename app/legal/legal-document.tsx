import { Link } from "react-router";
import { ArrowLeft, Check } from "lucide-react";
import type { Route } from "./+types/legal-document";
import PageShell from "../components/page-shell";
import { COMPANY, LEGAL_DOCUMENTS, findLegalDocument } from "./documents";

export function loader({ params }: Route.LoaderArgs) {
  const document = findLegalDocument(params.slug);
  if (!document) {
    throw new Response("Belge bulunamadı", { status: 404 });
  }
  return { document };
}

}

export default function LegalDocument({ loaderData }: Route.ComponentProps) {
  const { document } = loaderData;

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-5 sm:px-6 py-12 sm:py-16">
        >
          <ArrowLeft size={15} />
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
          {/* Belge listesi */}
            </p>
            <ul className="mt-4 space-y-1">
              {LEGAL_DOCUMENTS.map((item) => {
                const active = item.slug === document.slug;
                return (
                  <li key={item.slug}>
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                        active
                      }`}
                    >
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

            </h1>
            </p>
            </p>

            <div className="mt-10 space-y-10">
                <section key={section.heading}>
                    {section.heading}
                  </h2>
                  {section.body?.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 40)}
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.list && (
                    <ul className="mt-4 space-y-2.5">
                      {section.list.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

                {COMPANY.legalName} — {COMPANY.address}
                <br />
              </p>
            </div>
          </article>
        </div>
      </div>
    </PageShell>
  );
}
