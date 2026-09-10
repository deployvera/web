import type { Route } from "./+types/contact";
import { Mail, MapPin, Phone } from "lucide-react";
import PageShell from "../components/page-shell";
import { COMPANY } from "../legal/documents";
import { usePreferences } from "../i18n/context";

}

const copy = {
};

export default function Contact() {
  const { lang } = usePreferences();
  const c = copy[lang];
  return (
    <PageShell>
      <main className="mx-auto min-h-[70vh] max-w-5xl px-5 py-24 sm:px-6 sm:py-32">
        <h1 className="mt-5 text-5xl tracking-[-0.05em] text-fg sm:text-7xl">{c.title}</h1>
        <p className="mt-6 max-w-2xl text-base leading-7 text-fg-muted">{c.lead}</p>

        <section className="mt-12 grid gap-4 sm:grid-cols-3">
        </section>

          <p><strong className="text-fg">{c.business}:</strong> {COMPANY.legalName} — {COMPANY.brand}</p>
          <p><strong className="text-fg">{c.registration}:</strong> {COMPANY.registrationStatus}</p>
          <p>{c.pending}</p>
        </section>
      </main>
    </PageShell>
  );
}
