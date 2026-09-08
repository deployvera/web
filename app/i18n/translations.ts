import type { Language } from "./config";

/**
 * Arayüz metinleri. Anahtarlar `bolum.alan` biçiminde.
 * Türkçe sözlük referanstır; diğer diller aynı anahtar kümesini kullanır.
 */


export type TranslationKey = keyof typeof trAll;

const en: Dictionary = {
  ...panelEn,
  ...manageEn,
  "nav.plans": "Plans",
  "nav.features": "Features",
  "nav.comparison": "Compare",
  "nav.faq": "FAQ",
  "nav.login": "Sign in",
  "nav.register": "Sign up",
  "nav.panel": "Go to panel",
  "nav.home": "Home",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",

  "prefs.theme": "Theme",
  "prefs.themeLight": "Light",
  "prefs.themeDark": "Dark",
  "prefs.themeSystem": "System",
  "prefs.language": "Language",

  "hero.left":
  "hero.right":
  "hero.cta": "Get started",
  "hero.scroll": "Explore",
  "hero.scrollLabel": "Go to plans",

  "features.lead":
  "features.nvme.body":
  "features.ssl.body":
  "features.location.body":
  "features.git.title": "Deploy with Git",
  "features.git.body":
  "features.support.body":

  "plans.eyebrow": "Plans",
  "plans.monthly": "Monthly",
  "plans.yearly": "Yearly",
  "plans.discount": "Save {percent}%",
  "plans.perMonth": "/ mo",
  "plans.billedYearly": "Billed annually at {amount}",
  "plans.select": "Choose plan",
  "plans.compareLink": "Compare plans in detail →",

  "comparison.eyebrow": "Compare",
  "comparison.titleA": "Plans",
  "comparison.titleB": "side by side",
  "comparison.feature": "Feature",
  "comparison.yes": "Included",
  "comparison.no": "Not included",
  "comparison.select": "Choose",



  "footer.newsletterTitleA": "Stay",
  "footer.newsletterTitleB": "in the loop",
  "footer.newsletterLead":
    "Once a month: new locations, infrastructure updates and offers. No spam, unsubscribe anytime.",
  "footer.emailLabel": "Email address",
  "footer.subscribe": "Subscribe",
  "footer.subscribed": "You're subscribed — thank you.",
  "footer.comingSoon": "Coming soon",
  "footer.colHosting": "Hosting",
  "footer.colServers": "Servers",
  "footer.colCompany": "Company",
  "footer.colSupport": "Support",
  "footer.colLegal": "Legal",
  "footer.sharedHosting": "Shared Hosting",
  "footer.wordpressHosting": "WordPress Hosting",
  "footer.ecommerceHosting": "E-commerce Hosting",
  "footer.resellerHosting": "Reseller Hosting",
  "footer.vps": "Virtual Server (VPS)",
  "footer.cloud": "Cloud Server",
  "footer.backup": "Backup",
  "footer.about": "About us",
  "footer.datacenters": "Data Centres",
  "footer.blog": "Blog",
  "footer.contact": "Contact",
  "footer.helpCenter": "Help Centre",
  "footer.status": "System Status",
  "footer.ticket": "Open a Ticket",
  "footer.panel": "Client Area",

  "auth.backHome": "Home",
  "auth.quote":
  "auth.loginTitleA": "Welcome",
  "auth.loginTitleB": "back",
  "auth.loginSubtitle":
    "Sign in to your account and pick up where you left off.",
  "auth.noAccount": "Don't have an account?",
  "auth.createAccount": "Create one for free",
  "auth.email": "Email address",
  "auth.password": "Password",
  "auth.remember": "Remember me",
  "auth.forgot": "Forgot password",
  "auth.loginButton": "Sign in",
  "auth.emailError": "Enter a valid email address.",
  "auth.passwordErrorShort": "Password must be at least 6 characters.",
  "auth.passwordErrorShort8": "Password must be at least 8 characters.",
  "auth.registerTitleA": "Create your",
  "auth.registerTitleB": "account",
  "auth.registerSubtitle":
  "auth.hasAccount": "Already have an account?",
  "auth.doLogin": "Sign in",
  "auth.plan": "Plan",
  "auth.planNone": "I haven't decided yet",
  "auth.planNoneDesc": "I'll choose after signing up",
  "auth.fullName": "Full name",
  "auth.fullNamePlaceholder": "Jane Doe",
  "auth.fullNameError": "Enter your first and last name.",
  "auth.passwordPlaceholder": "At least 8 characters",
  "auth.termsError": "Please accept the agreements to continue.",
  "auth.termsSentence": "I have read and accept the {docs}.",
  "auth.and": "and",
  "auth.registerButton": "Create my account",
  "auth.forgotTitleA": "Reset your",
  "auth.forgotTitleB": "password",
  "auth.forgotSubtitle":
    "Enter your registered email and we'll send a reset link.",
  "auth.rememberedPassword": "Remembered your password?",
  "auth.forgotButton": "Send reset link",
  "auth.resetSent":
    "A reset link has been sent to {email}. Check your inbox and spam folder.",
  "auth.tryAnother": "Try a different address",
  "auth.showPassword": "Show password",
  "auth.hidePassword": "Hide password",
  "auth.pending": "Please wait…",

  "legal.eyebrow": "Legal documents",
  "legal.titleA": "Agreements and",
  "legal.titleB": "policies",
  "legal.lead":
    "Every agreement and policy that applies when you use our services. If you have a question about any clause, write to our support team.",
  "legal.read": "Read document",
  "legal.allDocuments": "All documents",
  "legal.documents": "Documents",
  "legal.updated": "Last updated:",
  "legal.contact": "Contact",
  "legal.disclaimer":
  "legal.turkishNotice":

  "panel.general": "General",
  "panel.account": "Account",
  "panel.dashboard": "Dashboard",
  "panel.services": "My services",
  "panel.domains": "Domains",
  "panel.invoices": "Invoices",
  "panel.support": "Support",
  "panel.profile": "Profile",
  "panel.settings": "Settings",
  "panel.goToAdmin": "Go to admin panel",
  "panel.logout": "Sign out",
  "panel.welcome": "Welcome, {name}",
  "panel.welcomeLead": "Your services and running containers, on one screen.",
  "panel.newService": "Add a service",
  "panel.activeServices": "Active services",
  "panel.domainCount": "Domains",
  "panel.unpaidInvoices": "Unpaid invoices",
  "panel.openTickets": "Open tickets",
  "panel.unpaidWarning":
    "You have {count} unpaid invoice(s), totalling {amount}.",
  "panel.viewInvoices": "View invoices",
  "panel.domainExpiring":
    "{domain} expires on {date} and auto-renew is switched off.",
  "panel.renew": "Renew",
  "panel.yourServices": "Your services",
  "panel.seeAll": "See all →",
  "panel.all": "All →",
  "panel.disk": "Disk",
  "panel.bandwidth": "Monthly traffic",
  "panel.renewal": "Renews:",
  "panel.recentInvoices": "Recent invoices",
  "panel.supportTickets": "Support tickets",
};

