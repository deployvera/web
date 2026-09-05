import { Link } from "react-router";
import { ArrowRight, ScrollText } from "lucide-react";
import type { Route } from "./+types/legal-index";
import PageShell from "../components/page-shell";
import { LEGAL_DOCUMENTS } from "./documents";

}

export default function LegalIndex() {
  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-5 sm:px-6 py-16 sm:py-24">
        </p>
        </h1>

        <div className="mt-12 grid gap-3 sm:grid-cols-2">
          {LEGAL_DOCUMENTS.map((doc) => (
              key={doc.slug}
            >
              </h2>
              </p>
                <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>

      </div>
    </PageShell>
  );
}
