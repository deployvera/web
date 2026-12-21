/**
 * Copy of the "deploy from Claude Code" pages (tr + en). Facts follow
 * docs/facts.ts (mcp object) and the docs article "mcp"; the sample
 * conversation is illustrative and says so.
 */
import type { GuideCopy } from "./migration-guide";

export const CLAUDE_CODE_PATHS = { tr: "/tr/claude-code-ile-deploy", en: "/deploy-from-claude-code" } as const;

const URL = "https://mcp.deployvera.com/mcp";
const CURSOR_LINK = "https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D";
const CURSOR_JSON = `{
  "mcpServers": {
    "deployvera": { "url": "${URL}" }
  }
}`;

export const claudeCodeCopy: { tr: GuideCopy; en: GuideCopy } = {
  tr: {
    title: "Claude Code ve Cursor ile Deploy: MCP Sunucusu — DeployVera",
    description: "Uygulamanızı Claude Code veya Cursor ile mi yaptınız? Ajana “yayına al” deyin: yayınlar, build’i bekler, hata olursa açıklar. Ücretsiz başlayın, kart gerekmez.",
    eyebrow: "DeployVera · AI ajanlarından yayın",
    heading: "Claude Code ve Cursor ile deploy: barındırılan MCP sunucusu",
    intro: "DeployVera’nın barındırılan bir MCP sunucusu var. Kodu gönderdikten sonra Claude Code veya Cursor’daki ajana “projeyi yayınla” demeniz yeter: ajan dağıtımı başlatır, build’i bekler, başarısız olursa nedenini açıklar. Geri alma gibi riskli işlemler ise her zaman sizin tarayıcıdaki onayınızı bekler.",
    author: "Yusuf Celal Çelik · DeployVera kurucusu", reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Ajan neler yapabilir?", tone: "fit", items: [
        "Projelerinizi ve veritabanlarınızı listeleyebilir, durumlarını okuyabilir.",
        "Bağlı bir projenin dağıtımını başlatabilir, build’in bitmesini 120 saniyeye kadar bekleyebilir, gerekirse dağıtımı iptal edebilir.",
        "Build ve çalışma loglarını okuyabilir; başarısız bir build’in nedenini açıklayabilir.",
        "Ortam değişkenlerinin adlarını listeleyebilir, yeni değer yazabilir.",
        "Onayınızla, sahip olduğunuz ve boş uygulama yuvası bulunan bir pakette bağlı bir Git deposundan proje oluşturabilir.",
        "Özel alan adı için gereken DNS kayıtlarını verebilir (onay gerekmez); DNS doğrulandıktan sonra alan adını bağlayabilir veya kaldırabilir (onayınızla) ve durumunu kontrol edebilir.",
      ] },
      { heading: "Ajan neler yapamaz?", tone: "limit", items: [
        "Paket satın alamaz veya değiştiremez, ödeme yapamaz; faturalamayı ve hesap ayarlarını değiştiremez; yönetici işlevlerine erişemez.",
        "Ortam değişkeni değerlerini hiçbir zaman okuyamaz; yalnızca adlarını görür.",
        "Geri alma, ortam değişkeni silme veya var olanın üzerine yazma, proje oluşturma ve alan adı bağlama veya kaldırma işlemlerini sizin onayınız olmadan yapamaz.",
      ] },
    ],
    stepsHeading: "Kurulum: iki dakikada bağlayın",
    stepsIntro: "Sunucu adresi herkes için aynıdır. Giriş tarayıcıdan OAuth ile yapılır; tarayıcı akışı olmayan istemciler için panelden kişisel token oluşturulabilir.",
    steps: [
      { title: "Projeyi hazırlayın", body: "Ajan var olan projeleri dağıtır ve onayınızla yeni proje de oluşturabilir. Paket siparişi panelde kalır; ücretsiz paket kart gerektirmez." },
      { title: "Claude Code’a ekleyin", body: "Terminalde bir kez çalıştırın. İlk araç çağrısında giriş için tarayıcı açılır.", code: `claude mcp add --transport http deployvera ${URL}` },
      { title: "Veya Cursor’a ekleyin", body: `Tek tıkla kurulum bağlantısı: ${CURSOR_LINK} . Elle eklemek için ~/.cursor/mcp.json dosyasına şunu yazın.`, code: CURSOR_JSON },
      { title: "Giriş yapın ve izinleri seçin", body: "Tarayıcıda açılan DeployVera ekranında hangi yetkilerin verileceğini seçin: read (okuma), deploy (dağıtım) ve env (ortam değişkenleri). Token isterseniz panelde Ayarlar > Yapay zekâ ajanı erişimi bölümünde oluşturulur; dvp_ ile başlar ve yalnız bir kez gösterilir." },
      { title: "Ajandan yayın isteyin", body: "Örneğin “api projesini yayınla ve build bitince haber ver” yazın. Ajan dağıtımı başlatır ve build durumunu izler." },
    ],
    transcriptHeading: "Örnek konuşma",
    transcriptIntro: "Aşağıdaki konuşma örnek amaçlıdır; araç adları gerçektir, proje adı ve çıktılar uydurmadır.",
    transcript: [
      ["Siz", "api projesini yayınla ve build bitince söyle."],
      ["Ajan", "[deploy] Dağıtım başlatıldı. [get_build, wait_seconds=120] Build başarısız oldu."],
      ["Siz", "Neden başarısız oldu?"],
      ["Ajan", "[explain_build_failure, get_build_logs] Bağımlılık kurulumu adımında lockfile ile package.json uyuşmuyor. Lockfile’ı güncelleyip yeniden göndermenizi öneririm."],
      ["Siz", "Düzelttim ve gönderdim, tekrar yayınla."],
      ["Ajan", "[deploy] [get_build, wait_seconds=120] Build tamamlandı, yeni sürüm yayında."],
      ["Siz", "Yeni sürüm hata veriyor, öncekine dön."],
      ["Ajan", "[rollback] Geri alma onay gerektiriyor. Bu bağlantıyı tarayıcıda açıp onaylayın: deployvera.com/approve/… Onayladığınızda haber verin."],
      ["Siz", "Onayladım."],
      ["Ajan", "[rollback, approval_id ile] Önceki sürüme dönüldü."],
    ],
    notesHeading: "Güvenlik modeli",
    notes: [
      "Ajan her zaman giriş yapan hesabın yetkisiyle çalışır ve her işlem panelde olduğu gibi proje sahipliğine göre denetlenir.",
      "Geri alma, ortam değişkeni silme veya var olanın üzerine yazma, proje oluşturma ve alan adı bağlama veya kaldırma her zaman tarayıcıda onay ister. Onay hesap parolası ve iki adımlı doğrulama koduyla verilir, 10 dakika sonra geçersiz olur ve tek bir işlem için kullanılır.",
      "Bir token veya giriş, her dağıtım için de onay isteyecek şekilde ayarlanabilir.",
      "İstekler dakikada 120 ile sınırlıdır. Token’lar 30, 90 veya 365 gün geçerlidir ve her an iptal edilebilir.",
      "Yine de ajan verilen yetkiler içinde dağıtım başlatabilir: yalnız gereken yetkileri verin ve canlı projelerde her dağıtımda onayı açın.",
    ],
    sourcesLabel: "", retrieved: "", sources: [],
    related: [
      { to: "/docs/tr/mcp", label: "MCP teknik makalesi" },
      { to: "/tr/vercel-alternatifi", label: "Vercel alternatifi" },
      { to: "/tr/netlify-alternatifi", label: "Netlify alternatifi" },
    ],
    faqHeading: "Sık sorulan sorular",
    faq: [
      ["Claude Code ile uygulama yayınlayabilir miyim?", "Evet. DeployVera MCP sunucusunu Claude Code’a tek komutla ekleyin; ajan projelerinizi listeler, dağıtım başlatır, build’i bekler ve logları okur. Yeni proje oluşturma ise tarayıcıda onayınızı ister."],
      ["Cursor ile de çalışır mı?", "Evet. Tek tıkla kurulum bağlantısı veya ~/.cursor/mcp.json dosyasına sunucu adresini eklemek yeterlidir. VS Code ve Codex için de kurulum adımları teknik makalededir."],
      ["Ajan hesabımda her şeyi yapabilir mi?", "Hayır. Paket satın alma veya değiştirme, ödeme, faturalama, hesap ayarları ve yönetici işlevleri ajana kapalıdır. Ortam değişkeni değerleri ajana hiç gösterilmez. Geri alma, ortam değişkeni silme veya var olanın üzerine yazma, proje oluşturma ve alan adı bağlama veya kaldırma her zaman sizin onayınızı ister."],
      ["Onay nasıl çalışır?", "Araç, işlemi yapmak yerine bir onay bağlantısı döndürür. Bağlantıyı tarayıcıda açıp hesap parolanız ve iki adımlı doğrulama kodunuzla onaylarsınız. Onay 10 dakika sonra geçersiz olur ve tek kullanımlıktır. Ajan kendi başına onaylayamaz."],
      ["OAuth mu, token mı kullanmalıyım?", "Tarayıcı açabilen istemcilerde OAuth yeterlidir. Tarayıcı akışı olmayan istemciler için panelde Ayarlar > Yapay zekâ ajanı erişimi bölümünden dvp_ ile başlayan bir kişisel token oluşturabilirsiniz."],
      ["Ücretsiz paketle denenebilir mi?", "Evet, ücretsiz paket kart gerektirmez; Studio ise ilk günden ücretli bir pakettir. Panelde bir proje oluşturabilir veya ajanın onayınızla oluşturmasını isteyebilirsiniz. Güncel paketler ve fiyatlar canlı katalogdadır."],
      ["Sunucu nerede listeleniyor?", "MCP kayıt defterinde com.deployvera/mcp, npm’de deployvera-mcp adıyla, Claude bağlayıcı dizininde ve GitHub’da github.com/deployvera/deployvera-mcp adresinde bulunur."],
    ],
    ctaHeading: "Önce ücretsiz bir proje oluşturun, sonra ajana bağlayın",
    ctaBody: "Hesabı kart girmeden açın, bir Git deposu bağlayın ve MCP sunucusunu Claude Code veya Cursor’a ekleyin.",
    ctaButton: "Ücretsiz başla",
  },
  en: {
    title: "Deploy from Claude Code and Cursor: MCP Server — DeployVera",
    description: "Built your app with Claude Code or Cursor? Ask the agent to put it online: it deploys, waits for the build and explains failures. Start free, no card required.",
    eyebrow: "DeployVera · Deploy from AI agents",
    heading: "Deploy from Claude Code and Cursor with the hosted MCP server",
    intro: "DeployVera runs a hosted MCP server. After you push your code, tell the agent in Claude Code or Cursor to deploy the project: it starts the deployment, waits for the build and, if it fails, explains why. Risky actions such as a rollback always wait for your approval in the browser.",
    author: "Yusuf Celal Çelik · Founder of DeployVera", reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What the agent can do", tone: "fit", items: [
        "List your projects and databases and read their state.",
        "Start a deployment of a connected project, wait up to 120 seconds for the build, and cancel a build.",
        "Read build and runtime logs and explain why a build failed.",
        "List environment variable names and write new values.",
        "With your approval, create a project from a connected Git repository in a plan you already have that has a free application slot.",
        "Give you the DNS records a custom domain needs (no approval), and attach or remove the domain once DNS is verified (with your approval) and check its status.",
      ] },
      { heading: "What the agent cannot do", tone: "limit", items: [
        "Buy or change plans, make payments, change billing or account settings, or use administrator functions.",
        "Read environment variable values; it only sees their names.",
        "Roll back, delete or overwrite an environment variable, create a project, or attach or remove a domain without your approval.",
      ] },
    ],
    stepsHeading: "Install: connect it in two minutes",
    stepsIntro: "The server URL is the same for everyone. Sign-in is browser OAuth; for clients without a browser flow you can create a personal token in the panel.",
    steps: [
      { title: "Prepare the project", body: "The agent deploys existing projects and, with your approval, can also create a new one. Ordering a plan stays in the panel; the free plan needs no card." },
      { title: "Add it to Claude Code", body: "Run this once in a terminal. The first tool call opens a browser window for sign-in.", code: `claude mcp add --transport http deployvera ${URL}` },
      { title: "Or add it to Cursor", body: `One-click install link: ${CURSOR_LINK} . To add it by hand, put this in ~/.cursor/mcp.json.`, code: CURSOR_JSON },
      { title: "Sign in and choose permissions", body: "On the DeployVera screen that opens, choose which permissions to grant: read, deploy and env (environment variables). If you prefer a token, create it in the panel under Settings > AI agent access; it starts with dvp_ and is shown only once." },
      { title: "Ask the agent to deploy", body: "For example: “deploy the api project and tell me when the build finishes.” The agent starts the deployment and follows the build." },
    ],
    transcriptHeading: "Example conversation",
    transcriptIntro: "This conversation is illustrative: the tool names are real, the project name and outputs are made up.",
    transcript: [
      ["You", "Deploy the api project and tell me when the build is done."],
      ["Agent", "[deploy] Deployment started. [get_build, wait_seconds=120] The build failed."],
      ["You", "Why did it fail?"],
      ["Agent", "[explain_build_failure, get_build_logs] At the dependency install step the lockfile does not match package.json. Update the lockfile and push again."],
      ["You", "Fixed and pushed, deploy again."],
      ["Agent", "[deploy] [get_build, wait_seconds=120] The build finished and the new version is live."],
      ["You", "The new version throws errors, go back to the previous one."],
      ["Agent", "[rollback] A rollback needs your approval. Open this link in your browser and approve it: deployvera.com/approve/… Tell me when you have."],
      ["You", "Approved."],
      ["Agent", "[rollback, with approval_id] Rolled back to the previous version."],
    ],
    notesHeading: "Safety model",
    notes: [
      "The agent always acts with the permissions of the account that signed in, and every action is checked against project ownership, as in the panel.",
      "Rollback, deleting or overwriting an environment variable, creating a project and attaching or removing a domain always need approval in the browser. Approval is given with the account password and a two-factor code, expires after 10 minutes and covers a single action.",
      "A token or login can also be set to require approval for every deploy.",
      "Requests are limited to 120 per minute. Tokens last 30, 90 or 365 days and can be revoked at any time.",
      "Still, the agent can start deployments within the granted scopes: grant only what is needed and turn on approval for every deploy on production projects.",
    ],
    sourcesLabel: "", retrieved: "", sources: [],
    related: [
      { to: "/docs/en/mcp", label: "MCP technical article" },
      { to: "/vercel-alternative", label: "Vercel alternative" },
      { to: "/netlify-alternative", label: "Netlify alternative" },
    ],
    faqHeading: "Frequently asked questions",
    faq: [
      ["Can I deploy an app from Claude Code?", "Yes. Add the DeployVera MCP server to Claude Code with one command; the agent lists your projects, starts deployments, waits for the build and reads logs. Creating a new project needs your approval in the browser."],
      ["Does it work with Cursor too?", "Yes. Use the one-click install link or add the server URL to ~/.cursor/mcp.json. Steps for VS Code and Codex are in the technical article."],
      ["Can the agent do everything in my account?", "No. Buying or changing plans, payments, billing, account settings and administrator functions are closed to the agent. Environment variable values are never shown to it. Rollback, deleting or overwriting an environment variable, creating a project and attaching or removing a domain always need your approval."],
      ["How does approval work?", "Instead of acting, the tool returns an approval link. You open it in the browser and confirm with your account password and two-factor code. The approval expires after 10 minutes and works once. The agent cannot approve by itself."],
      ["Should I use OAuth or a token?", "OAuth is enough for clients that can open a browser. For clients without a browser flow, create a personal token starting with dvp_ in the panel under Settings > AI agent access."],
      ["Can I try it on the free plan?", "Yes, the free plan needs no card; Studio is a paid plan from day one. Create a project in the panel, then connect the agent. Current plans and prices are in the live catalog."],
      ["Where is the server listed?", "In the MCP registry as com.deployvera/mcp, on npm as deployvera-mcp, in the Claude connector directory and on GitHub at github.com/deployvera/deployvera-mcp."],
    ],
    ctaHeading: "Create a free project first, then connect the agent",
    ctaBody: "Open an account without a card, connect a Git repository and add the MCP server to Claude Code or Cursor.",
    ctaButton: "Start free",
  },
};
