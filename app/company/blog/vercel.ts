import type { Language } from "../../i18n/config";
import type { BlogPost } from "../blog-posts";

type Post = Pick<BlogPost, "title" | "description" | "keyword" | "intro" | "sections">;

// Vercel statements were read on 2026-12-22 from the pages linked in `sources`. Re-read them before changing the text.
const sources = [
  { label: "Vercel: Running Docker on Vercel", href: "https://vercel.com/kb/guide/docker" },
  { label: "Vercel: Daemons", href: "https://vercel.com/docs/daemons" },
  { label: "Vercel: Functions limits", href: "https://vercel.com/docs/functions/limitations" },
  { label: "Vercel: Storage on the Marketplace", href: "https://vercel.com/docs/marketplace-storage" },
  { label: "Vercel: Terms of Service (Hobby)", href: "https://vercel.com/legal/terms" },
];
const bars: Array<Array<[number, number]>> = [[[6, 40], [72, 96]], [[0, 100]]];

export const vercelPost: Record<Language, Post> = {
  tr: {
    title: "Vercel Alternatifi: Serverless ve Docker",
    description: "Aynı Dockerfile Vercel’de ve DeployVera’da nasıl çalışır? Boşta davranış, arka plan işleri, süre sınırları ve fiyat modeli, kaynaklarıyla.",
    keyword: "vercel alternatifi",
    intro: "Vercel artık Dockerfile da çalıştırıyor (beta). O yüzden soru “Docker var mı?” sorusundan “konteyner istek yokken ne yapıyor?” sorusuna kaydı. Cevap, hangi platformun size uyduğunu büyük ölçüde belirliyor.",
    sections: [
      { heading: "Aynı konteyner, iki çalışma biçimi", body: [
        { diagram: { kind: "timeline", requests: "İstek", axis: "zaman (ölçekli değil)", lanes: [
          { name: "Vercel Function (konteyner imajı)", note: "İstek geldikçe ölçeklenir. Üretimde 5 dakika istek gelmezse kapanır; sonraki istek yeni bir örnek başlatır.", bars: bars[0] },
          { name: "DeployVera konteyneri", note: "İstek olsun olmasın çalışır. Uyku ya da sıfıra ölçekleme yoktur.", bars: bars[1] },
        ] }, caption: "Boş kalan sürede ne olur? Renkli alan, sürecin ayakta olduğu süre." },
        { p: "Vercel tarafında kapanırken konteynere SIGTERM gönderilir ve 30 saniye tanınır; önizleme ortamında bekleme 5 dakika yerine 30 saniyedir. Sürekli çalışan işçiler için ayrıca Daemons var (o da beta): kuyruktan iş çeker, ama gelen HTTP ya da TCP isteği almaz, otomatik ölçeklenmez ve diski kalıcı değildir." },
      ] },
      { heading: "Yan yana", body: [
        { table: { head: ["", "Vercel", "DeployVera"], rows: [
          ["Boştayken", "Function sıfıra iner", "Konteyner çalışmaya devam eder"],
          ["Arka plan işçisi", "Daemons (beta), gelen istek alamaz", "Ayrı uygulama olarak sürekli çalışır, iç ağda tutulabilir"],
          ["İstek süresi", "Varsayılan 300 sn; Pro’da 800 sn’ye kadar (1800 sn beta)", "Süre sınırı yayınlamıyoruz; uzun bağlantıları kendi istemcinizle deneyin"],
          ["Ücret", "Kullanıma göre: aktif CPU, bellek, çağrı", "Sabit aylık paket; sınırlar satın almadan görünür"],
          ["Ücretsiz", "Hobby, yalnız kişisel veya ticari olmayan kullanım", "Kısıtlı: tek uygulama, özel alan adı yok, kart gerekmez"],
          ["Veritabanı", "Marketplace entegrasyonları", "Yönetilen PostgreSQL, MySQL, MongoDB, Redis (beta)"],
          ["CDN ve edge", "Var", "Yok"],
          ["Push ile dağıtım", "Var", "Ücretli paketlerde"],
        ] } },
        { p: "Hangisinin ucuz olduğu yüke bağlı. Seyrek ve dalgalı trafikte kullanıma göre ödemek az tutabilir. Sürekli çalışan bir serviste sabit paket, ay sonu rakamını önceden bilmenizi sağlar, ama kapasite de o paketle sınırlıdır." },
      ] },
      { heading: "Hangisini seçmeli?", body: [
        { diagram: { kind: "choose", rows: [
          { need: "Next.js’in platform özelliklerine, edge fonksiyonlara veya küresel CDN’e dayanıyorsunuz", pick: "Vercel" },
          { need: "Statik site ve kısa fonksiyonlar, trafik seyrek", pick: "Vercel" },
          { need: "Bot, kuyruk işçisi veya sürekli açık kalması gereken bir API", pick: "DeployVera" },
          { need: "Uygulamanın yanında veritabanı ve tek bir aylık tutar istiyorsunuz", pick: "DeployVera" },
          { need: "Sözleşmeli SLA şart", pick: "DeployVera uymaz" },
        ] }, caption: "Kısa karar listesi." },
      ], links: [{ label: "Ayrıntılı karşılaştırma sayfası", href: "/tr/vercel-alternatifi" }, { label: "Güncel paketler ve fiyatlar", href: "/docker" }] },
      { heading: "Kaynaklar", body: [{ p: "Vercel hakkındaki bilgiler 22 Aralık 2026’da aşağıdaki sayfalardan okundu. Vercel ürünlerini değiştirebilir; karar vermeden önce güncel hâline bakın." }], links: sources },
    ],
  },
  en: {
    title: "Vercel Alternative: Serverless vs Managed Docker",
    description: "How does the same Dockerfile run on Vercel and on DeployVera? Idle behaviour, background work, time limits and pricing model, with sources.",
    keyword: "Vercel alternative",
    intro: "Vercel now runs Dockerfiles too (in beta). So the question has moved from whether you can use Docker to what your container does when no requests arrive. The answer largely decides which platform fits you.",
    sections: [
      { heading: "One container, two ways of running", body: [
        { diagram: { kind: "timeline", requests: "Request", axis: "time (not to scale)", lanes: [
          { name: "Vercel Function (container image)", note: "Scales with incoming requests. In production it scales down after 5 minutes without traffic; the next request starts a new instance.", bars: bars[0] },
          { name: "DeployVera container", note: "Runs with or without requests. No sleep and no scale to zero.", bars: bars[1] },
        ] }, caption: "What happens during quiet time? The shaded area is when the process is up." },
        { p: "When Vercel scales down, the container gets SIGTERM and a 30-second grace period; on preview the idle window is 30 seconds instead of 5 minutes. For continuous workers Vercel also has Daemons (beta): they pull jobs from a queue, take no inbound HTTP or TCP, do not autoscale and have no persistent disk." },
      ] },
      { heading: "Side by side", body: [
        { table: { head: ["", "Vercel", "DeployVera"], rows: [
          ["When idle", "The Function scales to zero", "The container keeps running"],
          ["Background worker", "Daemons (beta), no inbound traffic", "A separate always-on application, can stay on the internal network"],
          ["Request duration", "300 s by default; up to 800 s on Pro (1800 s in beta)", "We publish no limit; test long connections with your own client"],
          ["Billing", "By usage: active CPU, memory, invocations", "Flat monthly plan with limits shown before you buy"],
          ["Free tier", "Hobby, personal or non-commercial use only", "Restricted: one app, no custom domain, no card"],
          ["Database", "Marketplace integrations", "Managed PostgreSQL, MySQL, MongoDB, Redis (beta)"],
          ["CDN and edge", "Yes", "No"],
          ["Deploy on push", "Yes", "On paid plans"],
        ] } },
        { p: "Which one costs less depends on the load. With rare and spiky traffic, paying by use can come out low. For a service that runs all the time, a flat plan tells you the monthly figure in advance, and it also caps capacity at that plan." },
      ] },
      { heading: "Which should you pick?", body: [
        { diagram: { kind: "choose", rows: [
          { need: "You rely on Next.js platform features, edge functions or a global CDN", pick: "Vercel" },
          { need: "A static site and short functions with occasional traffic", pick: "Vercel" },
          { need: "A bot, a queue worker or an API that must stay up", pick: "DeployVera" },
          { need: "You want a database next to the app and one monthly amount", pick: "DeployVera" },
          { need: "You need a contractual SLA", pick: "Not DeployVera" },
        ] }, caption: "A short decision list." },
      ], links: [{ label: "Full comparison page", href: "/vercel-alternative" }, { label: "Current plans and prices", href: "/docker" }] },
      { heading: "Sources", body: [{ p: "Statements about Vercel were read from these pages on 22 December 2026. Vercel changes its products; check the current pages before deciding." }], links: sources },
    ],
  },
  de: {
    title: "Vercel-Alternative: Serverless oder Managed Docker?",
    description: "Wie läuft dasselbe Dockerfile bei Vercel und bei DeployVera? Verhalten im Leerlauf, Hintergrundarbeit, Zeitlimits und Preismodell, mit Quellen.",
    keyword: "Vercel-Alternative",
    intro: "Vercel führt inzwischen auch Dockerfiles aus (Beta). Die Frage ist deshalb weniger, ob Docker geht, sondern was Ihr Container tut, wenn keine Anfragen kommen. Davon hängt weitgehend ab, welche Plattform passt.",
    sections: [
      { heading: "Ein Container, zwei Betriebsarten", body: [
        { diagram: { kind: "timeline", requests: "Anfrage", axis: "Zeit (nicht maßstäblich)", lanes: [
          { name: "Vercel Function (Container-Image)", note: "Skaliert mit den Anfragen. In der Produktion wird nach 5 Minuten ohne Traffic herunterskaliert; die nächste Anfrage startet eine neue Instanz.", bars: bars[0] },
          { name: "DeployVera-Container", note: "Läuft mit und ohne Anfragen. Kein Ruhezustand, kein Scale to Zero.", bars: bars[1] },
        ] }, caption: "Was passiert in ruhigen Zeiten? Die farbige Fläche zeigt, wann der Prozess läuft." },
        { p: "Beim Herunterskalieren sendet Vercel SIGTERM und wartet 30 Sekunden; in der Vorschau liegt das Leerlauffenster bei 30 Sekunden statt 5 Minuten. Für dauerhafte Worker gibt es außerdem Daemons (Beta): Sie holen Aufgaben aus einer Warteschlange, nehmen keine eingehenden HTTP- oder TCP-Verbindungen an, skalieren nicht automatisch und haben keine dauerhafte Festplatte." },
      ] },
      { heading: "Nebeneinander", body: [
        { table: { head: ["", "Vercel", "DeployVera"], rows: [
          ["Im Leerlauf", "Die Function skaliert auf null", "Der Container läuft weiter"],
          ["Hintergrund-Worker", "Daemons (Beta), ohne eingehenden Traffic", "Eigene, dauerhaft laufende Anwendung, auch nur im internen Netz"],
          ["Dauer einer Anfrage", "Standard 300 s; bei Pro bis 800 s (1800 s in Beta)", "Wir veröffentlichen kein Limit; testen Sie lange Verbindungen mit Ihrem Client"],
          ["Abrechnung", "Nach Verbrauch: aktive CPU, Speicher, Aufrufe", "Fester Monatstarif, Limits vor dem Kauf sichtbar"],
          ["Kostenlos", "Hobby, nur persönlich oder nicht kommerziell", "Eingeschränkt: eine App, keine eigene Domain, keine Karte"],
          ["Datenbank", "Integrationen aus dem Marketplace", "Verwaltetes PostgreSQL, MySQL, MongoDB, Redis (Beta)"],
          ["CDN und Edge", "Ja", "Nein"],
          ["Deployment per Push", "Ja", "In kostenpflichtigen Tarifen"],
        ] } },
        { p: "Was günstiger ist, hängt von der Last ab. Bei seltenem, schwankendem Traffic kann Abrechnung nach Verbrauch niedrig ausfallen. Bei einem ständig laufenden Dienst kennen Sie mit festem Tarif die Monatssumme im Voraus, die Kapazität endet dafür an der Tarifgrenze." },
      ] },
      { heading: "Was sollten Sie wählen?", body: [
        { diagram: { kind: "choose", rows: [
          { need: "Sie brauchen Plattformfunktionen von Next.js, Edge-Funktionen oder ein globales CDN", pick: "Vercel" },
          { need: "Statische Seite und kurze Funktionen bei gelegentlichem Traffic", pick: "Vercel" },
          { need: "Ein Bot, ein Queue-Worker oder eine API, die immer laufen muss", pick: "DeployVera" },
          { need: "Sie möchten die Datenbank neben der App und einen festen Monatsbetrag", pick: "DeployVera" },
          { need: "Sie brauchen ein vertragliches SLA", pick: "Nicht DeployVera" },
        ] }, caption: "Kurze Entscheidungshilfe." },
      ], links: [{ label: "Ausführlicher Vergleich", href: "/de/vercel-alternative" }, { label: "Aktuelle Tarife und Preise", href: "/docker" }] },
      { heading: "Quellen", body: [{ p: "Die Angaben zu Vercel stammen von den folgenden Seiten, gelesen am 22. Dezember 2026. Vercel ändert seine Produkte; prüfen Sie vor Ihrer Entscheidung den aktuellen Stand." }], links: sources },
    ],
  },
  fr: {
    title: "Alternative à Vercel : serverless ou Docker géré ?",
    description: "Comment le même Dockerfile s’exécute-t-il chez Vercel et chez DeployVera ? Inactivité, tâches de fond, limites de durée et tarification, sources à l’appui.",
    keyword: "alternative à Vercel",
    intro: "Vercel exécute désormais aussi des Dockerfiles (en bêta). La question n’est donc plus vraiment de savoir si Docker est possible, mais ce que fait votre conteneur quand aucune requête n’arrive. La réponse décide en grande partie de la plateforme qui vous convient.",
    sections: [
      { heading: "Un conteneur, deux modes d’exécution", body: [
        { diagram: { kind: "timeline", requests: "Requête", axis: "temps (sans échelle)", lanes: [
          { name: "Vercel Function (image de conteneur)", note: "Suit le volume de requêtes. En production, elle s’arrête après 5 minutes sans trafic ; la requête suivante lance une nouvelle instance.", bars: bars[0] },
          { name: "Conteneur DeployVera", note: "Tourne avec ou sans requêtes. Ni mise en veille ni réduction à zéro.", bars: bars[1] },
        ] }, caption: "Que se passe-t-il pendant les creux ? La zone colorée indique quand le processus tourne." },
        { p: "À la réduction, Vercel envoie SIGTERM et laisse 30 secondes ; en préversion, la fenêtre d’inactivité est de 30 secondes au lieu de 5 minutes. Pour les workers permanents, il existe aussi les Daemons (bêta) : ils tirent des tâches d’une file, ne reçoivent ni HTTP ni TCP entrant, ne s’adaptent pas automatiquement et n’ont pas de disque persistant." },
      ] },
      { heading: "Côte à côte", body: [
        { table: { head: ["", "Vercel", "DeployVera"], rows: [
          ["Au repos", "La Function descend à zéro", "Le conteneur continue de tourner"],
          ["Worker en arrière-plan", "Daemons (bêta), sans trafic entrant", "Application séparée toujours active, possible sur le réseau interne"],
          ["Durée d’une requête", "300 s par défaut ; jusqu’à 800 s en Pro (1800 s en bêta)", "Nous ne publions pas de limite ; testez les connexions longues avec votre client"],
          ["Facturation", "À l’usage : CPU actif, mémoire, invocations", "Forfait mensuel fixe, limites visibles avant l’achat"],
          ["Gratuit", "Hobby, usage personnel ou non commercial uniquement", "Restreint : une application, pas de domaine personnalisé, sans carte"],
          ["Base de données", "Intégrations du Marketplace", "PostgreSQL, MySQL, MongoDB, Redis gérés (bêta)"],
          ["CDN et edge", "Oui", "Non"],
          ["Déploiement au push", "Oui", "Avec les forfaits payants"],
        ] } },
        { p: "Le moins cher dépend de la charge. Avec un trafic rare et irrégulier, payer à l’usage peut revenir peu cher. Pour un service qui tourne sans arrêt, un forfait fixe donne le montant mensuel à l’avance, et plafonne aussi la capacité." },
      ] },
      { heading: "Lequel choisir ?", body: [
        { diagram: { kind: "choose", rows: [
          { need: "Vous dépendez des fonctions de plateforme de Next.js, de l’edge ou d’un CDN mondial", pick: "Vercel" },
          { need: "Un site statique et des fonctions courtes, avec un trafic occasionnel", pick: "Vercel" },
          { need: "Un bot, un worker de file ou une API qui doit rester en ligne", pick: "DeployVera" },
          { need: "Vous voulez la base à côté de l’application et un seul montant mensuel", pick: "DeployVera" },
          { need: "Un SLA contractuel est indispensable", pick: "Pas DeployVera" },
        ] }, caption: "Une liste de décision courte." },
      ], links: [{ label: "Comparaison détaillée", href: "/fr/vercel-alternative" }, { label: "Forfaits et prix actuels", href: "/docker" }] },
      { heading: "Sources", body: [{ p: "Les informations sur Vercel viennent des pages ci-dessous, lues le 22 décembre 2026. Vercel fait évoluer ses produits : vérifiez leur état actuel avant de choisir." }], links: sources },
    ],
  },
  zh: {
    title: "Vercel 替代方案：Serverless 与托管 Docker",
    description: "同一个 Dockerfile 在 Vercel 和 DeployVera 上怎样运行？空闲时的行为、后台任务、时长限制和计费方式，附来源。",
    keyword: "Vercel 替代方案",
    intro: "Vercel 现在也能运行 Dockerfile（测试版）。所以问题不再主要是能不能用 Docker，而是没有请求时你的容器在做什么。这个答案在很大程度上决定了哪个平台适合你。",
    sections: [
      { heading: "同一个容器，两种运行方式", body: [
        { diagram: { kind: "timeline", requests: "请求", axis: "时间（非按比例）", lanes: [
          { name: "Vercel Function（容器镜像）", note: "按请求量伸缩。生产环境中 5 分钟没有流量就缩容，下一个请求会启动新实例。", bars: bars[0] },
          { name: "DeployVera 容器", note: "无论有没有请求都在运行，不休眠，也不缩到零。", bars: bars[1] },
        ] }, caption: "空闲时段会发生什么？着色部分是进程运行的时间。" },
        { p: "Vercel 缩容时会向容器发送 SIGTERM，并给 30 秒宽限期；预览环境的空闲时间是 30 秒，而不是 5 分钟。长期运行的后台任务可以用 Daemons（同样是测试版）：它从队列取任务，不接收入站 HTTP 或 TCP，不会自动扩缩容，也没有持久磁盘。" },
      ] },
      { heading: "并排对比", body: [
        { table: { head: ["", "Vercel", "DeployVera"], rows: [
          ["空闲时", "Function 缩到零", "容器继续运行"],
          ["后台任务", "Daemons（测试版），无入站流量", "作为单独的常驻应用运行，可只放在内部网络"],
          ["请求时长", "默认 300 秒；Pro 最高 800 秒（1800 秒为测试版）", "我们未公布上限；请用自己的客户端测试长连接"],
          ["计费", "按用量：活跃 CPU、内存、调用次数", "固定月费套餐，购买前可见各项上限"],
          ["免费档", "Hobby，仅限个人或非商业用途", "有限制：一个应用、无自定义域名、无需银行卡"],
          ["数据库", "Marketplace 集成", "托管 PostgreSQL、MySQL、MongoDB、Redis（测试版）"],
          ["CDN 与边缘", "有", "无"],
          ["推送即部署", "有", "付费套餐支持"],
        ] } },
        { p: "哪个更省钱取决于负载。流量稀少且波动大时，按用量付费可能很低。对一直运行的服务，固定套餐能提前知道每月金额，容量上限也就是套餐的上限。" },
      ] },
      { heading: "该选哪个？", body: [
        { diagram: { kind: "choose", rows: [
          { need: "依赖 Next.js 的平台功能、边缘函数或全球 CDN", pick: "Vercel" },
          { need: "静态网站加短函数，访问量不多", pick: "Vercel" },
          { need: "机器人、队列任务，或必须一直在线的 API", pick: "DeployVera" },
          { need: "希望数据库和应用放在一起，每月金额固定", pick: "DeployVera" },
          { need: "必须有合同约定的 SLA", pick: "不适合 DeployVera" },
        ] }, caption: "简短的选择清单。" },
      ], links: [{ label: "完整对比页面", href: "/zh/vercel-alternative" }, { label: "当前套餐与价格", href: "/docker" }] },
      { heading: "来源", body: [{ p: "关于 Vercel 的内容于 2026 年 12 月 22 日读自以下页面。Vercel 的产品会变化，做决定前请查看最新版本。" }], links: sources },
    ],
  },
};
