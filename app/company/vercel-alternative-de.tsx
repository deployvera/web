import type { Route } from "./+types/vercel-alternative-de";
import { VercelAlternativePage } from "./vercel-alternative";
import { canonicalTag, ogTags } from "../i18n/meta";
import { UNREVIEWED_PAGE_ROBOTS } from "./vercel-alternates";

const path = "/de/vercel-alternative";
const title = "DeployVera: Docker-basierte Vercel-Alternative mit klaren Preisen";
const description = "Vergleichen Sie DeployVera und Vercel für Docker-Bereitstellung, klare Ressourcengrenzen, Build-Protokolle und planbare Monatspreise.";

export function meta(_: Route.MetaArgs) {
  return [
    { title }, { name: "description", content: description }, canonicalTag(path),
    UNREVIEWED_PAGE_ROBOTS,
    ...ogTags({ title, description, path, lang: "de" }),
  ];
}

export default VercelAlternativePage;
