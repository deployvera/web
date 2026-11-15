import { Link } from "react-router";

const RELATED = {
  tr: {
    heading: "İlgili sayfalar",
    links: [
      { to: "/docs/tr/overview", label: "Teknik dokümantasyon", hint: "Kapsam, veritabanları, kalıcılık ve yedek sınırları" },
      { to: "/tools/compose-check", label: "Compose uyumluluk denetimi", hint: "Ücretsiz, tarayıcıda çalışır; hiçbir şey yüklenmez" },
    ],
  },
  en: {
    heading: "Related",
    links: [
      { to: "/docs/en/overview", label: "Technical documentation", hint: "Scope, databases, persistence and backup limits" },
      { to: "/tools/compose-check", label: "Compose compatibility check", hint: "Free, runs in your browser; nothing is uploaded" },
    ],
  },
} as const;

/** Internal links shared by the Docker hosting landing pages (tr and en). */
export default function RelatedLinks({ lang }: { lang: "tr" | "en" }) {
  const copy = RELATED[lang];
  return (
    <nav aria-label={copy.heading} className="mt-16">
      <h2 className="text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-3xl">{copy.heading}</h2>
        {copy.links.map((link) => (
          <li key={link.to}>
            <Link viewTransition to={link.to} className="block h-full rounded-2xl border border-line bg-surface p-5 hover:border-accent/50">
              <span className="font-semibold text-fg">{link.label}</span>
              <span className="mt-2 block text-sm leading-6 text-fg-muted">{link.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
