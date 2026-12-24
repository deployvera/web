/**
 * Simplified Chinese (zh-CN) copy for the pages that exist in Turkish and
 * English: Netlify and Supabase guides, the Claude Code / MCP guide, the extra
 * Vercel-page sections and the MCP docs article. Facts, numbers, URLs, code and
 * source references are identical to the English copy.
 */
import { alternativeSources as src } from "../docs/comparisons";
import { documentation } from "../docs/content";
import type { DocPage } from "../docs/content";
import type { GuideCopy } from "./migration-guide";
import type { DecisionCopy } from "./vercel-decision";
import type { ListCopy, ListRow } from "./vercel-list";

const AUTHOR = "Yusuf Celal Çelik · DeployVera 创始人";

const TOML = `[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`;

const MCP_URL = "https://mcp.deployvera.com/mcp";
const CURSOR_LINK = "https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D";
const CURSOR_JSON = `{
  "mcpServers": {
    "deployvera": { "url": "${MCP_URL}" }
  }
}`;

const netlify: GuideCopy = {
  title: "Netlify 替代方案：从 Netlify 迁移到 DeployVera — DeployVera",
  description: "在找 Netlify 替代方案？了解何时 Netlify 更合适、何时适合 DeployVera，以及如何迁移 netlify.toml 中的构建命令、发布目录、重定向和环境变量。",
  eyebrow: "DeployVera PaaS · Netlify 替代方案",
  heading: "Netlify 替代方案：何时选择 DeployVera，何时继续用 Netlify",
  intro: "Netlify 是一个成熟的前端项目平台。DeployVera 则从 GitHub 部署 Docker 或静态应用，按固定月付套餐计费。本页说明两者各自适合的场景，以及 netlify.toml 中的设置在 DeployVera 上对应到哪里。",
  author: AUTHOR, reviewed: "最后审阅", pricing: "查看套餐",
  blocks: [
    { heading: "Netlify 可能更合适", tone: "fit", items: [
      "你的项目以前端为主，希望每次改动都有预览部署；Netlify 免费套餐包含不限数量的部署预览。",
      "你在使用 Functions、全球 CDN、Blob 存储或 Netlify Database 等平台功能。",
      "团队的工作流依赖 Netlify 的预览和部署上下文。",
    ] },
    { heading: "DeployVera 可能更合适", tone: "fit", items: [
      "你的应用是基于 Dockerfile 的 API 或 Web 应用，需要持续运行。",
      "希望以 TRY 计价的月费，并在购买前就看到 CPU、内存、SSD 和应用数量限制。",
      "希望用免费套餐发布静态站点或 SPA，无需银行卡。",
      "希望在应用旁边使用托管的 PostgreSQL、MySQL、MongoDB 或 Redis。",
      "希望通过 Claude 或 Cursor 等 AI 智能体管理部署。",
    ] },
    { heading: "DeployVera 不提供的功能", tone: "limit", items: [
      "没有按 Pull Request 生成的预览部署，没有 Serverless 或边缘函数，也没有全球 CDN。",
      "不会读取 netlify.toml 中的重定向和响应头规则。",
      "没有与 Netlify Forms、Identity 等平台服务对应的功能。",
      "定时备份适用于 PostgreSQL、MySQL 和 MongoDB，下载和从文件恢复仅限 PostgreSQL。",
    ] },
  ],
  mapHeading: "netlify.toml 中的设置在 DeployVera 上对应什么？",
  mapIntro: "示例是一份典型的 Vite SPA netlify.toml，下表逐项说明对应关系。",
  mapColumns: ["netlify.toml", "在 DeployVera 上", "说明"],
  mapRows: [
    ["[build] command", "面板中的构建命令，或 Dockerfile", "构建命令和启动命令在技术设置中配置。"],
    ["[build] publish", "静态前端 / SPA 的发布目录", "不接受将仓库根目录作为发布目录；请使用 dist 这样的子目录。"],
    ["[[redirects]]", "内置的 SPA 回退；其余规则用 Dockerfile", "静态模式下，未知路径会回退到 index.html。需要 301 等规则时，请使用带 Nginx 的 Dockerfile。"],
    ["[build.environment]", "面板中的环境变量", "不要把密钥放进代码仓库，请在面板中填写。"],
    ["[context.*]", "没有直接对应的功能", "一个应用只跟随其所连接分支的推送。如需预发布环境，可以另建一个应用（它会占用自己的应用名额）。"],
  ],
  stepsHeading: "从 Netlify 迁移到 DeployVera 的步骤",
  stepsIntro: "示例是用 Vite 构建的 SPA。如果是带 Dockerfile 的服务端应用，请在第 2 步选择 Dockerfile 方式。",
  steps: [
    { title: "阅读你的 netlify.toml", body: "记下构建命令、发布目录、重定向规则和环境变量。", code: TOML },
    { title: "连接仓库并选择构建方式", body: "连接 GitHub，选择仓库和分支。静态站点或 SPA 请保持自动构建方式，启用“静态前端 / SPA”，并将发布目录设为 /dist；端口会自动设为 80。服务端应用请选择 Dockerfile 方式，并确保应用监听 0.0.0.0 和你设置的端口。" },
    { title: "填写构建命令和启动命令", body: "把 netlify.toml 中的 command 值填入面板技术设置里的构建命令。如果需要指定版本（例如 NODE_VERSION），请在同一设置组中选择运行时版本。" },
    { title: "在面板中添加环境变量", body: "把保存在 Netlify 界面或 [build.environment] 中的值，作为环境变量添加到 DeployVera 面板。对于需要在构建时注入浏览器端的变量（例如以 VITE_ 开头的变量），请在构建之前设置好值。" },
    { title: "调整重定向规则", body: "SPA 无需额外配置：未知路径会回退到 index.html。如果需要真实的 404 或 301，请使用 Dockerfile 方式，把自己的 Nginx 配置复制到镜像中。如果使用了 Functions，请把它们改为一个持续运行的 Node.js 服务。" },
    { title: "部署、测试，然后切换域名", body: "查看首次部署的构建日志，并在临时地址上打开首页和子页面，包括在子页面上刷新。确认正常后，添加你的域名，按面板显示的内容设置 DNS 记录，并检查 HTTPS。在 DNS 切换完成之前，请保留 Netlify 站点。" },
  ],
  notesHeading: "来源与说明",
  notes: [
    "Netlify 免费套餐为 $0，含 300 积分；Personal 为 $9（1,000 积分），Pro 为 $20（3,000 积分）。生产部署、计算和带宽都会消耗积分。当前情况请查看官方定价页面。",
    "netlify.toml 可以定义 [build] 的 command 和 publish、[[redirects]]、[context] 以及环境变量；其中上下文和重定向是 Netlify 专有的。",
  ],
  sourcesLabel: "来源", retrieved: "访问日期",
  sources: [src.netlifyPricing, src.netlifyToml],
  related: [{ to: "/zh/vercel-alternative", label: "Vercel 替代方案" }, { to: "/zh/supabase-migration", label: "从 Supabase 迁移" }, { to: "/docs/en/static-html", label: "部署纯 HTML 站点" }, { to: "/zh/deploy-from-claude-code", label: "用 Claude Code 部署" }],
  faqHeading: "关于从 Netlify 迁移的常见问题",
  faq: [
    ["可以把 Netlify 上的静态站点迁移到 DeployVera 吗？", "可以。启用“静态前端 / SPA”后，构建输出目录由 Nginx 提供服务。不接受仓库根目录作为发布目录，请选择 dist 或 public 这样的子目录。"],
    ["netlify.toml 里的重定向规则会生效吗？", "DeployVera 不读取 netlify.toml。对 SPA 来说，未知路径本来就会回退到 index.html。其他重定向和响应头规则，请通过 Dockerfile 添加 Nginx 配置，或在应用代码中实现。"],
    ["Netlify Functions 能在 DeployVera 上运行吗？", "不能。DeployVera 不支持 Serverless 或边缘函数。你可以把函数改写成持续运行的 HTTP 应用，再通过 Dockerfile 部署。"],
    ["免费套餐够用吗？", "DeployVera 的免费套餐无需银行卡（单个应用，无自定义域名）。对于小型静态站点或演示项目可能够用；具体限制请见实时目录。Studio 从第一天起付费。"],
    ["可以用土耳其里拉付款吗？", "DeployVera 以 TRY 列出套餐价格。Netlify 的定价页面以美元显示金额。"],
  ],
  ctaHeading: "先用免费套餐试一试。",
  ctaBody: "无需关闭 Netlify 站点，就能在 DeployVera 上发布一份并行副本；确认一切正常后再切换域名。",
  ctaButton: "创建免费账户",
};