const zh: Dictionary = {
  ...panelZh,
  ...manageZh,
  "nav.plans": "套餐",
  "nav.features": "功能",
  "nav.comparison": "对比",
  "nav.faq": "常见问题",
  "nav.login": "登录",
  "nav.register": "注册",
  "nav.home": "首页",
  "nav.openMenu": "打开菜单",
  "nav.closeMenu": "关闭菜单",

  "prefs.theme": "主题",
  "prefs.themeLight": "浅色",
  "prefs.themeDark": "深色",
  "prefs.themeSystem": "跟随系统",
  "prefs.language": "语言",

  "hero.left":
  "hero.right":
  "hero.cta": "立即开始",
  "hero.scroll": "探索",
  "hero.scrollLabel": "前往套餐",

  "features.lead":
  "features.nvme.body":
  "features.ssl.body":
  "features.backup.body":
  "features.location.body":
  "features.git.title": "使用 Git 部署",
  "features.git.body":
  "features.support.body":

  "plans.eyebrow": "套餐",
  "plans.monthly": "按月",
  "plans.yearly": "按年",
  "plans.discount": "立减 {percent}%",
  "plans.perMonth": "/ 月",
  "plans.billedYearly": "按年收取 {amount}",
  "plans.select": "选择套餐",
  "plans.compareLink": "查看详细对比 →",

  "comparison.eyebrow": "对比",
  "comparison.titleA": "套餐",
  "comparison.titleB": "逐项对比",
  "comparison.feature": "功能",
  "comparison.yes": "包含",
  "comparison.no": "不包含",
  "comparison.select": "选择",



  "footer.newsletterTitleA": "掌握",
  "footer.newsletterTitleB": "最新动态",
  "footer.newsletterLead":
    "每月一封：新机房、架构更新与优惠活动。没有垃圾邮件，可随时退订。",
  "footer.emailLabel": "电子邮箱",
  "footer.subscribe": "订阅",
  "footer.subscribed": "订阅成功，谢谢！",
  "footer.comingSoon": "即将推出",
  "footer.colHosting": "主机",
  "footer.colServers": "服务器",
  "footer.colCompany": "公司",
  "footer.colSupport": "支持",
  "footer.colLegal": "法律条款",
  "footer.sharedHosting": "共享主机",
  "footer.wordpressHosting": "WordPress 主机",
  "footer.ecommerceHosting": "电商主机",
  "footer.resellerHosting": "代理主机",
  "footer.vps": "虚拟服务器 (VPS)",
  "footer.cloud": "云服务器",
  "footer.backup": "备份服务",
  "footer.about": "关于我们",
  "footer.datacenters": "数据中心",
  "footer.blog": "博客",
  "footer.contact": "联系我们",
  "footer.helpCenter": "帮助中心",
  "footer.status": "系统状态",
  "footer.ticket": "提交工单",
  "footer.panel": "客户中心",

  "auth.backHome": "首页",
  "auth.loginTitleA": "欢迎",
  "auth.loginTitleB": "回来",
  "auth.loginSubtitle": "登录您的账户，继续管理您的服务。",
  "auth.noAccount": "还没有账户？",
  "auth.createAccount": "免费创建一个",
  "auth.email": "电子邮箱",
  "auth.password": "密码",
  "auth.remember": "记住我",
  "auth.forgot": "忘记密码",
  "auth.loginButton": "登录",
  "auth.emailError": "请输入有效的电子邮箱。",
  "auth.passwordErrorShort": "密码至少需要 6 个字符。",
  "auth.passwordErrorShort8": "密码至少需要 8 个字符。",
  "auth.registerTitleA": "创建您的",
  "auth.registerTitleB": "账户",
  "auth.hasAccount": "已经有账户了？",
  "auth.doLogin": "去登录",
  "auth.plan": "套餐",
  "auth.planNone": "暂不选择",
  "auth.planNoneDesc": "注册后再选择",
  "auth.fullName": "姓名",
  "auth.fullNamePlaceholder": "张三",
  "auth.fullNameError": "请填写您的姓名。",
  "auth.passwordPlaceholder": "至少 8 个字符",
  "auth.termsError": "请先同意相关协议。",
  "auth.termsSentence": "我已阅读并同意{docs}。",
  "auth.and": "和",
  "auth.registerButton": "创建账户",
  "auth.forgotTitleA": "重置您的",
  "auth.forgotTitleB": "密码",
  "auth.forgotSubtitle": "输入注册邮箱，我们会发送重置链接。",
  "auth.rememberedPassword": "想起密码了？",
  "auth.forgotButton": "发送重置链接",
  "auth.resetSent": "重置链接已发送至 {email}，请查看收件箱和垃圾邮件。",
  "auth.tryAnother": "换一个邮箱",
  "auth.showPassword": "显示密码",
  "auth.hidePassword": "隐藏密码",
  "auth.pending": "请稍候…",

  "legal.eyebrow": "法律文件",
  "legal.titleA": "协议与",
  "legal.titleB": "政策",
  "legal.lead":
    "使用我们服务时适用的全部协议与政策。若对任何条款有疑问，请联系支持团队。",
  "legal.read": "阅读文件",
  "legal.allDocuments": "全部文件",
  "legal.documents": "文件",
  "legal.updated": "最后更新：",
  "legal.contact": "联系方式",
  "legal.disclaimer":
  "legal.turkishNotice":

  "panel.general": "总览",
  "panel.account": "账户",
  "panel.dashboard": "控制台",
  "panel.services": "我的服务",
  "panel.domains": "域名",
  "panel.invoices": "账单",
  "panel.support": "支持",
  "panel.profile": "个人资料",
  "panel.settings": "设置",
  "panel.goToAdmin": "前往管理面板",
  "panel.logout": "退出登录",
  "panel.welcome": "欢迎，{name}",
  "panel.welcomeLead": "您的服务与运行中的容器，尽在一屏。",
  "panel.newService": "新增服务",
  "panel.activeServices": "在用服务",
  "panel.domainCount": "域名",
  "panel.unpaidInvoices": "未付账单",
  "panel.openTickets": "待处理工单",
  "panel.unpaidWarning": "您有 {count} 张未付账单，合计 {amount}。",
  "panel.viewInvoices": "查看账单",
  "panel.domainExpiring": "{domain} 将于 {date} 到期，且自动续费已关闭。",
  "panel.renew": "续费",
  "panel.yourServices": "您的服务",
  "panel.seeAll": "查看全部 →",
  "panel.all": "全部 →",
  "panel.disk": "磁盘",
  "panel.bandwidth": "月流量",
  "panel.renewal": "续费日期：",
  "panel.recentInvoices": "近期账单",
  "panel.supportTickets": "支持工单",
};

