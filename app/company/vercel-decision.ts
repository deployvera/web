/**
 * "Choose DeployVera or Vercel" section and answer-first FAQ entries for the
 * Vercel comparison pages. Statements about DeployVera must match
 * docs/facts.ts and data/offer-copy.ts; statements about Vercel come from the
 * dated sources in docs/comparisons.ts. No prices are hard-coded here.
 * German and French pages do not get this section until a native review;
 * Chinese shows the English text.
 */
export type DecisionLanguage = "tr" | "en";

export const decisionCopy = {
  en: {
    heading: "Choose DeployVera or Vercel",
    chooseDeployvera: { heading: "Choose DeployVera when", items: [
      "your app is a Dockerfile-based API, website or worker that should run continuously with no idle sleep;",
      "you want a flat monthly plan with visible CPU, RAM and disk;",
      "you want managed PostgreSQL, MySQL, MongoDB or Redis next to the app;",
      "you want to start on a free plan with no card.",
    ] },
    chooseVercel: { heading: "Choose Vercel when", items: [
      "you build on Next.js and use its platform features;",
      "you need serverless or edge functions, a global CDN, or preview deployments across a larger team.",
    ] },
    ourLimits: { heading: "Our limits", items: [
      "scheduled backups cover PostgreSQL, MySQL and MongoDB, and download and restore from a file are PostgreSQL-only;",
      "Docker Compose files are not run as-is;",
      "no SLA claims.",
    ] },
    verifiedHeading: "What we verified about Vercel",
    verifiedItems: [
      "Vercel’s Docker container runtime and Daemons are in beta on all plans.",
      "HTTP container apps run as functions on Fluid compute and scale to zero when idle (after 5 minutes in production).",
      "Daemons run always-on workers in production only: no autoscaling, no inbound HTTP/TCP and no persistent local disk.",
      "The Hobby plan is limited to non-commercial, personal use.",
    ],
    sourcesLabel: "Sources",
    retrieved: "retrieved",
    publisherUpdated: "Vercel last updated",
    reviewedNote: "Vercel changes its products; check its current documentation before deciding.",
    faqHeading: "Quick answers before you decide",
    faq: [
      ["Is there a free plan?", "Yes. There is a restricted free plan (one app, no custom domain) and no card is required. Studio, the entry paid plan, is paid from day one and billed monthly or yearly."],
      ["Does my app sleep when it is idle?", "No. Containers run continuously. Automatic idle sleep and scale to zero are not used, so a worker or API stays available between requests."],
      ["Can I run my docker-compose.yml as-is?", "No. Compose files are not run as-is. You split the project into separate applications and managed databases; the migration guide and the free browser-only Compose check show how each service maps."],
      ["Which databases are available?", "Managed PostgreSQL, MySQL, MongoDB and Redis, with a database quota separate from applications. Redis persistence to disk is not guaranteed, so use it for cache, sessions and rebuildable queues."],
      ["How do backups work?", "PostgreSQL, MySQL and MongoDB are backed up automatically every day (the last 7 are kept on the server; no off-server copy is offered yet); PostgreSQL also has an instant backup download and restore from a file. Any scheduled backup can be restored from the panel."],
      ["How is DeployVera priced?", "Plans are flat monthly packages that list CPU, RAM, SSD storage and application limits. Current prices are in the live catalog on the plans page."],
    ],
  },
  tr: {
    heading: "DeployVera mı Vercel mi?",
    chooseDeployvera: { heading: "DeployVera’yı seçin", items: [
      "Dockerfile ile çalışan API, web sitesi veya worker uygulamanız kesintisiz çalışacaksa ve uyku modu istemiyorsanız;",
      "CPU, RAM ve disk sınırları görünen sabit aylık paket istiyorsanız;",
      "uygulamanızın yanında yönetilen PostgreSQL, MySQL, MongoDB veya Redis istiyorsanız;",
      "kart girmeden ücretsiz bir paketle başlamak istiyorsanız.",
    ] },
    chooseVercel: { heading: "Vercel’i seçin", items: [
      "Next.js’in platform özelliklerinden yararlanıyorsanız;",
      "serverless veya edge fonksiyonlara, küresel CDN’e ya da büyük ekiplerde preview dağıtımlarına ihtiyacınız varsa.",
    ] },
    ourLimits: { heading: "Bizim sınırlarımız", items: [
      "zamanlanmış yedek PostgreSQL, MySQL ve MongoDB için vardır, indirme ve dosyadan geri yükleme yalnız PostgreSQL için;",
      "Docker Compose dosyaları olduğu gibi çalıştırılmaz;",
      "SLA taahhüdü vermiyoruz.",
    ] },
    verifiedHeading: "Vercel hakkında doğruladıklarımız",
    verifiedItems: [
      "Vercel’in Docker konteyner çalışma ortamı ve Daemons tüm planlarda beta aşamasında.",
      "HTTP konteyner uygulamaları Fluid compute üzerinde fonksiyon olarak çalışır ve boşta sıfıra ölçeklenir (üretimde 5 dakika sonra).",
      "Daemons yalnızca üretimde sürekli çalışan worker sağlar: otomatik ölçekleme, gelen HTTP/TCP ve kalıcı yerel disk yok.",
      "Hobby planı ticari olmayan, kişisel kullanımla sınırlıdır.",
    ],
    sourcesLabel: "Kaynaklar",
    retrieved: "erişim",
    publisherUpdated: "Vercel son güncelleme",
    reviewedNote: "Vercel ürünlerini değiştirebilir; karar vermeden önce güncel belgelerine bakın.",
    faqHeading: "Karar vermeden önce kısa cevaplar",
    faq: [
      ["Ücretsiz paket var mı?", "Evet. Kısıtlı bir ücretsiz paket vardır (tek uygulama, özel alan adı yok) ve kart gerekmez. Giriş paketi Studio ilk günden ücretli, aylık ya da yıllık faturalanan bir pakettir."],
      ["Uygulamam boşta uyur mu?", "Hayır. Konteynerler kesintisiz çalışır. Otomatik uyku ve sıfıra ölçekleme kullanılmaz; worker veya API istekler arasında da ayakta kalır."],
      ["docker-compose.yml’yi olduğu gibi çalıştırabilir miyim?", "Hayır. Compose dosyaları olduğu gibi çalıştırılmaz. Proje ayrı uygulamalara ve yönetilen veritabanlarına bölünür; taşıma rehberi ve tarayıcıda çalışan ücretsiz Compose denetimi her servisin nereye karşılık geldiğini gösterir."],
      ["Hangi veritabanları var?", "Yönetilen PostgreSQL, MySQL, MongoDB ve Redis; kotası uygulamalardan ayrı. Redis verisinin diske kalıcılığı garanti edilmez; önbellek, oturum ve yeniden üretilebilir kuyruklar için kullanın."],
      ["Yedekler nasıl çalışıyor?", "PostgreSQL, MySQL ve MongoDB her gün otomatik yedeklenir (sunucuda son 7 yedek tutulur); PostgreSQL için ayrıca anlık yedek indirme ve dosyadan geri yükleme vardır. Zamanlanmış yedeklerin herhangi birini panelden geri yükleyebilirsiniz."],
      ["Fiyatlar nasıl?", "Paketler CPU, RAM, SSD depolama ve uygulama sınırlarını gösteren sabit aylık paketlerdir. Güncel fiyatlar paketler sayfasındaki canlı katalogdadır."],
    ],
  },
} as const;

export type DecisionCopy = (typeof decisionCopy)[DecisionLanguage];

/** Section is shown for tr, en and zh (English text); de/fr wait for a native review. */
export function decisionLanguage(lang: string): DecisionLanguage | null {
  if (lang === "tr") return "tr";
  if (lang === "en" || lang === "zh") return "en";
  return null;
}