const supabase: GuideCopy = {
  title: "从 Supabase 迁移：将应用和 Postgres 迁移到 DeployVera — DeployVera",
  description: "从 Supabase 迁移到 DeployVera 的指南：如何迁移应用、如何用 pg_dump 迁移 Postgres 数据，以及哪些服务应继续留在 Supabase（Auth、Storage、Realtime）。",
  eyebrow: "DeployVera PaaS · 从 Supabase 迁移",
  heading: "从 Supabase 迁移到 DeployVera",
  intro: "Supabase 是一组服务：Postgres、Auth、Storage、Realtime 和 Edge Functions。DeployVera 并不能全部替代它们，它提供的是应用的 Docker 运行环境和托管 PostgreSQL。本指南会区分哪些可以迁移，哪些更适合留在 Supabase。",
  author: AUTHOR, reviewed: "最后审阅", pricing: "查看套餐",
  blocks: [
    { heading: "可以迁移到 DeployVera 的部分", tone: "fit", items: [
      "应用本身：API、Web 应用或 worker，使用 Dockerfile 或自动构建。",
      "只当作普通 Postgres 使用的数据库：通过 pg_dump / pg_restore 或 psql 迁移结构和数据。",
      "环境变量、域名和 HTTPS。",
      "PostgreSQL 在面板中可下载备份并从文件恢复。",
    ] },
    { heading: "DeployVera 无法替代的部分", tone: "limit", items: [
      "Supabase Auth（用户会话、登录提供方）：DeployVera 上没有对应功能。",
      "Supabase Storage：DeployVera 没有文件存储服务；Supabase 上的对象需要另行迁移。",
      "Realtime 和 Edge Functions：没有对应功能。",
    ] },
  ],
  mapHeading: "两条路径：该选哪一条？",
  mapIntro: "对大多数项目来说，风险最低的做法是只迁移应用，继续沿用现有的 Supabase。",
  mapColumns: ["使用情况", "建议路径", "原因"],
  mapRows: [
    ["你在使用 Auth、Storage 或 Realtime", "应用放在 DeployVera，Supabase 保持不变", "这些服务在 DeployVera 上没有对应功能。应用继续通过 Supabase 自己的地址连接它。"],
    ["你只把 Supabase 当作普通 Postgres 使用", "把应用和数据库都迁移到 DeployVera", "所有数据都可以用 pg_dump 迁移；应用和数据库运行在同一个私有网络中。"],
    ["你的行级安全（RLS）策略使用了 auth.uid()", "不要迁移数据库", "这些策略依赖 Supabase Auth 的 schema，离开它就无法工作。"],
  ],
  stepsHeading: "迁移步骤",
  stepsIntro: "第 1–3 步适用于两条路径。第 4–7 步仅在同时迁移 Postgres 数据时需要。",
  steps: [
    { title: "让应用可以用 Docker 部署", body: "确保应用能用生产环境的启动命令运行，并在 0.0.0.0 上监听 PORT 环境变量指定的端口。添加 Dockerfile，或使用受支持的自动构建方式。" },
    { title: "连接 GitHub 仓库并部署", body: "在面板中选择仓库和分支，填写端口，设置环境变量（包括 Supabase 的 URL 和密钥，不要放进代码仓库），并查看构建日志。如果你在使用 Auth、Storage 或 Realtime，到这里就可以停下：应用运行在 DeployVera，Supabase 保持原样。" },
    { title: "如果同时迁移 Postgres，请先停止写入", body: "导出数据期间数据不能发生变化。请安排一个维护窗口，并让旧应用保持只读或关闭。在确认迁移成功之前，不要删除 Supabase 项目。" },
    { title: "从 Supabase 导出数据库", body: "使用 Supabase 的直连连接字符串；如果你的网络不支持 IPv6，可以使用 Supabase 的会话池（session pooler）连接字符串。若只想导出自己的 schema，请排除 auth、storage 等由 Supabase 管理的 schema。", code: "pg_dump \"$SUPABASE_DB_URL\" \\\n  --format=custom --no-owner --no-privileges \\\n  --schema=public --file=app.dump" },
    { title: "在 DeployVera 上创建 PostgreSQL", body: "在面板的“数据库”页面，为应用所属的服务创建 PostgreSQL。在面板中获取数据库的私有端点和凭据。每个服务最多可建 3 个托管数据库；请以面板显示的限制为准。" },
    { title: "导入导出文件", body: "不要假定私有端点可以从互联网访问。如果有直连的网络路径，请使用 pg_restore；否则请提交支持工单，请求运维人员协助导入（迁移服务包含一个数据库）。像 Supabase 控制台备份这样的纯 SQL 导出文件，也可以用 psql -f 加载。Supabase 专有的扩展不会自动带过来；请向支持团队确认哪些扩展可用。", code: "pg_restore --no-owner --no-privileges \\\n  --dbname \"$DATABASE_URL\" app.dump" },
    { title: "切换 DATABASE_URL 并验证", body: "在应用的运行时环境中，将 DATABASE_URL 替换为 DeployVera 数据库的地址并重新部署。将行数、关键查询和应用日志与旧数据库进行对比。在一切验证完成之前，请保留 Supabase 项目。" },
  ],
  notesHeading: "需要了解的事项",
  notes: [
    "Supabase 控制台的备份包含所有 schema 的 CREATE 命令，因此加载到新项目时出现“already exists”错误是正常的。Edge Functions、Auth 设置、Realtime 设置、扩展和只读副本不会包含在该备份中；对于 Storage，备份里只有文件元数据，对象本身需要另行迁移。",
    "DeployVera 面板中，PostgreSQL 支持每日定时备份、即时下载备份和从文件恢复；任意一份定时备份都可以在面板中恢复。对于关键数据，仍请另外制定独立的备份策略。",
    "pg_dump 和 pg_restore 是标准的 PostgreSQL 工具；请根据你的 schema 调整选项。",
  ],
  sourcesLabel: "来源", retrieved: "访问日期",
  sources: [src.supabaseRestore],
  related: [{ to: "/zh/vercel-alternative", label: "Vercel 替代方案" }, { to: "/zh/netlify-alternative", label: "Netlify 替代方案" }, { to: "/docs/en/backups", label: "备份与导出" }, { to: "/docs/en/plans-and-databases", label: "套餐与 PostgreSQL" }],
  faqHeading: "关于从 Supabase 迁移的常见问题",
  faq: [
    ["DeployVera 能替代 Supabase 吗？", "不能。Supabase 是 Postgres、Auth、Storage、Realtime 和 Edge Functions 的组合。DeployVera 提供的是应用运行环境和托管 PostgreSQL。你可以继续使用 Supabase 的 Auth、Storage 和 Realtime。"],
    ["可以只把应用迁移到 DeployVera，Supabase 保持不变吗？", "可以。应用通过 Supabase 自己的地址连接它；把 Supabase 的 URL 和密钥设置为环境变量即可，不必迁移数据库。"],
    ["如何迁移 Postgres 数据？", "用 pg_dump 从 Supabase 导出，再用 pg_restore 加载到你在 DeployVera 上创建的 PostgreSQL 中。由于私有端点可能无法从互联网访问，导入通常需要在支持团队的协助下完成。"],
    ["Supabase Auth 的用户会一起迁移吗？", "不会。用户会话和 Auth schema 不会迁移到 DeployVera。如果你在使用 Auth，请继续使用 Supabase。"],
    ["数据库有 SLA 吗？", "没有。不提供 SLA。"],
  ],
  ctaHeading: "先用免费套餐试一试应用。",
  ctaBody: "不动 Supabase，先在 DeployVera 上发布应用；数据库之后再决定。",
  ctaButton: "创建免费账户",
};

