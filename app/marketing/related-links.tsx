import { Link } from "react-router";

const RELATED = {
  tr: {
    heading: "İlgili sayfalar",
    links: [
      { to: "/tr/vercel-alternatifi", label: "Vercel alternatifi", hint: "Netlify, Render, Railway, Fly.io, Coolify ve DeployVera: hangisi ne zaman?" },
      { to: "/tr/netlify-alternatifi", label: "Netlify alternatifi", hint: "Netlify ne zaman daha uygun, netlify.toml nasıl taşınır" },
      { to: "/tr/heroku-alternatifi", label: "Heroku alternatifi", hint: "Procfile, config vars ve Heroku Postgres’i taşıma; Heroku’nun resmî duyurusu" },
      { to: "/tr/ucretsiz-docker-hosting", label: "Ücretsiz Docker hosting", hint: "Ücretsiz paketin kapsamı, boşta uyku yok" },
      { to: "/docs/tr/nextjs", label: "Next.js yayınlama", hint: "standalone, PORT ve HOSTNAME, ISR ve next/image" },
      { to: "/tr/supabase-gecis", label: "Supabase’den geçiş", hint: "Uygulamayı ve Postgres verisini taşıma; Auth ve Storage’ın durumu" },
      { to: "/tr/claude-code-ile-deploy", label: "Claude Code ile deploy", hint: "MCP sunucusu: AI ajanından yayın, onaylı geri alma" },
      { to: "/tr/zeabur-alternatifi", label: "Zeabur’dan geçiş", hint: "Zeabur kapanıyor: ortam değişkenleri, veritabanı ve alan adını taşıma" },
      { to: "/tr/ajanslar-icin", label: "Ajanslar için hosting", hint: "Müşteri botları tek sabit faturada, müşterinin alan adında" },
      { to: "/tr/n8n-sunucu", label: "n8n sunucu", hint: "n8n’i PostgreSQL ve kendi alan adınızla kesintisiz çalıştırma" },
      { to: "/docs/tr/overview", label: "Teknik dokümantasyon", hint: "Kapsam, veritabanları, kalıcılık ve yedek sınırları" },
      { to: "/tools/compose-check", label: "Compose uyumluluk denetimi", hint: "Ücretsiz, tarayıcıda çalışır; hiçbir şey yüklenmez" },
    ],
  },
  en: {
    heading: "Related",
    links: [
      { to: "/vercel-alternative", label: "Vercel alternative", hint: "Netlify, Render, Railway, Fly.io, Coolify and DeployVera: which, when?" },
      { to: "/netlify-alternative", label: "Netlify alternative", hint: "When Netlify fits, and how to move netlify.toml" },
      { to: "/heroku-alternative", label: "Heroku alternative", hint: "Move the Procfile, config vars and Heroku Postgres; Heroku's own announcement" },
      { to: "/en/free-docker-hosting", label: "Free Docker hosting", hint: "What the free plan covers, no idle sleep" },
      { to: "/docs/en/nextjs", label: "Deploying Next.js", hint: "standalone, PORT and HOSTNAME, ISR and next/image" },
      { to: "/supabase-migration", label: "Moving from Supabase", hint: "Move the app and Postgres data; what happens to Auth and Storage" },
      { to: "/deploy-from-claude-code", label: "Deploy from Claude Code", hint: "MCP server: deploy from an AI agent, rollback with approval" },
      { to: "/zeabur-alternative", label: "Moving from Zeabur", hint: "Zeabur is shutting down: move env vars, databases and domains" },
      { to: "/deno-deploy-alternative", label: "Moving from Deno Deploy", hint: "Sunset in April 2027: run a Deno app as a Docker container" },
      { to: "/for-agencies", label: "Hosting for agencies", hint: "Client bots and apps on one fixed bill, on the client's domain" },
      { to: "/n8n-hosting", label: "n8n hosting", hint: "Run n8n always on with PostgreSQL and your own domain" },
      { to: "/mcp-server-hosting", label: "MCP server hosting", hint: "Host a remote MCP server (Streamable HTTP) as a Docker app" },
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
      <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
