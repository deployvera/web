import type { Language } from "../../i18n/config";

/**
 * Open-source programme application: a normal SALES support ticket with a prefilled template.
 * Support reviews it and grants the hosting through the existing admin "complimentary service" flow,
 * so the API needs no new route (see growth/acik-kaynak/api-onerisi.md).
 */
export const isOssApplication = (params: URLSearchParams): boolean =>
  params.get("new") === "1" && params.get("program") === "open-source";

export const OSS_APPLICATION_SUBJECT: Record<Language, string> = {
  tr: "Açık kaynak programı başvurusu",
  en: "Open-source programme application",
  de: "Bewerbung für das Open-Source-Programm",
  fr: "Candidature au programme open source",
  zh: "开源计划申请",
};

export const OSS_APPLICATION_MESSAGE: Record<Language, string> = {
  tr: `Açık kaynak programına başvuruyorum.

Depo adresi (GitHub, GitLab veya Codeberg):
Lisans (SPDX kimliği, ör. MIT, Apache-2.0):
Depodaki rolüm (sahip veya bakımcı):
Barındırılacak şey (proje sitesi, doküman, demo...) ve yığın:
Şu anki adresi ve barındırması (varsa):
Bağlanacak özel alan adı (varsa):
Projede gelir getiren ürün, reklam veya ücretli katman yok (evet/hayır):
Yayına girdikten sonra 30 gün içinde README'ye rozeti ve siteye bağlantıyı ekleyeceğim (evet/hayır):`,
  en: `I'd like to apply for the open-source programme.

Repository URL (GitHub, GitLab or Codeberg):
Licence (SPDX id, e.g. MIT, Apache-2.0):
My role in the repository (owner or maintainer):
What should be hosted (project site, docs, demo...) and its stack:
Current address and hosting (if any):
Custom domain to connect (if any):
The project has no revenue-generating product, ads or paid tier (yes/no):
I will add the badge to the README and a link to the site within 30 days of going live (yes/no):`,
  de: `Ich möchte mich für das Open-Source-Programm bewerben.

Repository-URL (GitHub, GitLab oder Codeberg):
Lizenz (SPDX-Kennung, z. B. MIT, Apache-2.0):
Meine Rolle im Repository (Inhaber oder Maintainer):
Was gehostet werden soll (Projektseite, Doku, Demo ...) und der Stack:
Aktuelle Adresse und aktuelles Hosting (falls vorhanden):
Anzubindende eigene Domain (falls vorhanden):
Das Projekt hat kein umsatzbringendes Produkt, keine Werbung und keine bezahlte Stufe (ja/nein):
Ich füge innerhalb von 30 Tagen nach dem Livegang das Badge in die README und einen Link auf der Website ein (ja/nein):`,
  fr: `Je souhaite candidater au programme open source.

URL du dépôt (GitHub, GitLab ou Codeberg) :
Licence (identifiant SPDX, p. ex. MIT, Apache-2.0) :
Mon rôle dans le dépôt (propriétaire ou mainteneur) :
Ce qui doit être hébergé (site du projet, docs, démo...) et sa pile :
Adresse et hébergement actuels (le cas échéant) :
Domaine personnalisé à connecter (le cas échéant) :
Le projet n'a ni produit générant des revenus, ni publicité, ni offre payante (oui/non) :
J'ajouterai le badge au README et un lien sur le site dans les 30 jours suivant la mise en ligne (oui/non) :`,
  zh: `我想申请开源计划。

仓库地址（GitHub、GitLab 或 Codeberg）：
许可证（SPDX 标识，例如 MIT、Apache-2.0）：
我在仓库中的角色（所有者或维护者）：
需要托管的内容（项目网站、文档、演示……）及技术栈：
当前地址与托管方式（如有）：
需要绑定的自定义域名（如有）：
项目没有营收产品、广告或付费版本（是/否）：
上线后 30 天内，我会在 README 中添加徽章并在网站添加链接（是/否）：`,
};