const claudeCode: GuideCopy = {
  title: "用 Claude Code 部署：Cursor 与 DeployVera MCP 服务器 — DeployVera",
  description: "在 Claude Code 或 Cursor 中部署应用：一条命令安装 MCP，智能体会等待构建完成并解释失败原因，回退操作需在浏览器中批准。免费开始，无需银行卡。",
  eyebrow: "DeployVera · 通过 AI 智能体部署",
  heading: "用托管的 MCP 服务器在 Claude Code 和 Cursor 中部署",
  intro: "DeployVera 提供托管的 MCP 服务器。推送代码之后，只需在 Claude Code 或 Cursor 中让智能体部署项目：它会启动部署、等待构建完成，如果构建失败还会解释原因。回退等有风险的操作，始终需要你在浏览器中批准。",
  author: AUTHOR, reviewed: "最后审阅", pricing: "查看套餐",
  blocks: [
    { heading: "智能体可以做什么", tone: "fit", items: [
      "列出你的项目和数据库，并读取它们的状态。",
      "启动已连接项目的部署，最多等待 120 秒让构建完成，也可以取消构建。",
      "读取构建日志和运行日志，并解释构建失败的原因。",
      "列出环境变量的名称，并写入新的值。",
      "经你批准后，用已连接的 Git 仓库，在你已有且有空闲应用名额的套餐中创建项目。",
      "告诉你自定义域名所需的 DNS 记录（无需批准），并在 DNS 验证通过后绑定或移除该域名（需经你批准），还可以检查域名状态。",
    ] },
    { heading: "智能体不能做什么", tone: "limit", items: [
      "购买或更改套餐、付款、更改账单或账户设置，或使用管理员功能。",
      "读取环境变量的值；它只能看到变量名称。",
      "未经你批准就回退版本、删除或覆盖环境变量、创建项目，或绑定、移除域名。",
    ] },
  ],
  stepsHeading: "安装：两分钟完成连接",
  stepsIntro: "所有人的服务器地址都相同。登录方式为浏览器 OAuth；对于没有浏览器登录流程的客户端，可以在面板中创建个人令牌。",
  steps: [
    { title: "准备项目", body: "智能体部署的是已有项目，经你批准后也可以创建新项目。订购套餐仍在面板中完成；免费套餐无需银行卡。" },
    { title: "添加到 Claude Code", body: "在终端中运行一次下面的命令。首次调用工具时会打开浏览器窗口供你登录。", code: `claude mcp add --transport http deployvera ${MCP_URL}` },
    { title: "或者添加到 Cursor", body: `一键安装链接：${CURSOR_LINK} 。如果想手动添加，请将下面的内容放入 ~/.cursor/mcp.json。`, code: CURSOR_JSON },
    { title: "登录并选择权限", body: "在打开的 DeployVera 页面上，选择要授予的权限：read、deploy 和 env（环境变量）。如果你更想使用令牌，请在面板的“设置 > AI 智能体访问”中创建；令牌以 dvp_ 开头，只显示一次。" },
    { title: "让智能体部署", body: "例如：“部署 api 项目，构建完成后告诉我。”智能体会启动部署并跟踪构建过程。" },
  ],
  transcriptHeading: "对话示例",
  transcriptIntro: "这段对话仅作示意：工具名称是真实的，项目名称和输出内容是虚构的。",
  transcript: [
    ["你", "部署 api 项目，构建完成后告诉我。"],
    ["智能体", "[deploy] 部署已启动。[get_build, wait_seconds=120] 构建失败。"],
    ["你", "为什么失败了？"],
    ["智能体", "[explain_build_failure, get_build_logs] 在安装依赖这一步，锁文件与 package.json 不一致。请更新锁文件后重新推送。"],
    ["你", "已修复并推送，再部署一次。"],
    ["智能体", "[deploy] [get_build, wait_seconds=120] 构建完成，新版本已上线。"],
    ["你", "新版本报错，回退到上一个版本。"],
    ["智能体", "[rollback] 回退需要你的批准。请在浏览器中打开这个链接并批准：deployvera.com/approve/…… 批准后告诉我。"],
    ["你", "已批准。"],
    ["智能体", "[rollback, with approval_id] 已回退到上一个版本。"],
  ],
  notesHeading: "安全模型",
  notes: [
    "智能体始终以登录账户的权限执行操作，并且与面板一样，每个操作都会根据项目归属进行校验。",
    "回退、删除或覆盖环境变量、创建项目以及绑定或移除域名，始终需要在浏览器中批准。批准需要使用账户密码和双重验证码，10 分钟后失效，且只对单次操作有效。",
    "也可以为某个令牌或登录设置：每次部署都需要批准。",
    "请求限制为每分钟 120 次。令牌的有效期为 30、90 或 365 天，并且可以随时撤销。",
    "尽管如此，智能体仍可在已授予的权限范围内启动部署：只授予必要的权限，并为生产项目开启每次部署都需批准的选项。",
  ],
  sourcesLabel: "", retrieved: "", sources: [],
  related: [
    { to: "/docs/zh/mcp", label: "MCP 技术文章" },
    { to: "/zh/vercel-alternative", label: "Vercel 替代方案" },
    { to: "/zh/netlify-alternative", label: "Netlify 替代方案" },
  ],
  faqHeading: "常见问题",
  faq: [
    ["可以在 Claude Code 中部署应用吗？", "可以。用一条命令把 DeployVera MCP 服务器添加到 Claude Code，智能体就能列出你的项目、启动部署、等待构建并读取日志。创建新项目需要你在浏览器中批准。"],
    ["也能在 Cursor 中使用吗？", "可以。使用一键安装链接，或把服务器地址添加到 ~/.cursor/mcp.json。VS Code 和 Codex 的配置步骤见技术文章。"],
    ["智能体能操作我账户里的所有内容吗？", "不能。购买或更改套餐、付款、账单、账户设置和管理员功能都不对智能体开放。环境变量的值也绝不会显示给它。回退、删除或覆盖环境变量、创建项目以及绑定或移除域名，始终需要你的批准。"],
    ["批准是如何运作的？", "工具不会直接执行，而是返回一个批准链接。你在浏览器中打开它，并用账户密码和双重验证码确认。批准 10 分钟后失效，且只能使用一次。智能体无法自行批准。"],
    ["应该用 OAuth 还是令牌？", "能打开浏览器的客户端使用 OAuth 即可。没有浏览器登录流程的客户端，请在面板的“设置 > AI 智能体访问”中创建以 dvp_ 开头的个人令牌。"],
    ["可以在免费套餐上使用吗？", "可以，免费套餐无需银行卡；Studio 从第一天起付费。请先在面板中创建项目，再连接智能体。当前套餐和价格见实时目录。"],
    ["这个服务器在哪里可以找到？", "在 MCP 注册表中为 com.deployvera/mcp，在 npm 上为 deployvera-mcp，也在 Claude 连接器目录中，以及 GitHub 的 github.com/deployvera/deployvera-mcp。"],
  ],
  ctaHeading: "先创建一个免费项目，再连接智能体",
  ctaBody: "无需银行卡即可注册账户，连接 Git 仓库，然后把 MCP 服务器添加到 Claude Code 或 Cursor。",
  ctaButton: "免费开始",
};

