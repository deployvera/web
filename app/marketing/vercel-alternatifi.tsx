import type { Route } from "./+types/vercel-alternatifi";
import { VercelAlternativePage } from "../company/vercel-alternative";
import { canonicalTag, ogTags } from "../i18n/meta";
import { vercelAlternateTags } from "../company/vercel-alternates";

const path = "/tr/vercel-alternatifi";
const title = "Vercel Alternatifi (2026): Hangisi Ne Zaman? — DeployVera";
const description = "Vercel alternatifleri: Netlify, Render, Railway, Fly.io, Coolify ve DeployVera hangi projeye uygun? Kaynaklı karşılaştırma, TL paketler, Docker ve AI ile yayın.";

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...vercelAlternateTags(),
    ...ogTags({ title, description, path, lang: "tr" }),
  ];
}

export default VercelAlternativePage;
