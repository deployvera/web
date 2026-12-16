import type { Language } from "../i18n/config";

type Item = readonly [title: string, body: string];
export type OssCopy = {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  offerTitle: string; offer: readonly Item[];
  fitTitle: string; fit: readonly string[]; fitNote: string;
  factTitle: string; factBody: string;
  badgeTitle: string; badgeBody: string; snippetLabel: string;
  hostedTitle: string; hostedEmpty: string; caseLink: string;
  faqTitle: string; faq: readonly Item[];
};

export type OssCaseLabels = {
  eyebrow: string; back: string; repo: string; site: string; stack: string; buildTime: string;
  before: string; move: string; result: string; draftNote: string; cta: string;
};

/**
 * Only facts verified on 2026-12-16: a public GitHub/Codeberg repo goes live with no config, and a demo
 * Vite static site built and went live in 39–52 s. No "always under a minute", uptime or user-count claims.
 */
export const ossCopy: Record<Language, OssCopy> = {
  tr: {
    eyebrow: "AÇIK KAYNAK PROGRAMI",
    title: "Açık kaynak projenizin sitesini ücretsiz barındıralım.",
    offerTitle: "Teklif",
    offer: [
    ],
    fitTitle: "Hangi projeler için",
    fit: [
    ],
    factTitle: "Bugün doğruladığımız",
    factBody: "Herkese açık bir GitHub veya Codeberg deposu yapılandırma eklemeden yayına çıkıyor. Denediğimiz bir Vite statik sitesi 39–52 saniyede derlenip yayına çıktı; süre projeye göre değişir.",
    badgeTitle: "Rozet",
    snippetLabel: "README (Markdown)",
    applyTitle: "Nasıl başvurulur",
    steps: [
    ],
    emailCta: "E-posta gönder",
    emailSubject: "Açık kaynak programı başvurusu",
    hostedTitle: "Barındırdığımız projeler",
    hostedEmpty: "Henüz listelenen proje yok. İlk projeler rozetlerini eklediğinde burada görünecek.",
    caseLink: "Taşınma hikâyesi",
    faqTitle: "Sık sorulanlar",
    faq: [
      ["Vazgeçersem ne olur?", "Bize yazmanız yeterli; siteyi kaldırır, listeden çıkarırız. Alan adınızı istediğiniz yere yönlendirebilirsiniz."],
    ],
  },
  en: {
    eyebrow: "OPEN-SOURCE PROGRAMME",
    title: "Free hosting for your open-source project's site.",
    offerTitle: "The offer",
    offer: [
      ["You stay in control", "Your code stays in your repo and your domain stays yours. Ask us at any time and we take it down, no questions asked."],
    ],
    fitTitle: "Who it is for",
    fit: [
    ],
    factTitle: "What we verified today",
    factBody: "A public GitHub or Codeberg repo goes live without adding any config. A Vite static site we tried built and went live in 39–52 seconds; times vary by project.",
    badgeTitle: "The badge",
    snippetLabel: "README (Markdown)",
    applyTitle: "How to apply",
    steps: [
    ],
    emailCta: "Send an email",
    emailSubject: "Open-source programme application",
    hostedTitle: "Projects we host",
    hostedEmpty: "No projects listed yet. The first ones will appear here once they add their badge.",
    caseLink: "Migration story",
    faqTitle: "Questions",
    faq: [
    ],
  },
  de: {
    eyebrow: "OPEN-SOURCE-PROGRAMM",
    title: "Kostenloses Hosting für die Website Ihres Open-Source-Projekts.",
    offerTitle: "Das Angebot",
    offer: [
    ],
    fitTitle: "Für welche Projekte",
    fit: [
    ],
    factTitle: "Heute geprüft",
    factBody: "Ein öffentliches GitHub- oder Codeberg-Repo geht ohne zusätzliche Konfiguration live. Eine getestete statische Vite-Seite war nach 39–52 Sekunden gebaut und online; die Dauer hängt vom Projekt ab.",
    badgeTitle: "Das Badge",
    snippetLabel: "README (Markdown)",
    applyTitle: "So bewerben Sie sich",
    steps: [
    ],
    emailCta: "E-Mail senden",
    emailSubject: "Bewerbung Open-Source-Programm",
    hostedTitle: "Projekte bei uns",
    hostedEmpty: "Noch keine Projekte gelistet. Die ersten erscheinen hier, sobald sie ihr Badge hinzufügen.",
    caseLink: "Umzugsgeschichte",
    faqTitle: "Häufige Fragen",
    faq: [
    ],
  },
  fr: {
    eyebrow: "PROGRAMME OPEN SOURCE",
    title: "Hébergement gratuit pour le site de votre projet open source.",
    offerTitle: "L'offre",
    offer: [
    ],
    fitTitle: "Pour quels projets",
    fit: [
    ],
    factTitle: "Vérifié aujourd'hui",
    factBody: "Un dépôt public GitHub ou Codeberg est mis en ligne sans ajouter de configuration. Un site statique Vite que nous avons testé a été construit et mis en ligne en 39 à 52 secondes ; la durée varie selon le projet.",
    badgeTitle: "Le badge",
    snippetLabel: "README (Markdown)",
    applyTitle: "Comment postuler",
    steps: [
    ],
    emailCta: "Envoyer un e-mail",
    emailSubject: "Candidature au programme open source",
    hostedTitle: "Projets hébergés",
    hostedEmpty: "Aucun projet listé pour l'instant. Les premiers apparaîtront ici dès qu'ils auront ajouté leur badge.",
    caseLink: "Récit de migration",
    faqTitle: "Questions fréquentes",
    faq: [
    ],
  },
  zh: {
    eyebrow: "开源计划",
    title: "为你的开源项目网站提供免费托管。",
    offerTitle: "计划内容",
    offer: [
    ],
    fitTitle: "适合哪些项目",
    fit: [
    ],
    factTitle: "今天已验证",
    factBody: "公开的 GitHub 或 Codeberg 仓库无需添加配置即可上线。我们测试的一个 Vite 静态网站在 39–52 秒内完成构建并上线；具体时间因项目而异。",
    badgeTitle: "徽章",
    snippetLabel: "README (Markdown)",
    applyTitle: "如何申请",
    steps: [
    ],
    emailCta: "发送邮件",
    emailSubject: "开源计划申请",
    hostedTitle: "我们托管的项目",
    hostedEmpty: "暂无已列出的项目。首批项目添加徽章后会显示在这里。",
    caseLink: "迁移故事",
    faqTitle: "常见问题",
    faq: [
      ["如果我改变主意呢？", "告诉我们即可；我们会下线网站并从列表中移除。你可以把域名指向任何地方。"],
    ],
  },
};

