import type { Language } from "../../i18n/config";
import type { BlogPost } from "../blog-posts";

type Post = Pick<BlogPost, "title" | "description" | "keyword" | "intro" | "sections">;

/** The worked example. 30% headroom on the 900 MB peak budget below, and two app slots (web, worker). */
const need = { memoryMb: 1170, apps: 2 };

// docker stats output from a throwaway run: an empty Node server, a timer worker and postgres:16-alpine.
const stats = `$ docker stats --no-stream --format '{{.Name}} {{.MemUsage}}'
# idle
demo-web     9.7MiB
demo-worker  9.0MiB
demo-db     23.7MiB

# while pgbench runs 10 clients against the database
demo-web    10.7MiB
demo-worker  8.8MiB
demo-db    170.4MiB`;

export const paasPost: Record<Language, Post> = {
  tr: {
    title: "PaaS Fiyatlandırması: Kaynak Planlama Rehberi",
    description: "Bir web uygulaması, bir worker ve bir veritabanı için bellek bütçesini çıkarın ve güncel paket sınırlarıyla karşılaştırın.",
    keyword: "öngörülebilir PaaS fiyatlandırması",
    intro: "Paket seçmek fiyat listesinden değil, projenizin parçalarından başlar. Aşağıda örnek bir proje için sırayla sayıyoruz: kaç süreç var, ne kadar bellek istiyor ve hangi paketin sınırına sığıyor.",
    sections: [
      { heading: "1. Parçaları sayın", body: [
        { p: "Örnek: küçük bir mağaza. Siteyi sunan web uygulaması, e-posta gönderen bir worker ve PostgreSQL. DeployVera’da uygulamalar ve veritabanları bir hizmetin içindeki işlemci, bellek ve diski paylaşır." },
        { table: { head: ["Parça", "Uygulama hakkı kullanır mı?", "Belleği nereden gelir?"], rows: [
          ["Web uygulaması", "Evet", "Hizmetin ortak havuzu"],
          ["Worker", "Evet", "Hizmetin ortak havuzu"],
          ["PostgreSQL", "Hayır, ayrı veritabanı kotası var", "Hizmetin ortak havuzu"],
        ] } },
      ] },
      { heading: "2. Belleği boşta değil, yük altında ölçün", body: [
        { p: "Kendi bilgisayarınızda konteynerleri çalıştırıp docker stats’a bakın. Aşağıdaki çıktı boş bir Node sunucusu, bir zamanlayıcı ve PostgreSQL 16 ile yaptığımız denemeden:" },
        { code: stats, label: "Terminal" },
        { p: "Veritabanı yük altında yaklaşık yedi kat büyüdü. Sizin rakamlarınız farklı olacak; boş bir sunucu gerçek bir uygulamanın yanında çok küçük kalır. Gerçek sayfalarınızı ve sorgularınızı çalıştırırken ölçün." },
      ] },
      { heading: "3. Bütçeyi yazın", body: [
        { p: "Bu örnekte tepe değerleri ölçtüğünüzü varsayalım. Rakamlar hesabı göstermek için seçildi:" },
        { table: { head: ["Parça", "Varsayılan tepe bellek"], rows: [
          ["Web uygulaması", "300 MB"],
          ["Worker", "200 MB"],
          ["PostgreSQL", "400 MB"],
          ["Toplam", "900 MB"],
          ["%30 pay ile", "1.170 MB"],
        ] } },
        { p: "Pay, trafiğin arttığı an içindir. Sınıra dayanan bir süreç sonlandırılabilir; payı ne kadar tutacağınız ölçümlerinizin ne kadar oynadığına bağlı." },
      ] },
      { heading: "4. Paket sınırlarıyla karşılaştırın", body: [
        { p: "Örnek proje iki uygulama hakkı ve 1.170 MB bellek istiyor. Tablo aşağıda güncel katalogdan doldurulur; aylık fiyat, aylık ödeme içindir." },
        { fit: { need, head: ["Paket", "vCPU", "Bellek", "SSD", "Uygulama", "Aylık", "Sığar mı?"], verdicts: { fits: "Evet", apps: "Hayır, uygulama hakkı yetmiyor", memory: "Hayır, bellek yetmiyor" }, caption: "Canlı paket kataloğundan.", unavailable: "Paket listesi şu an alınamadı. Güncel sınırlar paket sayfasında." } },
        { p: "Disk de ortak havuzdadır: veritabanı büyüdükçe ve dosya yüklendikçe dolar. Otomatik ölçekleme yoktur; havuz dolarsa daha büyük bir pakete geçmeniz ya da yükü azaltmanız gerekir." },
      ], links: [{ label: "Güncel paketler ve sınırlar", href: "/tr#plans" }] },
      { heading: "Başka bir sağlayıcıyı aynı tabloyla karşılaştırın", body: [
        { p: "Aynı bütçeyi alıp her sağlayıcıya şunları sorun:" },
        { steps: [
          "Bellek ve işlemci süreç başına mı, paket başına mı?",
          "Veritabanı fiyata dahil mi, ayrı bir kalem mi?",
          "Trafik ve derleme dakikası ayrıca ölçülüyor mu?",
          "Yedek kaç gün tutuluyor ve geri yükleme nasıl yapılıyor?",
          "Sınır dolunca hizmet mi yavaşlıyor, fatura mı büyüyor?",
        ] },
      ] },
    ],
  },
  en: {
    title: "PaaS Pricing: A Resource Planning Guide",
    description: "Work out a memory budget for a web app, a worker and a database, then compare it with the current plan limits.",
    keyword: "predictable PaaS pricing",
    intro: "Choosing a plan starts with the parts of your project, not with a price list. Below we count them for a sample project: how many processes, how much memory they need and which plan limit they fit in.",
    sections: [
      { heading: "1. Count the parts", body: [
        { p: "Example: a small shop with a web app that serves the site, a worker that sends email, and PostgreSQL. On DeployVera the applications and databases of one service share its CPU, memory and disk." },
        { table: { head: ["Part", "Uses an app slot?", "Where its memory comes from"], rows: [
          ["Web app", "Yes", "The service’s shared pool"],
          ["Worker", "Yes", "The service’s shared pool"],
          ["PostgreSQL", "No, databases have a separate quota", "The service’s shared pool"],
        ] } },
      ] },
      { heading: "2. Measure memory under load, not at rest", body: [
        { p: "Run the containers on your own machine and look at docker stats. This output is from our trial with an empty Node server, a timer and PostgreSQL 16:" },
        { code: stats, label: "Terminal" },
        { p: "The database grew about sevenfold under load. Your figures will differ; an empty server is tiny next to a real application. Measure while running your real pages and queries." },
      ] },
      { heading: "3. Write the budget", body: [
        { p: "Suppose you measured these peaks. The figures were chosen to show the arithmetic:" },
        { table: { head: ["Part", "Assumed peak memory"], rows: [
          ["Web app", "300 MB"],
          ["Worker", "200 MB"],
          ["PostgreSQL", "400 MB"],
          ["Total", "900 MB"],
          ["With 30% headroom", "1,170 MB"],
        ] } },
        { p: "The headroom is for the moment traffic rises. A process that hits the limit can be killed; how much room to leave depends on how much your measurements swing." },
      ] },
      { heading: "4. Compare with the plan limits", body: [
        { p: "The sample project needs two app slots and 1,170 MB of memory. The table is filled from the current catalogue; the monthly price is for monthly billing." },
        { fit: { need, head: ["Plan", "vCPU", "Memory", "SSD", "Apps", "Monthly", "Does it fit?"], verdicts: { fits: "Yes", apps: "No, not enough app slots", memory: "No, not enough memory" }, caption: "From the live plan catalogue.", unavailable: "The plan list could not be loaded right now. Current limits are on the plans page." } },
        { p: "Disk comes from the same pool: it fills as the database grows and files are uploaded. There is no auto-scaling; when the pool is full you move to a larger plan or reduce the load." },
      ], links: [{ label: "Current plans and limits", href: "/#plans" }] },
      { heading: "Compare another provider with the same table", body: [
        { p: "Take the same budget and ask each provider:" },
        { steps: [
          "Are memory and CPU counted per process or per plan?",
          "Is the database included or a separate line item?",
          "Are traffic and build minutes metered separately?",
          "How many days are backups kept, and how do you restore?",
          "When you hit a limit, does the service slow down or does the bill grow?",
        ] },
      ] },
    ],
  },
  de: {
    title: "PaaS-Preise: Ressourcen planen",
    description: "Erstellen Sie ein Speicherbudget für Web-App, Worker und Datenbank und vergleichen Sie es mit den aktuellen Tarifgrenzen.",
    keyword: "planbare PaaS-Preise",
    intro: "Die Tarifwahl beginnt bei den Teilen Ihres Projekts, nicht bei der Preisliste. Unten zählen wir sie für ein Beispielprojekt durch: wie viele Prozesse, wie viel Arbeitsspeicher und in welche Tarifgrenze das passt.",
    sections: [
      { heading: "1. Die Teile zählen", body: [
        { p: "Beispiel: ein kleiner Shop mit einer Web-App, die die Seite ausliefert, einem Worker, der E-Mails verschickt, und PostgreSQL. Bei DeployVera teilen sich die Anwendungen und Datenbanken eines Dienstes dessen CPU, Arbeitsspeicher und Platte." },
        { table: { head: ["Teil", "Belegt einen App-Platz?", "Woher der Speicher kommt"], rows: [
          ["Web-App", "Ja", "Gemeinsamer Pool des Dienstes"],
          ["Worker", "Ja", "Gemeinsamer Pool des Dienstes"],
          ["PostgreSQL", "Nein, Datenbanken haben ein eigenes Kontingent", "Gemeinsamer Pool des Dienstes"],
        ] } },
      ] },
      { heading: "2. Speicher unter Last messen, nicht im Leerlauf", body: [
        { p: "Starten Sie die Container auf Ihrem Rechner und sehen Sie sich docker stats an. Diese Ausgabe stammt aus unserem Versuch mit einem leeren Node-Server, einem Timer und PostgreSQL 16:" },
        { code: stats, label: "Terminal" },
        { p: "Die Datenbank wuchs unter Last etwa auf das Siebenfache. Ihre Werte werden anders sein; ein leerer Server ist winzig neben einer echten Anwendung. Messen Sie, während Ihre echten Seiten und Abfragen laufen." },
      ] },
      { heading: "3. Das Budget aufschreiben", body: [
        { p: "Angenommen, Sie haben diese Spitzenwerte gemessen. Die Zahlen sind gewählt, um die Rechnung zu zeigen:" },
        { table: { head: ["Teil", "Angenommener Spitzenspeicher"], rows: [
          ["Web-App", "300 MB"],
          ["Worker", "200 MB"],
          ["PostgreSQL", "400 MB"],
          ["Summe", "900 MB"],
          ["Mit 30 % Reserve", "1.170 MB"],
        ] } },
        { p: "Die Reserve ist für den Moment, in dem der Verkehr steigt. Ein Prozess, der an die Grenze stößt, kann beendet werden; wie viel Luft Sie lassen, hängt davon ab, wie stark Ihre Messwerte schwanken." },
      ] },
      { heading: "4. Mit den Tarifgrenzen vergleichen", body: [
        { p: "Das Beispielprojekt braucht zwei App-Plätze und 1.170 MB Arbeitsspeicher. Die Tabelle wird aus dem aktuellen Katalog gefüllt; der Monatspreis gilt bei monatlicher Zahlung." },
        { fit: { need, head: ["Tarif", "vCPU", "Speicher", "SSD", "Apps", "Monatlich", "Passt es?"], verdicts: { fits: "Ja", apps: "Nein, zu wenige App-Plätze", memory: "Nein, zu wenig Speicher" }, caption: "Aus dem aktuellen Tarifkatalog.", unavailable: "Die Tarifliste konnte gerade nicht geladen werden. Die aktuellen Grenzen stehen auf der Tarifseite." } },
        { p: "Auch die Platte kommt aus demselben Pool: Sie füllt sich mit wachsender Datenbank und hochgeladenen Dateien. Es gibt keine automatische Skalierung; ist der Pool voll, wechseln Sie in einen größeren Tarif oder senken die Last." },
      ], links: [{ label: "Aktuelle Tarife und Grenzen", href: "/#plans" }] },
      { heading: "Andere Anbieter mit derselben Tabelle vergleichen", body: [
        { p: "Nehmen Sie dasselbe Budget und fragen Sie jeden Anbieter:" },
        { steps: [
          "Werden Speicher und CPU pro Prozess oder pro Tarif gezählt?",
          "Ist die Datenbank enthalten oder ein eigener Posten?",
          "Werden Datenverkehr und Build-Minuten extra abgerechnet?",
          "Wie viele Tage werden Sicherungen aufbewahrt, und wie stellt man wieder her?",
          "Wird der Dienst an der Grenze langsamer oder die Rechnung höher?",
        ] },
      ] },
    ],
  },
  fr: {
    title: "Tarifs PaaS : planifier ses ressources",
    description: "Établissez le budget mémoire d’une application web, d’un worker et d’une base, puis comparez-le aux limites actuelles des offres.",
    keyword: "tarification PaaS prévisible",
    intro: "Choisir une offre commence par les éléments de votre projet, pas par la grille tarifaire. Nous les comptons ici pour un projet d’exemple : combien de processus, combien de mémoire et dans quelle limite d’offre cela tient.",
    sections: [
      { heading: "1. Compter les éléments", body: [
        { p: "Exemple : une petite boutique avec une application web qui sert le site, un worker qui envoie les e-mails et PostgreSQL. Chez DeployVera, les applications et les bases d’un même service partagent son processeur, sa mémoire et son disque." },
        { table: { head: ["Élément", "Occupe une place d’application ?", "D’où vient sa mémoire"], rows: [
          ["Application web", "Oui", "Réserve commune du service"],
          ["Worker", "Oui", "Réserve commune du service"],
          ["PostgreSQL", "Non, les bases ont un quota à part", "Réserve commune du service"],
        ] } },
      ] },
      { heading: "2. Mesurer la mémoire en charge, pas au repos", body: [
        { p: "Lancez les conteneurs sur votre machine et regardez docker stats. Cette sortie vient de notre essai avec un serveur Node vide, un minuteur et PostgreSQL 16 :" },
        { code: stats, label: "Terminal" },
        { p: "En charge, la base a été multipliée par sept environ. Vos chiffres seront différents ; un serveur vide est minuscule à côté d’une vraie application. Mesurez pendant que vos vraies pages et requêtes tournent." },
      ] },
      { heading: "3. Écrire le budget", body: [
        { p: "Supposons que vous ayez mesuré ces pics. Les chiffres sont choisis pour montrer le calcul :" },
        { table: { head: ["Élément", "Pic mémoire supposé"], rows: [
          ["Application web", "300 MB"],
          ["Worker", "200 MB"],
          ["PostgreSQL", "400 MB"],
          ["Total", "900 MB"],
          ["Avec 30 % de marge", "1 170 MB"],
        ] } },
        { p: "La marge sert au moment où le trafic monte. Un processus qui atteint la limite peut être arrêté ; la place à laisser dépend de la variation de vos mesures." },
      ] },
      { heading: "4. Comparer aux limites des offres", body: [
        { p: "Le projet d’exemple demande deux places d’application et 1 170 MB de mémoire. Le tableau est rempli depuis le catalogue actuel ; le prix mensuel vaut pour un paiement au mois." },
        { fit: { need, head: ["Offre", "vCPU", "Mémoire", "SSD", "Apps", "Par mois", "Est-ce que ça tient ?"], verdicts: { fits: "Oui", apps: "Non, pas assez de places", memory: "Non, pas assez de mémoire" }, caption: "D’après le catalogue des offres en ligne.", unavailable: "La liste des offres n’a pas pu être chargée. Les limites actuelles sont sur la page des offres." } },
        { p: "Le disque vient de la même réserve : il se remplit avec la croissance de la base et les fichiers envoyés. Il n’y a pas de mise à l’échelle automatique ; quand la réserve est pleine, vous passez à une offre plus grande ou vous réduisez la charge." },
      ], links: [{ label: "Offres et limites actuelles", href: "/#plans" }] },
      { heading: "Comparer un autre fournisseur avec le même tableau", body: [
        { p: "Prenez le même budget et demandez à chaque fournisseur :" },
        { steps: [
          "La mémoire et le processeur sont-ils comptés par processus ou par offre ?",
          "La base est-elle incluse ou facturée à part ?",
          "Le trafic et les minutes de build sont-ils mesurés séparément ?",
          "Combien de jours les sauvegardes sont-elles gardées, et comment restaurer ?",
          "À la limite, le service ralentit-il ou la facture grossit-elle ?",
        ] },
      ] },
    ],
  },
  zh: {
    title: "PaaS 定价：资源规划指南",
    description: "为一个 Web 应用、一个 worker 和一个数据库做内存预算，再与当前套餐上限对照。",
    keyword: "可预测的 PaaS 定价",
    intro: "选套餐要从项目的组成部分开始，而不是从价目表开始。下面以一个示例项目逐项清点：有几个进程、需要多少内存、能放进哪个套餐的上限。",
    sections: [
      { heading: "1. 清点组成部分", body: [
        { p: "示例：一家小网店，包括提供网站的 Web 应用、发送邮件的 worker 和 PostgreSQL。在 DeployVera 上，同一服务内的应用和数据库共用该服务的 CPU、内存和磁盘。" },
        { table: { head: ["部分", "占用应用名额吗？", "内存从哪里来"], rows: [
          ["Web 应用", "占用", "服务的共享资源池"],
          ["Worker", "占用", "服务的共享资源池"],
          ["PostgreSQL", "不占用，数据库有单独配额", "服务的共享资源池"],
        ] } },
      ] },
      { heading: "2. 在有负载时测内存，不要只看空闲", body: [
        { p: "在自己的电脑上运行容器，查看 docker stats。以下输出来自我们的一次试验：一个空的 Node 服务器、一个定时任务和 PostgreSQL 16。" },
        { code: stats, label: "终端" },
        { p: "数据库在负载下增长到约七倍。你的数字会不同；空服务器和真实应用相比非常小。请在运行真实页面和查询时测量。" },
      ] },
      { heading: "3. 写出预算", body: [
        { p: "假设你测到了下面这些峰值。数字是为演示算法而选的：" },
        { table: { head: ["部分", "假设的内存峰值"], rows: [
          ["Web 应用", "300 MB"],
          ["Worker", "200 MB"],
          ["PostgreSQL", "400 MB"],
          ["合计", "900 MB"],
          ["加 30% 余量", "1,170 MB"],
        ] } },
        { p: "余量是留给流量上升的时刻。碰到上限的进程可能被终止；留多少取决于你的测量值波动有多大。" },
      ] },
      { heading: "4. 对照套餐上限", body: [
        { p: "示例项目需要两个应用名额和 1,170 MB 内存。下表由当前目录填充；月费指按月付款的价格。" },
        { fit: { need, head: ["套餐", "vCPU", "内存", "SSD", "应用", "月费", "放得下吗？"], verdicts: { fits: "可以", apps: "不行，应用名额不够", memory: "不行，内存不够" }, caption: "来自实时套餐目录。", unavailable: "暂时无法加载套餐列表。当前上限见套餐页面。" } },
        { p: "磁盘同样来自这个资源池：数据库增长、上传文件都会占用。没有自动扩缩容；资源池用满时，需要换更大的套餐或降低负载。" },
      ], links: [{ label: "当前套餐与上限", href: "/#plans" }] },
      { heading: "用同一张表比较其他服务商", body: [
        { p: "拿着同一份预算，问每一家服务商：" },
        { steps: [
          "内存和 CPU 按进程算还是按套餐算？",
          "数据库包含在内，还是单独收费？",
          "流量和构建分钟数是否单独计量？",
          "备份保留几天，如何恢复？",
          "达到上限时，是服务变慢还是账单变多？",
        ] },
      ] },
    ],
  },
};