const decision = {
  heading: "选择 DeployVera 还是 Vercel",
  chooseDeployvera: { heading: "这些情况适合选择 DeployVera", items: [
    "你的应用是基于 Dockerfile 的 API、网站或 worker，需要持续运行，不希望出现空闲休眠；",
    "你想要固定的月付套餐，并能看到明确的 CPU、内存和磁盘；",
    "你想在应用旁边使用托管的 PostgreSQL、MySQL、MongoDB 或 Redis；",
    "你想免费开始，无需银行卡。",
  ] },
  chooseVercel: { heading: "这些情况适合选择 Vercel", items: [
    "你基于 Next.js 开发，并使用它的平台功能；",
    "你需要 Serverless 或边缘函数、全球 CDN，或者在较大团队中使用预览部署。",
  ] },
  ourLimits: { heading: "DeployVera 的限制", items: [
    "",
    "定时备份适用于 PostgreSQL、MySQL 和 MongoDB，下载和从文件恢复仅限 PostgreSQL；",
    "Docker Compose 文件不会原样运行；",
    "不提供 SLA 承诺。",
  ] },
  verifiedHeading: "我们核实过的 Vercel 信息",
  verifiedItems: [
    "Vercel 的 Docker 容器运行时和 Daemons 在所有套餐中均为测试版。",
    "HTTP 容器应用以函数形式运行在 Fluid compute 上，空闲时缩容到零（生产环境中为 5 分钟后）。",
    "Daemons 仅在生产环境中提供常驻 worker：不支持自动扩缩容，没有入站 HTTP/TCP，也没有持久化的本地磁盘。",
    "Hobby 套餐仅限非商业的个人用途。",
  ],
  sourcesLabel: "来源",
  retrieved: "访问日期",
  publisherUpdated: "Vercel 最后更新",
  reviewedNote: "Vercel 会调整其产品；决定前请查看其最新官方文档。",
  faqHeading: "决定前的简短解答",
  faq: [
    ["有免费套餐吗？", "有。有一个受限的免费套餐（单个应用，无自定义域名），无需银行卡。入门付费套餐 Studio 从第一天起付费，按月或按年计费。"],
    ["应用空闲时会休眠吗？", "不会。容器持续运行，不使用自动空闲休眠和缩容到零，因此 worker 或 API 在请求间隙也保持在线。"],
    ["可以直接运行我的 docker-compose.yml 吗？", "不可以。Compose 文件不会原样运行。需要把项目拆分为多个独立的应用和托管数据库；迁移指南以及无需上传、在浏览器中运行的免费 Compose 检查工具会说明每个服务如何对应。"],
    ["提供哪些数据库？", "托管的 PostgreSQL、MySQL、MongoDB 和 Redis，且数据库配额与应用配额分开计算。Redis 不保证数据持久化到磁盘，请用于缓存、会话和可重建的队列。"],
    ["备份是如何运作的？", "PostgreSQL、MySQL 和 MongoDB 每天自动备份，无法关闭（服务器上保留最近 7 份，暂不提供异地副本）；PostgreSQL 另支持即时下载备份和从文件恢复。任意一份定时备份都可以在面板中恢复。"],
    ["DeployVera 如何定价？", "套餐是固定的月付套餐，会列明 CPU、内存、SSD 存储和应用数量限制。当前价格见套餐页面上的实时目录。"],
  ],
} as const;

