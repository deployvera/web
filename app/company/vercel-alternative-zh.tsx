import type { Route } from "./+types/vercel-alternative-zh";
import { VercelAlternativePage } from "./vercel-alternative";
import { canonicalTag, ogTags } from "../i18n/meta";
import { vercelAlternateTags } from "./vercel-alternates";

const path = "/zh/vercel-alternative";
const title = "DeployVera：定价清晰的 PaaS 与 Vercel 替代方案";
const description = "比较 DeployVera 与 Vercel 的 Docker 部署方式、资源限制、构建日志和月付套餐。";

export function meta(_: Route.MetaArgs) {
  return [
    { title },
    { name: "description", content: description },
    canonicalTag(path),
    ...vercelAlternateTags(),
    ...ogTags({ title, description, path, lang: "zh" }),
  ];
}

export default VercelAlternativePage;
