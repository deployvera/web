/**
 * Copy of the direct AI integration hub (tr + en). A hub only: install steps and the safety model
 * are summarized and link to /deploy-from-claude-code and the docs MCP article instead of repeating them.
 * Every claim follows docs/facts.ts (mcp object) and the docs article "mcp". Nothing is claimed
 * for clients that are not listed there; ChatGPT is deliberately not mentioned.
 */
import { alternativeSources as src } from "../docs/comparisons";
import type { GuideCopy } from "./migration-guide";

export { AI_INTEGRATION_PATHS } from "./ai-paths";

const URL = "https://mcp.deployvera.com/mcp";
const CURSOR_LINK = "https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D";
const DIRECTORY = "https://claude.ai/directory/connectors/deployvera";
const CLAUDE_CODE = `claude mcp add --transport http deployvera ${URL}`;
const VSCODE = `{
  "servers": {
    "deployvera": {
      "type": "http",
      "url": "${URL}"
    }
  }
}`;
const CODEX = `[mcp_servers.deployvera]
url = "${URL}"
bearer_token_env_var = "DEPLOYVERA_TOKEN"`;

export const aiIntegrationCopy: { tr: GuideCopy; en: GuideCopy } = {
  tr: {
    title: "Yapay Zekâ ile Deploy: Claude ve Cursor — DeployVera",
    description: "Claude Code, Cursor veya Codex’e “uygulamayı yayına al” deyin: ajan yayınlar, build’i bekler, hata olursa nedenini açıklar. Riskli işlemler onayınızı bekler.",
    eyebrow: "DeployVera · Doğrudan yapay zekâ entegrasyonu",
    heading: "Yapay zekâ ile deploy: Claude, Cursor ve VS Code’a doğrudan bağlanır",
    intro: "DeployVera’nın barındırılan, yerleşik bir MCP sunucusu var. Claude, Claude Code, Cursor, VS Code, Codex veya MCP destekleyen herhangi bir istemciyi bağlayın; ajan projelerinizi listeler, yayına alır, build’i izler ve başarısız build’in nedenini açıklar. Kurulum bir komut veya bir tıklamadır; ayrı bir köprü ya da kendi sunucunuzu çalıştırmanız gerekmez. İstemcilerin bağlantı bilgileri aşağıda, ayrıntılar ilgili rehberlerde.",
    author: "Yusuf Celal Çelik · DeployVera kurucusu", reviewed: "Son gözden geçirme", pricing: "Paketleri incele",
    blocks: [
      { heading: "Ajanın yapabilecekleri", tone: "fit", items: [
        "Projelerinizi ve veritabanlarınızı listelemek, bir projenin ayrıntısını okumak.",
        "Yayına almak (deploy), build’i izlemek, build’i iptal etmek.",
        "Build ve çalışma günlüklerini okumak; başarısız bir build’in nedenini sade bir dille açıklamak.",
        "Veritabanı günlüklerini okumak (kimlik bilgisi içermez).",
        "Ortam değişkeni adlarını listelemek, yeni değer eklemek ve güncellemek; değerler ajana geri gösterilmez.",
        "Sahip olduğunuz ve boş uygulama yuvası bulunan bir pakette bağlı bir Git deposundan proje oluşturmak (her zaman tarayıcıda onayınızla).",
        "Özel alan adı için gereken DNS kayıtlarını vermek (onay gerekmez); DNS doğrulandıktan sonra alan adını bağlamak veya kaldırmak (her zaman onayınızla) ve alan adı durumunu kontrol etmek.",
        "Önceki sürüme geri almak ve ortam değişkeni silmek: bunlar da her zaman tarayıcıda onayınızı ister.",
      ] },
      { heading: "Ajanın yapamayacakları", tone: "limit", items: [
        "Paket satın almak veya değiştirmek, ödeme yapmak, faturalamayı veya hesap ayarlarını değiştirmek (bunlar panelde kalır).",
        "Yönetici işlevlerini kullanmak.",
        "Ortam değişkenlerinin değerlerini okumak.",
        "Ajan her zaman giriş yapan hesabın veya jetonun yetkisiyle çalışır, bundan fazlasıyla değil.",
      ] },
    ],
    mapHeading: "Hangi istemci, nasıl bağlanır?",
    mapIntro: "Sunucu adresi hepsinde aynıdır: " + URL + " (Streamable HTTP). Aşağıdaki satırlar DeployVera’nın belgelediği kurulum yollarıdır.",
    mapColumns: ["İstemci", "Bağlanma yolu", "Bağlantı veya komut"],
    mapRows: [
      ["Claude (web ve masaüstü)", "Claude dizinindeki DeployVera bağlayıcısı", DIRECTORY],
      ["Claude Code", "Tek komut", CLAUDE_CODE],
      ["Cursor", "Tek tıkla kurulum bağlantısı", CURSOR_LINK],
      ["VS Code", "MCP yapılandırmasına (mcp.json) sunucu ekleme", "Aşağıdaki 3. adım"],
      ["Codex", "config.toml’a sunucu ve kişisel jeton", "Aşağıdaki 4. adım"],
      ["MCP destekleyen diğer istemciler", "Sunucu adresini Streamable HTTP olarak ekleme", URL],
    ],
    stepsHeading: "İstemcinizi bağlayın",
    stepsIntro: "İlk bağlantıda tarayıcıda oturum açıp ajana hangi yetkileri (okuma, yayınlama, ortam değişkenleri) vereceğinizi ve ne kadar süreceğini seçersiniz. CI gibi tarayıcısız ortamlar için kişisel jeton vardır (Panel > Ayarlar > AI ajan erişimi).",
    steps: [
      { title: "Claude: dizinden ekleyin", body: "Claude dizinindeki DeployVera bağlayıcısını açıp bağlayın: " + DIRECTORY },
      { title: "Claude Code: tek komut", body: "Terminalde şu komutu çalıştırın.", code: CLAUDE_CODE },
      { title: "VS Code: mcp.json", body: "VS Code MCP yapılandırmasına (mcp.json) sunucuyu ekleyin. Cursor için yukarıdaki tek tıkla kurulum bağlantısı yeterlidir.", code: VSCODE },
      { title: "Codex: config.toml ve jeton", body: "Panelden bir kişisel jeton oluşturup DEPLOYVERA_TOKEN ortam değişkenine koyun ve yapılandırmaya şunu ekleyin.", code: CODEX },
    ],
    notesHeading: "Güvenlik modeli ve ayrıntılar",
    notes: [
      "Giriş tarayıcıda yapılır; okuma, yayınlama ve ortam değişkenleri yetkilerinden hangilerini vereceğinizi siz seçersiniz. Geri alma, ortam değişkeni silme veya var olanın üzerine yazma, proje oluşturma ve alan adı bağlama veya kaldırma her zaman onay ister; isterseniz her yayın için de onay zorunlu kılabilirsiniz.",
      "Onay, tarayıcıda hesap şifresi ve iki adımlı doğrulama koduyla verilir; onay bağlantısı tek kullanımlıktır ve 10 dakika sonra geçerliliğini yitirir.",
      "Onay isteyen araçlar: `rollback`, `delete_env_var`, `create_project`, `set_domain` ve `remove_domain`. `start_domain_verification` yalnızca DNS kayıtlarını döndürür ve onay gerektirmez; `check_domain`, `list_services` ve `list_repositories` salt okunurdur. `set_env_vars`, var olan bir değişkenin üzerine yazarken de onay ister.",
      "Adım adım kurulum, örnek bir oturum ve SSS için Claude Code rehberine, teknik ayrıntı için MCP makalesine bakın;",
    ],
    sourcesLabel: "Kaynak", retrieved: "erişim",
    sources: [src.deployveraMcp],
    related: [{ to: "/tr/claude-code-ile-deploy", label: "Claude Code ile deploy rehberi" }, { to: "/docs/tr/mcp", label: "MCP teknik makalesi" }, { to: "/tr/vercel-alternatifi", label: "Vercel alternatifi" }, { to: "/tr/ucretsiz-docker-hosting", label: "Ücretsiz Docker hosting" }],
    faqHeading: "Yapay zekâ entegrasyonu hakkında sık sorulan sorular",
    faq: [
      ["Yapay zekâ ile uygulamamı nasıl yayınlarım?", "İstemcinizi (Claude, Claude Code, Cursor, VS Code, Codex veya başka bir MCP istemcisi) " + URL + " adresindeki DeployVera MCP sunucusuna bağlayın. Kodu gönderdikten sonra ajana “projeyi yayına al” demeniz yeterlidir; ajan dağıtımı başlatır, build’i izler ve sonucu bildirir."],
      ["Hangi istemciler çalışır?", "DeployVera Claude (web, masaüstü, Claude Code), Cursor, VS Code, Codex ve MCP destekleyen her istemciyle çalışacak şekilde belgelenmiştir. Burada listelenmeyen bir istemci için garanti verilmez; Streamable HTTP destekliyorsa sunucu adresini ekleyebilirsiniz."],
      ["Ajan bana sormadan bir şeyi silebilir, geri alabilir veya proje oluşturabilir mi?", "Hayır. Geri alma, ortam değişkeni silme veya var olanın üzerine yazma, proje oluşturma ve alan adı bağlama veya kaldırma her zaman tarayıcıda şifre ve iki adımlı doğrulamayla onayınızı ister. İsterseniz her yayın için de onay zorunlu kılabilirsiniz."],
      ["Ajan gizli değerlerimi görebilir mi?", "Hayır. Ajan ortam değişkenlerini ekleyip güncelleyebilir ama değerler ona geri gösterilmez; veritabanı günlükleri de kimlik bilgisi içermez."],
      ["Ajan proje oluşturabilir, alan adı bağlayabilir veya ödeme yapabilir mi?", "Proje oluşturabilir ve alan adı bağlayabilir; ikisi de her zaman tarayıcıda onayınızı ister. Proje yalnızca sahip olduğunuz ve boş uygulama yuvası bulunan bir pakette oluşturulur; ajan paket satın alamaz veya değiştiremez, ödeme yapamaz, faturalamayı ve hesap ayarlarını değiştiremez. Bunlar panelde kalır."],
      ["Ücretsiz pakette de çalışır mı?", "Evet. Yapay zekâ entegrasyonu hesabınızdaki projelerle çalışır; ücretsiz paket kart istemez, ücretli paketlerde konteyner boşta uyumaz."],
    ],
    ctaHeading: "Önce ücretsiz hesabınızı açın, sonra yapay zekânızı bağlayın.",
    ctaBody: "Kart gerekmez; hesabınızdaki projeleri ajanınız yayına alsın.",
    ctaButton: "Ücretsiz başla",
  },
  en: {
    title: "Deploy with AI: Claude and Cursor — DeployVera",
    description: "Ask Claude Code, Cursor or Codex to put your app online: the agent deploys, waits for the build and explains failures. Risky steps wait for your approval.",
    eyebrow: "DeployVera · Direct AI integration",
    heading: "Deploy with AI: connect Claude, Cursor and VS Code directly",
    intro: "DeployVera runs a native, hosted MCP server. Connect Claude, Claude Code, Cursor, VS Code, Codex or any MCP client; the agent lists your projects, deploys them, follows the build and explains why a build failed. Setup is one command or one click; there is no separate bridge or server for you to run. Connection details for each client are below; the guides have the rest.",
    author: "Yusuf Celal Çelik · Founder of DeployVera", reviewed: "Last reviewed", pricing: "See plans",
    blocks: [
      { heading: "What the agent can do", tone: "fit", items: [
        "List your projects and databases, and read a project’s details.",
        "Deploy, follow the build, and cancel a build.",
        "Read build and runtime logs, and explain in plain language why a build failed.",
        "Read database logs (they carry no credentials).",
        "List environment variable names, and add or update values; values are never shown back to the agent.",
        "Create a project from a connected Git repository in a plan you already have that has a free application slot (always with your approval in the browser).",
        "Give you the DNS records a custom domain needs (no approval), then attach or remove the domain once DNS is verified (always with your approval) and check the domain status.",
        "Roll back to the previous version and delete environment variables: these also always need your approval in the browser.",
      ] },
      { heading: "What the agent cannot do", tone: "limit", items: [
        "Buy or change plans, make payments, or change billing or account settings (these stay in the panel).",
        "Use administrator functions.",
        "Read the values of environment variables.",
        "The agent always acts with the authority of the signed-in account or token, never more.",
      ] },
    ],
    mapHeading: "Which client, and how to connect",
    mapIntro: "The server address is the same for all of them: " + URL + " (Streamable HTTP). The rows below are the setup paths DeployVera documents.",
    mapColumns: ["Client", "How to connect", "Link or command"],
    mapRows: [
      ["Claude (web and desktop)", "The DeployVera connector in the Claude directory", DIRECTORY],
      ["Claude Code", "One command", CLAUDE_CODE],
      ["Cursor", "One-click install link", CURSOR_LINK],
      ["VS Code", "Add the server to the MCP configuration (mcp.json)", "Step 3 below"],
      ["Codex", "Server and personal token in config.toml", "Step 4 below"],
      ["Any other MCP client", "Add the server address as Streamable HTTP", URL],
    ],
    stepsHeading: "Connect your client",
    stepsIntro: "On first connection you sign in in the browser and choose which permissions (read, deploy, environment variables) the agent gets and for how long. For browserless setups such as CI there is a personal token (Panel > Settings > AI agent access).",
    steps: [
      { title: "Claude: add it from the directory", body: "Open the DeployVera connector in the Claude directory and connect it: " + DIRECTORY },
      { title: "Claude Code: one command", body: "Run this in your terminal.", code: CLAUDE_CODE },
      { title: "VS Code: mcp.json", body: "Add the server to the VS Code MCP configuration (mcp.json). For Cursor, the one-click install link above is enough.", code: VSCODE },
      { title: "Codex: config.toml and a token", body: "Create a personal token in the panel, put it in the DEPLOYVERA_TOKEN environment variable and add this to the configuration.", code: CODEX },
    ],
    notesHeading: "Safety model and details",
    notes: [
      "Sign-in happens in the browser and you choose which of read, deploy and environment variables to grant. Rollbacks, deleting or overwriting environment variables, creating a project and attaching or removing a domain always need approval; you can also require approval for every deploy.",
      "Approval is given in the browser with your account password and a two-factor code; an approval link is single-use and expires after 10 minutes.",
      "Tools that need approval: `rollback`, `delete_env_var`, `create_project`, `set_domain` and `remove_domain`. `start_domain_verification` only returns the DNS records and needs no approval; `check_domain`, `list_services` and `list_repositories` are read-only. `set_env_vars` also needs approval when it overwrites an existing variable.",
      "For step-by-step setup, an example session and a FAQ see the Claude Code guide; for technical detail see the MCP article.",
    ],
    sourcesLabel: "Source", retrieved: "retrieved",
    sources: [src.deployveraMcp],
    related: [{ to: "/deploy-from-claude-code", label: "Deploy from Claude Code guide" }, { to: "/docs/en/mcp", label: "MCP technical article" }, { to: "/vercel-alternative", label: "Vercel alternative" }, { to: "/en/free-docker-hosting", label: "Free Docker hosting" }],
    faqHeading: "Frequently asked questions about the AI integration",
    faq: [
      ["How do I deploy my app with AI?", "Connect your client (Claude, Claude Code, Cursor, VS Code, Codex or another MCP client) to the DeployVera MCP server at " + URL + ". After you push your code, tell the agent to deploy the project; it starts the deployment, follows the build and reports the result."],
      ["Which clients work?", "DeployVera documents Claude (web, desktop, Claude Code), Cursor, VS Code, Codex and any MCP client. No guarantee is given for a client not listed here; if it supports Streamable HTTP you can add the server address."],
      ["Can the agent delete, roll back or create a project without asking me?", "No. Rollbacks, deleting or overwriting environment variables, creating a project and attaching or removing a domain always need your approval in the browser with your password and a two-factor code. You can also require approval for every deploy."],
      ["Can the agent see my secrets?", "No. The agent can add and update environment variables but their values are never shown back to it; database logs carry no credentials either."],
      ["Can the agent create projects, connect a domain or pay?", "It can create a project and attach a domain; both always need your approval in the browser. A project is created only in a plan you already have with a free application slot. The agent cannot buy or change plans, make payments, or change billing or account settings; those stay in the panel."],
      ["Does it work on the free plan?", "Yes. The AI integration works with the projects in your account; the free plan needs no card, and containers on paid plans do not sleep when idle."],
    ],
    ctaHeading: "Create a free account first, then connect your AI.",
    ctaBody: "No card needed; let your agent deploy the projects in your account.",
    ctaButton: "Start free",
  },
};