const listRows: ListRow[] = [
  { name: "Netlify", model: "基于积分：Free $0（300 积分）、Personal $9（1,000 积分）、Pro $20（3,000 积分）。生产部署、计算和带宽会消耗积分。", bestWhen: "前端、部署预览、Functions", source: src.netlifyPricing.url },
  { name: "Render", model: "免费 Web 服务在 15 分钟无流量后会休眠；免费 Postgres 有时间限制，到期并经过宽限期后会被删除。", bestWhen: "从 Git 部署 Web 服务和托管 Postgres", source: src.renderFree.url },
  { name: "Railway", model: "Free 每月 $1 额度，Hobby $5，Pro $20（按工作区计）；按秒的用量计费。价格以美元计。", bestWhen: "按用量计费的服务加数据库", source: src.railwayPricing.url },
  { name: "Fly.io", model: "没有月度平台费用，按量付费；运行中的 Machines 按秒计费，没有免费层。", bestWhen: "在 Machines 上进行精细控制", source: src.flyPricing.url },
  { name: "Coolify", model: "Apache-2.0 许可的开源面板，安装在你自己的服务器上；只需要一台可通过 SSH 访问的服务器。服务器的运维由你自己负责。", bestWhen: "能够自行运维服务器的团队", source: src.coolify.url },
  { name: "DeployVera", model: "以 TRY 计价的月付套餐；购买前即可看到 CPU、内存、SSD 和应用数量限制。免费套餐无需银行卡；付费套餐从第一天起计费。", bestWhen: "持续运行的 Docker 应用、TRY 计价", source: "https://deployvera.com/docker" },
];

