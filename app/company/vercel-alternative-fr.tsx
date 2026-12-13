import type { Route } from "./+types/vercel-alternative-fr";
import { VercelAlternativePage } from "./vercel-alternative";
import { canonicalTag, ogTags } from "../i18n/meta";
import { UNREVIEWED_PAGE_ROBOTS } from "./vercel-alternates";

const path = "/fr/vercel-alternative";
const title = "DeployVera : alternative à Vercel axée sur Docker et prix clairs";
const description = "Comparez DeployVera et Vercel pour le déploiement Docker, les limites de ressources, les journaux de build et un prix mensuel prévisible.";

export function meta(_: Route.MetaArgs) {
  return [
    { title }, { name: "description", content: description }, canonicalTag(path),
    UNREVIEWED_PAGE_ROBOTS,
    ...ogTags({ title, description, path, lang: "fr" }),
  ];
}

export default VercelAlternativePage;
