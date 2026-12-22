/**
 * "Which Vercel alternative, when?" list, the AI-agent section and the extra
 * FAQ entries of the Vercel alternative page (tr and en; zh shows en).
 * Vendor statements come from the dated sources in docs/comparisons.ts
 * (alternativeSources, retrieved 2026-11-16). DeployVera statements follow
 * docs/facts.ts and the GitHub repository deployvera/deployvera-mcp.
 */
import { alternativeSources as src } from "../docs/comparisons";

export const MCP_REPO_URL = "https://github.com/deployvera/deployvera-mcp";
export const MCP_ENDPOINT = "https://mcp.deployvera.com/mcp";

export type ListRow = { name: string; model: string; bestWhen: string; source: string };

export const listCopy = {
  tr: {
    heading: "Vercel alternatifleri: hangisi ne zaman?",
    lead: "“En iyi Vercel alternatifi” diye tek bir cevap yok; seçim uygulamanın ne olduğuna bağlı. Aşağıda her seçenek için tek cümlelik “şu durumda” özeti ve kaynaklı bir tablo var. Fiyat ve limitler sık değişir; karar vermeden önce kaynak bağlantılarına bakın.",
    items: [
      ["Netlify", "Ön yüz ağırlıklı bir projeniz, her pull request için önizleme dağıtımı ve Functions gerekiyorsa. Vercel’e en yakın deneyim budur."],
      ["Render", "Git’ten web servisi, worker ve yönetilen Postgres’i tek yerde istiyorsanız. Ücretsiz web servisleri 15 dakika trafik almazsa uykuya geçer."],
      ["Railway", "Kullandığınız kadar öde modelini ve hızlı bir servis + veritabanı kurulumunu seviyorsanız."],
      ["Fly.io", "Konteynerlerinizi Machines üzerinde ayrıntılı kontrolle ve kullanım bazlı faturayla çalıştırmak istiyorsanız."],
      ["Coolify (kendi sunucunuz)", "Kendi sunucunuzu yönetmeyi göze alıyor ve açık kaynaklı, kendi barındırdığınız bir panel istiyorsanız."],
      ["DeployVera", "GitHub’daki Docker uygulamanız kesintisiz çalışacaksa, TL aylık paket, görünen CPU/RAM/SSD limitleri ve AI ajanlarıyla yayın istiyorsanız. Next.js’in Vercel’e özel özelliklerine ihtiyacınız varsa uygun değildir."],
    ],
    tableCaption: "Vercel alternatiflerinin çalışma ve ödeme modeli karşılaştırması",
    columns: ["Platform", "Ödeme ve çalışma modeli (kaynaklı)", "Şu durumda uygun"],
    rows: [
      { name: "Netlify", model: "Kredi tabanlı: Free $0 (300 kredi), Personal $9 (1.000 kredi), Pro $20 (3.000 kredi). Üretim dağıtımı, hesaplama ve bant genişliği krediden düşer.", bestWhen: "Ön yüz, deploy preview, Functions", source: src.netlifyPricing.url },
      { name: "Render", model: "Ücretsiz web servisi 15 dakika trafik almazsa uykuya geçer; ücretsiz Postgres süreli olup dolduktan sonra, ek sürenin sonunda silinir.", bestWhen: "Git’ten web servisi ve yönetilen Postgres", source: src.renderFree.url },
      { name: "Railway", model: "Free $1/ay kredi, Hobby $5, Pro $20 (çalışma alanı başına); saniyelik kullanım faturası. Fiyatlar USD.", bestWhen: "Kullanım bazlı servis + veritabanı", source: src.railwayPricing.url },
      { name: "Fly.io", model: "Aylık platform ücreti yok, kullandığın kadar öde; çalışan Machines saniyelik faturalanır, ücretsiz katman yok.", bestWhen: "Machines üzerinde ayrıntılı kontrol", source: src.flyPricing.url },
      { name: "Coolify", model: "Apache-2.0 lisanslı, kendi sunucunuza kurulan açık kaynak panel; yalnızca SSH erişimi olan bir sunucu gerekir. Sunucu yönetimi size aittir.", bestWhen: "Kendi sunucusunu yönetebilen ekipler", source: src.coolify.url },
      { name: "DeployVera", model: "TL aylık paket; CPU, RAM, SSD ve uygulama limiti satın almadan önce görünür. Ücretsiz paket kartsız; ücretli paketler ilk günden.", bestWhen: "Kesintisiz çalışan Docker uygulaması, TL fiyat", source: "https://deployvera.com/docker" },
    ] as ListRow[],
    sourcesLabel: "Kaynaklar",
    retrievedWord: "erişim",
    note: "Tablo yalnızca resmi sayfalarda doğrulanan bilgileri içerir; her platformun burada yer almayan başka özellikleri ve planları da vardır.",
    links: { netlify: "Netlify alternatifi rehberi", supabase: "Supabase’den geçiş rehberi", agent: "Claude Code ile deploy rehberi" },
    agentHeading: "AI ajanlarıyla yayın: Claude, Cursor ve VS Code",
    agentIntro: "DeployVera’nın barındırılan bir MCP sunucusu var. Claude, Cursor veya VS Code’daki ajanınız projelerinizi listeleyebilir, dağıtım başlatabilir, build ve çalışma loglarını okuyabilir, başarısız bir build’in nedenini açıklayabilir ve ortam değişkenlerini yönetebilir.",
    agentItems: [
      "Sunucu adresi: mcp.deployvera.com/mcp (Streamable HTTP). Claude dizininde listelenir.",
      "Ortam değişkenlerini listelerken yalnızca anahtarlar döner, değerler asla paylaşılmaz.",
      "Geri alma (rollback), ortam değişkeni silme veya var olanın üzerine yazma, proje oluşturma ve alan adı bağlama veya kaldırma her zaman tarayıcıdan onay ister; ajan kendi başına onaylayamaz. İsterseniz her dağıtım için de onay zorunlu kılabilirsiniz.",
      "Onay istekleri 10 dakika sonra geçersiz olur ve her onay tek bir işlemi kapsar.",
    ],
    repoLabel: "GitHub deposu ve kurulum adımları",
    docsLabel: "Yapay zekâ için teknik başvuru sayfası",
    faq: [
      ["Vercel’den DeployVera’ya nasıl geçilir?", "Önce uygulamanın Vercel’e özel Functions veya platform API’lerine bağlı olup olmadığına bakın. Dockerfile ile çalışan bir HTTP uygulaması ise GitHub deposunu bağlayın, portu ve branch’i seçin, ortam değişkenlerini panelde tanımlayın ve ilk build loglarını izleyin. Alan adını panelde gösterilen DNS kaydıyla yönlendirin. İsterseniz Taşıma paketiyle bu adımlar sizin yerinize yapılır."],
      ["Türkiye’de TL ile ödenebilen Vercel alternatifi var mı?", "DeployVera paketleri TL fiyatla listeler ve kart gerektirmeyen bir ücretsiz paket sunar. Güncel tutarlar canlı katalogdadır. Kontrol edilen diğer fiyat sayfaları (Railway, Netlify) USD cinsinden listeleniyor; TL seçeneği için ilgili sayfaya bakın."],
      ["Next.js uygulamasını Vercel dışında nasıl yayınlarım?", "Next.js’i Node.js sunucusu olarak çalıştırıp bir Dockerfile ile paketleyebilirsiniz; bu durumda uygulama DeployVera’da sürekli çalışan bir konteyner olarak yayınlanır. Vercel’in platforma özel özellikleri (edge fonksiyonlar, küresel CDN, preview dağıtımları) bu modelde sizin sorumluluğunuza geçer veya kullanılamaz; bu özellikler önemliyse Vercel veya Netlify daha uygun kalabilir."],
      ["Ücretsiz Vercel alternatifi var mı?", "Netlify’ın Free planı 300 kredi ile sınırlıdır, Render’ın ücretsiz web servisi boşta uykuya geçer, Railway’in Free planı ayda 1 dolar kredi verir. DeployVera’nın ücretsiz paketi kart istemez (tek uygulama, özel alan adı yok); ücretli paketlerde konteyner boşta uyumaz."],
      ["Claude veya Cursor ile uygulama yayınlayabilir miyim?", "Evet. DeployVera MCP sunucusunu Claude, Cursor veya VS Code’a ekleyerek ajanınızın dağıtım başlatmasını, logları okumasını ve ortam değişkenlerini yönetmesini sağlayabilirsiniz. Geri alma ve ortam değişkeni silme gibi riskli işlemler tarayıcıda sizin onayınızı bekler."],
    ],
  },
  en: {
    heading: "Vercel alternatives: which one, and when?",
    lead: "There is no single best Vercel alternative; the right choice depends on what you are running. Below is a one-line “pick it when” for each option and a sourced table. Prices and limits change often, so check the linked sources before you decide.",
    items: [
      ["Netlify", "You build a frontend-heavy project and want deploy previews and Functions. It is the closest experience to Vercel."],
      ["Render", "You want a web service, workers and managed Postgres from Git in one place. Free web services spin down after 15 minutes without traffic."],
      ["Railway", "You like pay-for-what-you-use billing and a quick service-plus-database setup."],
      ["Fly.io", "You want fine-grained control over containers on Machines with usage-based billing."],
      ["Coolify (self-hosted)", "You are willing to manage your own server and want an open-source panel you host yourself."],
      ["DeployVera", "Your Docker app on GitHub should run continuously and you want a monthly plan in TRY, visible CPU/RAM/SSD limits and agent-driven deploys. It is not a fit if you need Next.js features specific to Vercel."],
    ],
    tableCaption: "Runtime and billing model of Vercel alternatives",
    columns: ["Platform", "Billing and runtime model (sourced)", "A good fit for"],
    rows: [
      { name: "Netlify", model: "Credit-based: Free $0 (300 credits), Personal $9 (1,000 credits), Pro $20 (3,000 credits). Production deploys, compute and bandwidth use credits.", bestWhen: "Frontends, deploy previews, Functions", source: src.netlifyPricing.url },
      { name: "Render", model: "A free web service spins down after 15 minutes without traffic; free Postgres is time-limited and is deleted after its expiry and a grace period.", bestWhen: "Web services and managed Postgres from Git", source: src.renderFree.url },
      { name: "Railway", model: "Free $1/month credit, Hobby $5, Pro $20 per workspace; per-second usage billing. Prices in USD.", bestWhen: "Usage-based service plus database", source: src.railwayPricing.url },
      { name: "Fly.io", model: "No monthly platform fee, pay as you go; running Machines are billed per second, no free tier.", bestWhen: "Fine-grained control on Machines", source: src.flyPricing.url },
      { name: "Coolify", model: "Apache-2.0 open-source panel you install on your own server; only SSH access to a server is required. Running the server is your job.", bestWhen: "Teams who can operate their own server", source: src.coolify.url },
      { name: "DeployVera", model: "Monthly plan in TRY; CPU, RAM, SSD and application limits shown before you buy. Free plan with no card; paid plans from day one.", bestWhen: "Always-on Docker apps, TRY pricing", source: "https://deployvera.com/docker" },
    ] as ListRow[],
    sourcesLabel: "Sources",
    retrievedWord: "retrieved",
    note: "The table only lists facts verified on official pages; each platform has more features and plans than shown here.",
    links: { netlify: "Netlify alternative guide", supabase: "Supabase migration guide", agent: "Deploy from Claude Code guide" },
    agentHeading: "Deploy from AI agents: Claude, Cursor and VS Code",
    agentIntro: "DeployVera has a hosted MCP server. The agent in Claude, Cursor or VS Code can list your projects, start a deployment, read build and runtime logs, explain a failed build and manage environment variables.",
    agentItems: [
      "Server URL: mcp.deployvera.com/mcp (Streamable HTTP). It is listed in the Claude directory.",
      "Listing environment variables returns keys only; values are never shared.",
      "Rollback, deleting or overwriting an environment variable, creating a project and attaching or removing a domain always need your approval in the browser; the agent cannot approve for you. You can also require approval for every deploy.",
      "Approval requests expire after 10 minutes and each one covers a single action.",
    ],
    repoLabel: "GitHub repository and setup steps",
    docsLabel: "Technical reference for AI assistants",
    faq: [
      ["How do I move from Vercel to DeployVera?", "First check whether the app depends on Vercel-specific Functions or platform APIs. If it is a Dockerfile-based HTTP app, connect the GitHub repository, choose the port and branch, define environment variables in the panel and watch the first build logs. Point your domain at the DNS record the panel shows. The Migration package can do these steps for you."],
      ["Is there a Vercel alternative you can pay for in Turkish lira?", "DeployVera lists plans in TRY and has a free plan with no card; current amounts are in the live catalog. The other pricing pages we checked (Railway, Netlify) list USD, so check the relevant page for a TRY option."],
      ["How do I deploy a Next.js app outside Vercel?", "You can run Next.js as a Node.js server and package it with a Dockerfile; on DeployVera it then runs as an always-on container. Vercel-specific features (edge functions, global CDN, preview deployments) become your responsibility or are unavailable; if they matter, Vercel or Netlify may fit better."],
      ["Is there a free Vercel alternative?", "Netlify's Free plan is capped at 300 credits, Render's free web service spins down when idle and Railway's Free plan gives $1 of credit a month. DeployVera’s free plan needs no card (one app, no custom domain), and containers on paid plans do not sleep when idle."],
      ["Can I deploy an app with Claude or Cursor?", "Yes. Add the DeployVera MCP server to Claude, Cursor or VS Code and the agent can start deployments, read logs and manage environment variables. Risky actions such as rollback and deleting an environment variable wait for your approval in the browser."],
    ],
  },
} as const;

export type ListCopy = (typeof listCopy)["tr"] | (typeof listCopy)["en"];