const list = {
  heading: "Vercel 替代方案：该选哪一个？",
  lead: "“最好的 Vercel 替代方案”并没有唯一答案，取决于你要运行什么。下面为每个选项给出一句“适合在什么情况下选择”，并附有带来源的对比表。价格和限制经常变化，决定前请查看所附来源。",
  items: [
    ["Netlify", "你的项目以前端为主，需要部署预览和 Functions。它是与 Vercel 体验最接近的选择。"],
    ["Render", "你想在一个地方从 Git 部署 Web 服务、worker 和托管 Postgres。免费 Web 服务在 15 分钟无流量后会休眠。"],
    ["Railway", "你喜欢按实际用量付费，以及快速搭建服务加数据库。"],
    ["Fly.io", "你想在 Machines 上对容器进行精细控制，并按用量计费。"],
    ["Coolify（自托管）", "你愿意自己管理服务器，并且想要一个可自行托管的开源面板。"],
    ["DeployVera", "你在 GitHub 上的 Docker 应用需要持续运行，并且希望有以 TRY 计价的月付套餐、清晰可见的 CPU/内存/SSD 限制，以及由智能体驱动的部署。如果你需要 Vercel 专属的 Next.js 功能，则不适合。"],
  ],
  tableCaption: "Vercel 替代方案的运行与计费模式",
  columns: ["平台", "计费与运行模式（附来源）", "适合的场景"],
  rows: listRows,
  sourcesLabel: "来源",
  retrievedWord: "访问日期",
  note: "此表仅列出在官方页面上核实过的信息；各平台还有更多未在此列出的功能和套餐。",
  links: { netlify: "Netlify 替代方案指南", supabase: "从 Supabase 迁移指南", agent: "用 Claude Code 部署指南" },
  agentHeading: "通过 AI 智能体部署：Claude、Cursor 和 VS Code",
  agentIntro: "DeployVera 提供托管的 MCP 服务器。Claude、Cursor 或 VS Code 中的智能体可以列出你的项目、启动部署、读取构建日志和运行日志、解释构建失败的原因，并管理环境变量。",
  agentItems: [
    "服务器地址：mcp.deployvera.com/mcp（Streamable HTTP）。已在 Claude 目录中上架。",
    "列出环境变量时只返回变量名，绝不会共享变量的值。",
    "回退、删除或覆盖环境变量、创建项目以及绑定或移除域名，始终需要你在浏览器中批准；智能体无法替你批准。你也可以要求每次部署都需批准。",
    "批准请求 10 分钟后失效，每次批准只对单个操作有效。",
  ],
  repoLabel: "GitHub 仓库与安装步骤",
  docsLabel: "面向 AI 助手的技术参考",
  faq: [
    ["如何从 Vercel 迁移到 DeployVera？", "首先检查应用是否依赖 Vercel 专属的 Functions 或平台 API。如果是基于 Dockerfile 的 HTTP 应用，请连接 GitHub 仓库，选择端口和分支，在面板中设置环境变量，并查看首次构建日志。再把域名指向面板显示的 DNS 记录。迁移服务可以代你完成这些步骤。"],
    ["有可以用土耳其里拉付款的 Vercel 替代方案吗？", "DeployVera 以 TRY 列出套餐价格，并提供无需银行卡的免费套餐；当前金额见实时目录。我们查看的其他定价页面（Railway、Netlify）以美元列价，如需 TRY 选项，请查看相应页面。"],
    ["如何在 Vercel 之外部署 Next.js 应用？", "你可以把 Next.js 作为 Node.js 服务器运行，并用 Dockerfile 打包；在 DeployVera 上它会作为持续运行的容器。Vercel 专属的功能（边缘函数、全球 CDN、预览部署）需要你自行负责，或者无法使用；如果这些功能很重要，Vercel 或 Netlify 可能更合适。"],
    ["有免费的 Vercel 替代方案吗？", "Netlify 的免费套餐上限为 300 积分，Render 的免费 Web 服务空闲时会休眠，Railway 的 Free 套餐每月提供 $1 额度。DeployVera 的免费套餐无需银行卡（单个应用，无自定义域名），付费套餐空闲时不会休眠。"],
    ["可以用 Claude 或 Cursor 部署应用吗？", "可以。把 DeployVera MCP 服务器添加到 Claude、Cursor 或 VS Code，智能体就可以启动部署、读取日志并管理环境变量。回退和删除或覆盖环境变量等有风险的操作，会等待你在浏览器中批准。"],
  ],
};