export const ossCaseLabels: Record<Language, OssCaseLabels> = {
  tr: { eyebrow: "AÇIK KAYNAK · TAŞINMA HİKÂYESİ", back: "Açık kaynak programı", repo: "Depo", site: "Site", stack: "Yığın", buildTime: "Derleme ve yayın", before: "Önce", move: "Taşınma", result: "Sonuç", draftNote: "Taslak: yalnızca geliştirme ortamında görünür, yayında 404 döner.", cta: "Projeniz için başvurun" },
  en: { eyebrow: "OPEN SOURCE · MIGRATION STORY", back: "Open-source programme", repo: "Repository", site: "Site", stack: "Stack", buildTime: "Build and go live", before: "Before", move: "The move", result: "Result", draftNote: "Draft: visible only in development, returns 404 in production.", cta: "Apply for your project" },
  de: { eyebrow: "OPEN SOURCE · UMZUGSGESCHICHTE", back: "Open-Source-Programm", repo: "Repository", site: "Website", stack: "Stack", buildTime: "Build und Livegang", before: "Vorher", move: "Der Umzug", result: "Ergebnis", draftNote: "Entwurf: nur in der Entwicklung sichtbar, in Produktion 404.", cta: "Für Ihr Projekt bewerben" },
  fr: { eyebrow: "OPEN SOURCE · RÉCIT DE MIGRATION", back: "Programme open source", repo: "Dépôt", site: "Site", stack: "Pile", buildTime: "Construction et mise en ligne", before: "Avant", move: "La migration", result: "Résultat", draftNote: "Brouillon : visible uniquement en développement, 404 en production.", cta: "Postuler pour votre projet" },
  zh: { eyebrow: "开源 · 迁移故事", back: "开源计划", repo: "仓库", site: "网站", stack: "技术栈", buildTime: "构建并上线", before: "迁移前", move: "迁移过程", result: "结果", draftNote: "草稿：仅在开发环境可见，生产环境返回 404。", cta: "为你的项目申请" },
};