// Section ids, code blocks and URLs are taken from the English article so they
// can never drift; only prose is translated.
const enMcp = documentation.en.find((page) => page.slug === "mcp");
if (!enMcp) throw new Error("English mcp doc page is missing");
const codeOf = (id: string) => enMcp.sections.find((section) => section.id === id)?.code;
const withCode = <T extends { id: string; title: string; body: string[]; items?: string[] }>(section: T) => {
  const code = codeOf(section.id);
  return code === undefined ? section : { ...section, code };
};

const mcpDoc: DocPage = {
  slug: "mcp",
  title: "通过 AI 智能体部署（MCP）",
  summary: "在 Claude Code、Cursor、VS Code 或 Codex 中使用 DeployVera 托管的 MCP 服务器：安装、登录、权限、批准与限制。",
  sections: [
    {
      id: "what",
      title: "它是什么",
      body: [
        "DeployVera 在 https://mcp.deployvera.com/mcp（Streamable HTTP）运行一个托管的 MCP（Model Context Protocol）服务器。连接到它的 Claude Code、Cursor、VS Code 或 Codex 中的 AI 智能体，可以列出已登录账户的项目、启动部署、等待构建、读取构建日志和运行日志、解释构建失败的原因、回退版本以及管理环境变量。",
        "智能体以登录的账户或令牌的权限执行操作，绝不会超出这些权限。购买或更改套餐、付款、账单、账户设置和管理功能不对智能体开放，仍保留在客户面板中。该服务器在 MCP 注册表中为 `com.deployvera/mcp`，在 npm 上为 `deployvera-mcp`，同时也在 Claude 连接器目录（https://claude.ai/directory/connectors/deployvera）和 GitHub（https://github.com/deployvera/deployvera-mcp）上提供。智能体可以在你已有的套餐中（前提是有空闲应用名额）创建项目并部署它；创建项目始终需要你的批准，订购套餐仍在面板中完成。",
      ],
    },
    {
      id: "claude-code",
      title: "安装：Claude Code",
      body: ["在终端中运行一次下面的命令。首次调用工具时会打开浏览器窗口供你登录（OAuth）。"],
    },
    {
      id: "cursor",
      title: "安装：Cursor",
      body: [
        "一键安装：https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D",
        "或者手动将服务器添加到 `~/.cursor/mcp.json`：",
      ],
    },
    {
      id: "vscode",
      title: "安装：VS Code",
      body: ["将服务器添加到 VS Code 的 MCP 配置（`mcp.json`）中："],
    },
    {
      id: "codex",
      title: "安装：Codex",
      body: ["将服务器添加到 `~/.codex/config.toml`，并把个人令牌（见下一节）导出为下面所示名称的环境变量："],
    },
    {
      id: "stdio",
      title: "安装：stdio 客户端",
      body: ["只能启动本地进程的客户端，可以使用 npm 包来代替托管地址。它所需的令牌变量见仓库 README。"],
    },
    {
      id: "auth",
      title: "登录：浏览器 OAuth 或个人令牌",
      body: [
        "默认使用浏览器 OAuth：客户端会打开 DeployVera 的登录和授权页面，由账户所有者选择授予哪些权限。已连接的应用可以在面板的“设置 > AI 智能体访问”中断开。",
        "对于没有浏览器登录流程的客户端，可以改用个人令牌。它在面板的“设置 > AI 智能体访问”中创建，以 `dvp_` 开头，只显示一次，有名称、所选的权限集合和有效期（30、90 或 365 天），并且可以随时撤销；撤销后访问权限立即失效。每个账户最多可以有 10 个有效令牌。请以 `Authorization: Bearer dvp_...` 的形式发送。请像对待密码一样保管它，切勿提交到代码仓库。",
      ],
    },
    {
      id: "scopes",
      title: "权限（scopes）",
      body: ["每个令牌和每次 OAuth 登录都包含三个权限范围中的一部分。"],
      items: [
        "`read`：始终开启。列出项目、数据库、构建、日志、环境变量的名称、你自己的服务、可连接的仓库以及域名状态。",
        "`deploy`：启动部署、取消构建、回退版本、创建项目以及管理自定义域名。",
        "`env`：写入和删除环境变量。智能体可以设置变量的值，但永远无法读回变量的值。",
      ],
    },
    {
      id: "approvals",
      title: "在浏览器中批准",
      body: [
        "有五个操作始终需要账户所有者批准：`rollback`、`delete_env_var`、`create_project`、`set_domain` 和 `remove_domain`。工具不会直接执行，而是返回一个批准链接。所有者打开该链接（deployvera.com/approve），登录并用账户密码和双重验证码确认。之后智能体带着批准 ID 再次调用同一个工具。批准 10 分钟后失效，且只对单个操作有效；智能体无法自行批准，`check_approval` 只会报告状态。`set_env_vars` 覆盖已有变量时同样需要批准。",
        "也可以为某个令牌或登录设置：每次部署都需要批准。这是“设置 > AI 智能体访问”中针对单个令牌或登录的选项。",
      ],
    },
    {
      id: "tools",
      title: "工具",
      body: ["该服务器提供 21 个工具。"],
      items: [
        "`list_projects`、`get_project`：项目及其当前状态。",
        "`list_databases`、`get_database_logs`：托管数据库及其日志。",
        "`deploy`：启动已连接项目的部署。需要 `deploy` 权限。",
        "`get_build`：构建状态；`wait_seconds`（0 到 120）会让调用等待构建完成。",
        "`get_build_logs`：构建日志或运行日志。",
        "`explain_build_failure`：简要说明构建失败的原因。",
        "`cancel_build`：停止正在运行的构建。",
        "`rollback`：回到较早的版本。始终需要批准。",
        "`list_env_vars`：只返回名称，绝不返回值。",
        "`set_env_vars`：写入变量。需要 `env` 权限。",
        "`delete_env_var`：删除变量。始终需要批准。",
        "`check_approval`：待处理批准的状态。",
        "`list_services`：你自己的服务，包含套餐、状态和空闲应用名额。不包含共享服务。",
        "`list_repositories`：你在已连接的 GitHub 或 GitLab 账户（启用时还包括 Gitea）中可用于部署的仓库。不会返回令牌。",
        "`create_project`：用 Git 仓库在你自己的某个服务中创建项目。始终需要批准，且仅当该服务有空闲应用名额时可用；它绝不会订购或更改套餐。",
        "`start_domain_verification`：返回为自定义域名创建所需的 DNS 记录。它不会更改任何路由，也无需批准。",
        "`set_domain`：在 DNS 验证通过后绑定自定义域名。始终需要批准。",
        "`remove_domain`：解除自定义域名的绑定。始终需要批准。",
        "`check_domain`：域名是否已绑定，以及每个名称当前是否指向该项目。",
      ],
    },
    {
      id: "limits",
      title: "安全限制",
      body: [
        "智能体不能购买或更改套餐、付款、更改账单或账户设置，也不能使用任何管理员功能。环境变量的值绝不会返回给智能体。请求限制为每分钟 120 次。每个操作都以登录账户的身份运行，并与面板一样，根据项目归属进行校验。",
        "尽管如此，已连接的智能体仍可在已授予的权限范围内启动部署。请只授予必要的权限，优先选择较短的有效期，为生产项目开启每次部署都需批准的选项，并撤销不再使用的令牌。",
      ],
    },
    {
      id: "workflow",
      title: "典型工作流程",
      body: [
        "代码推送之后，让智能体部署项目。它会调用 `deploy`，然后调用 `get_build`，并将 `wait_seconds` 设为 120。如果构建失败，它会调用 `explain_build_failure` 和 `get_build_logs`。只有在你提出要求时才会建议回退，并且回退要等待你在浏览器中批准。常见的构建错误及修复方法见 /docs/en/build-errors。带示例提示语的简短演示见 https://deployvera.com/deploy-from-claude-code。",
      ],
    },
  ].map(withCode),
};

export const guidesZh: {
  netlify: GuideCopy;
  supabase: GuideCopy;
  claudeCode: GuideCopy;
  decision: DecisionCopy;
  list: ListCopy;
  mcpDoc: DocPage;
} = {
  netlify,
  supabase,
  claudeCode,
  decision: decision as unknown as DecisionCopy,
  list: list as unknown as ListCopy,
  mcpDoc,
};
