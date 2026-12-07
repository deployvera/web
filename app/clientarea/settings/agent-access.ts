/** Yapay zekâ ajanı erişim anahtarları: saf yardımcılar ve beş dilli metinler. */

export type AgentScope = "read" | "deploy" | "env";
export type AgentLang = "tr" | "en" | "de" | "fr" | "zh";
export const AGENT_SCOPES: AgentScope[] = ["read", "deploy", "env"];
export const EXPIRY_OPTIONS = [30, 90, 365] as const;
export const TOKEN_NAME_MAX = 60;

export type AgentCopy = Record<string, string>;

export const agentCopy: Record<AgentLang, AgentCopy> = {
  tr: {
    mfaLink: "İki adımlı doğrulamaya git", mfaRequired: "Yönetici hesabında ajan anahtarı oluşturmak için önce iki adımlı doğrulamayı açın.", err_ADMIN_MFA_REQUIRED: "Yönetici hesabında ajan anahtarı oluşturmak için önce iki adımlı doğrulamayı açın.", err_RATE_LIMITED: "Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.",
    title: "Yapay zekâ ajanı erişimi",
    intro: "Claude Code, Cursor veya başka bir MCP istemcisi, bu anahtarla projelerinizi görüp dağıtabilir. Ajan, onayınızla yeni proje oluşturabilir ve alan adı bağlayabilir; ödeme işlemleri yalnız panelden yapılır.",
    create: "Anahtar oluştur", empty: "Henüz bir ajan anahtarınız yok.",
    name: "Ad", prefix: "Anahtar", scopes: "Yetkiler", lastUsed: "Son kullanım", expires: "Bitiş", never: "Hiç kullanılmadı",
    revoke: "İptal et", revokeConfirm: "Bu anahtarı kullanan ajanlar hemen erişimi kaybeder.", revokeTitle: "Anahtarı iptal et", cancel: "Vazgeç",
    createTitle: "Yeni ajan anahtarı", nameLabel: "Anahtar adı", namePlaceholder: "Örn. Dizüstü Claude Code",
    scopesLabel: "Yetkiler", expiryLabel: "Geçerlilik süresi", days: "gün",
    scope_read: "Okuma", scope_deploy: "Dağıtım", scope_env: "Ortam değişkenleri",
    scopeEnvHelp: "Ajan ortam değişkeni yazabilir; değerleri hiçbir zaman geri okuyamaz.",
    scopeDeployHelp: "Ajan dağıtım başlatabilir; yeni proje oluşturma ve alan adı bağlama onayınızla yapılır.", scopeReadHelp: "Her zaman açık.",
    requireApproval: "Her dağıtımda onay iste", approvalMarker: "Dağıtımda onay", alwaysApprovalNote: "Geri alma, ortam değişkeni silme, proje oluşturma ve alan adı bağlama ya da kaldırma her zaman sizin onayınızı ister.",
    appsTitle: "Bağlı uygulamalar", created: "Bağlanma", disconnect: "Bağlantıyı kes", disconnectTitle: "Bağlantıyı kes", disconnectConfirm: "Bu uygulama hemen erişimini kaybeder ve yeniden izin gerekir.", disconnectFailed: "Bağlantı kesilemedi. Lütfen tekrar deneyin.",
    pendingTitle: "Bekleyen onaylar", pendingReview: "İncele", pendingAgent: "Ajan işlemi",
    revealTitle: "Anahtarınız hazır", revealWarning: "Bu anahtar yalnız bir kez gösterilir.", tokenLabel: "Erişim anahtarı",
    copy: "Kopyala", copied: "Kopyalandı", done: "Tamam", setup: "Kurulum", close: "Kapat", remoteNote: "Uzak sunucu: kurulum gerekmez, anahtar yalnız bu bağlantı başlığında kullanılır.",
    serverUrl: "MCP sunucu adresi", serverName: "Bağlantı adı", httpWarning: "HTTP şifreleme kullanmaz; token ağda görülebilir. Yalnızca güvendiğiniz iç ağda kullanın. Kalıcı kullanım için HTTPS seçin.",
    invalidMcpUrl: "HTTPS veya HTTP kullanan ve /mcp ile biten geçerli bir adres girin.", invalidMcpName: "Bağlantı adı harf veya rakamla başlamalı; yalnızca harf, rakam, nokta, alt çizgi ve tire kullanın.",
    err_INVALID_NAME: "Ad 1 ile 60 karakter arasında olmalıdır.", err_INVALID_SCOPES: "Geçersiz yetki seçimi.", err_INVALID_EXPIRY: "Geçersiz geçerlilik süresi.",
    err_TOKEN_LIMIT: "En fazla 10 etkin anahtar olabilir.", err_generic: "İşlem tamamlanamadı. Lütfen tekrar deneyin.", revokeFailed: "Anahtar iptal edilemedi. Lütfen tekrar deneyin.",
  },
  en: {
    mfaLink: "Go to two-factor setup", mfaRequired: "To create an agent key on an administrator account, first turn on two-factor authentication.", err_ADMIN_MFA_REQUIRED: "To create an agent key on an administrator account, first turn on two-factor authentication.", err_RATE_LIMITED: "Too many attempts. Please wait a moment and try again.",
    title: "AI agent access",
    intro: "Claude Code, Cursor or any other MCP client can view and deploy your projects with this key. With your approval an agent can create new projects and connect domains; payments are only done in the panel.",
    create: "Create key", empty: "You have no agent keys yet.",
    name: "Name", prefix: "Key", scopes: "Permissions", lastUsed: "Last used", expires: "Expires", never: "Never used",
    revoke: "Revoke", revokeConfirm: "Agents using this key lose access immediately.", revokeTitle: "Revoke key", cancel: "Cancel",
    createTitle: "New agent key", nameLabel: "Key name", namePlaceholder: "e.g. Laptop Claude Code",
    scopesLabel: "Permissions", expiryLabel: "Valid for", days: "days",
    scope_read: "Read", scope_deploy: "Deploy", scope_env: "Environment variables",
    scopeEnvHelp: "The agent can write environment variables but can never read their values back.",
    scopeDeployHelp: "The agent can start deployments; creating projects and connecting domains happen only with your approval.", scopeReadHelp: "Always on.",
    requireApproval: "Ask for approval on every deploy", approvalMarker: "Deploy approval", alwaysApprovalNote: "Rollbacks, deleting environment variables, creating projects and connecting or removing domains always ask for your approval.",
    appsTitle: "Connected apps", created: "Connected", disconnect: "Disconnect", disconnectTitle: "Disconnect app", disconnectConfirm: "This app loses access immediately and must be authorized again.", disconnectFailed: "Could not disconnect. Please try again.",
    pendingTitle: "Pending approvals", pendingReview: "Review", pendingAgent: "Agent action",
    revealTitle: "Your key is ready", revealWarning: "This key is shown only once.", tokenLabel: "Access key",
    copy: "Copy", copied: "Copied", done: "Done", setup: "Setup", close: "Close", remoteNote: "Remote server: nothing to install, the key is used only in this connection header.",
    serverUrl: "MCP server URL", serverName: "Connection name", httpWarning: "HTTP is not encrypted; your token can be seen on the network. Use only on a trusted private network. Use HTTPS for ongoing use.",
    invalidMcpUrl: "Enter a valid HTTP or HTTPS address ending in /mcp.", invalidMcpName: "Start the connection name with a letter or number; use only letters, numbers, dots, underscores, and hyphens.",
    err_INVALID_NAME: "The name must be 1 to 60 characters.", err_INVALID_SCOPES: "Invalid permission selection.", err_INVALID_EXPIRY: "Invalid validity period.",
    err_TOKEN_LIMIT: "You can have at most 10 active keys.", err_generic: "The action could not be completed. Please try again.", revokeFailed: "The key could not be revoked. Please try again.",
  },
  de: {
    mfaLink: "Zur Zwei-Faktor-Einrichtung", mfaRequired: "Um mit einem Administratorkonto einen Agent-Schlüssel zu erstellen, aktivieren Sie zuerst die Zwei-Faktor-Authentifizierung.", err_ADMIN_MFA_REQUIRED: "Um mit einem Administratorkonto einen Agent-Schlüssel zu erstellen, aktivieren Sie zuerst die Zwei-Faktor-Authentifizierung.", err_RATE_LIMITED: "Zu viele Versuche. Bitte warten Sie einen Moment und versuchen Sie es erneut.",
    title: "KI-Agent-Zugriff",
    intro: "Claude Code, Cursor oder ein anderer MCP-Client kann mit diesem Schlüssel Ihre Projekte einsehen und bereitstellen. Mit Ihrer Freigabe kann ein Agent neue Projekte anlegen und Domains verbinden; Zahlungen sind nur im Panel möglich.",
    create: "Schlüssel erstellen", empty: "Sie haben noch keine Agent-Schlüssel.",
    name: "Name", prefix: "Schlüssel", scopes: "Berechtigungen", lastUsed: "Zuletzt verwendet", expires: "Läuft ab", never: "Nie verwendet",
    revoke: "Widerrufen", revokeConfirm: "Agenten, die diesen Schlüssel verwenden, verlieren sofort den Zugriff.", revokeTitle: "Schlüssel widerrufen", cancel: "Abbrechen",
    createTitle: "Neuer Agent-Schlüssel", nameLabel: "Schlüsselname", namePlaceholder: "z. B. Laptop Claude Code",
    scopesLabel: "Berechtigungen", expiryLabel: "Gültigkeit", days: "Tage",
    scope_read: "Lesen", scope_deploy: "Bereitstellen", scope_env: "Umgebungsvariablen",
    scopeEnvHelp: "Der Agent kann Umgebungsvariablen schreiben, die Werte aber nie wieder auslesen.",
    scopeDeployHelp: "Der Agent kann Bereitstellungen starten; Projekte anlegen und Domains verbinden ist nur mit Ihrer Freigabe möglich.", scopeReadHelp: "Immer aktiv.",
    requireApproval: "Bei jeder Bereitstellung Freigabe verlangen", approvalMarker: "Freigabe bei Bereitstellung", alwaysApprovalNote: "Rollbacks, das Löschen von Umgebungsvariablen, das Anlegen von Projekten sowie das Verbinden oder Entfernen von Domains verlangen immer Ihre Freigabe.",
    appsTitle: "Verbundene Apps", created: "Verbunden", disconnect: "Trennen", disconnectTitle: "App trennen", disconnectConfirm: "Diese App verliert sofort den Zugriff und muss erneut autorisiert werden.", disconnectFailed: "Trennen nicht möglich. Bitte erneut versuchen.",
    pendingTitle: "Ausstehende Freigaben", pendingReview: "Prüfen", pendingAgent: "Agent-Aktion",
    revealTitle: "Ihr Schlüssel ist bereit", revealWarning: "Dieser Schlüssel wird nur einmal angezeigt.", tokenLabel: "Zugriffsschlüssel",
    copy: "Kopieren", copied: "Kopiert", done: "Fertig", setup: "Einrichtung", close: "Schließen", remoteNote: "Remote-Server: keine Installation nötig, der Schlüssel wird nur in diesem Verbindungs-Header verwendet.",
    serverUrl: "MCP-Server-URL", serverName: "Verbindungsname", httpWarning: "HTTP ist unverschlüsselt; Ihr Token kann im Netzwerk mitgelesen werden. Nur in einem vertrauenswürdigen privaten Netzwerk verwenden. Für den dauerhaften Einsatz HTTPS nutzen.",
    invalidMcpUrl: "Geben Sie eine gültige HTTP- oder HTTPS-Adresse ein, die mit /mcp endet.", invalidMcpName: "Der Verbindungsname muss mit einem Buchstaben oder einer Zahl beginnen und darf nur Buchstaben, Zahlen, Punkte, Unterstriche und Bindestriche enthalten.",
    err_INVALID_NAME: "Der Name muss 1 bis 60 Zeichen lang sein.", err_INVALID_SCOPES: "Ungültige Berechtigungsauswahl.", err_INVALID_EXPIRY: "Ungültige Gültigkeitsdauer.",
    err_TOKEN_LIMIT: "Es sind höchstens 10 aktive Schlüssel möglich.", err_generic: "Die Aktion konnte nicht abgeschlossen werden. Bitte erneut versuchen.", revokeFailed: "Der Schlüssel konnte nicht widerrufen werden. Bitte erneut versuchen.",
  },
  fr: {
    mfaLink: "Aller à la configuration 2FA", mfaRequired: "Pour créer une clé d’agent avec un compte administrateur, activez d’abord l’authentification à deux facteurs.", err_ADMIN_MFA_REQUIRED: "Pour créer une clé d’agent avec un compte administrateur, activez d’abord l’authentification à deux facteurs.", err_RATE_LIMITED: "Trop de tentatives. Veuillez patienter un instant puis réessayer.",
    title: "Accès des agents IA",
    intro: "Claude Code, Cursor ou tout autre client MCP peut consulter et déployer vos projets avec cette clé. Avec votre approbation, un agent peut créer de nouveaux projets et connecter des domaines ; les paiements se font uniquement dans le panneau.",
    create: "Créer une clé", empty: "Vous n’avez pas encore de clé d’agent.",
    name: "Nom", prefix: "Clé", scopes: "Autorisations", lastUsed: "Dernière utilisation", expires: "Expire le", never: "Jamais utilisée",
    revoke: "Révoquer", revokeConfirm: "Les agents qui utilisent cette clé perdent immédiatement l’accès.", revokeTitle: "Révoquer la clé", cancel: "Annuler",
    createTitle: "Nouvelle clé d’agent", nameLabel: "Nom de la clé", namePlaceholder: "p. ex. Claude Code portable",
    scopesLabel: "Autorisations", expiryLabel: "Durée de validité", days: "jours",
    scope_read: "Lecture", scope_deploy: "Déploiement", scope_env: "Variables d’environnement",
    scopeEnvHelp: "L’agent peut écrire des variables d’environnement, mais ne peut jamais relire leurs valeurs.",
    scopeDeployHelp: "L’agent peut lancer des déploiements ; la création de projets et la connexion de domaines se font uniquement avec votre approbation.", scopeReadHelp: "Toujours activée.",
    requireApproval: "Demander une approbation à chaque déploiement", approvalMarker: "Approbation au déploiement", alwaysApprovalNote: "Les retours en arrière, la suppression de variables d’environnement, la création de projets et la connexion ou suppression de domaines demandent toujours votre approbation.",
    appsTitle: "Applications connectées", created: "Connectée", disconnect: "Déconnecter", disconnectTitle: "Déconnecter l’application", disconnectConfirm: "Cette application perd immédiatement l’accès et devra être autorisée à nouveau.", disconnectFailed: "Déconnexion impossible. Veuillez réessayer.",
    pendingTitle: "Approbations en attente", pendingReview: "Examiner", pendingAgent: "Action d’agent",
    revealTitle: "Votre clé est prête", revealWarning: "Cette clé n’est affichée qu’une seule fois.", tokenLabel: "Clé d’accès",
    copy: "Copier", copied: "Copié", done: "Terminé", setup: "Installation", close: "Fermer", remoteNote: "Serveur distant : aucune installation requise, la clé n’est utilisée que dans cet en-tête de connexion.",
    serverUrl: "URL du serveur MCP", serverName: "Nom de connexion", httpWarning: "HTTP n’est pas chiffré ; votre jeton peut être visible sur le réseau. Utilisez-le uniquement sur un réseau privé de confiance. Pour un usage durable, choisissez HTTPS.",
    invalidMcpUrl: "Saisissez une adresse HTTP ou HTTPS valide se terminant par /mcp.", invalidMcpName: "Le nom doit commencer par une lettre ou un chiffre et ne contenir que des lettres, chiffres, points, tirets bas et tirets.",
    err_INVALID_NAME: "Le nom doit comporter de 1 à 60 caractères.", err_INVALID_SCOPES: "Sélection d’autorisations invalide.", err_INVALID_EXPIRY: "Durée de validité invalide.",
    err_TOKEN_LIMIT: "Vous pouvez avoir au maximum 10 clés actives.", err_generic: "L’action n’a pas pu aboutir. Veuillez réessayer.", revokeFailed: "La clé n’a pas pu être révoquée. Veuillez réessayer.",
  },
  zh: {
    mfaLink: "前往双重验证设置", mfaRequired: "要在管理员账户上创建代理密钥，请先启用双重验证。", err_ADMIN_MFA_REQUIRED: "要在管理员账户上创建代理密钥，请先启用双重验证。", err_RATE_LIMITED: "尝试次数过多，请稍等片刻后重试。",
    title: "AI 代理访问",
    intro: "Claude Code、Cursor 或其他 MCP 客户端可使用此密钥查看并部署您的项目。经您确认后，代理可以新建项目并绑定域名；付款只能在控制面板中完成。",
    create: "创建密钥", empty: "您还没有代理密钥。",
    name: "名称", prefix: "密钥", scopes: "权限", lastUsed: "最近使用", expires: "到期", never: "从未使用",
    revoke: "撤销", revokeConfirm: "使用此密钥的代理将立即失去访问权限。", revokeTitle: "撤销密钥", cancel: "取消",
    createTitle: "新建代理密钥", nameLabel: "密钥名称", namePlaceholder: "例如：笔记本 Claude Code",
    scopesLabel: "权限", expiryLabel: "有效期", days: "天",
    scope_read: "读取", scope_deploy: "部署", scope_env: "环境变量",
    scopeEnvHelp: "代理可以写入环境变量，但永远无法读回其值。",
    scopeDeployHelp: "代理可以启动部署；新建项目和绑定域名需经您确认。", scopeReadHelp: "始终开启。",
    requireApproval: "每次部署都需要确认", approvalMarker: "部署需确认", alwaysApprovalNote: "回滚、删除环境变量、新建项目以及绑定或移除域名始终需要您的确认。",
    appsTitle: "已连接的应用", created: "连接时间", disconnect: "断开连接", disconnectTitle: "断开应用连接", disconnectConfirm: "该应用将立即失去访问权限，需要重新授权。", disconnectFailed: "无法断开连接，请重试。",
    pendingTitle: "待确认事项", pendingReview: "查看", pendingAgent: "代理操作",
    revealTitle: "您的密钥已生成", revealWarning: "此密钥仅显示一次。", tokenLabel: "访问密钥",
    copy: "复制", copied: "已复制", done: "完成", setup: "设置", close: "关闭", remoteNote: "远程服务器：无需安装，密钥仅用于此连接请求头。",
    serverUrl: "MCP 服务器地址", serverName: "连接名称", httpWarning: "HTTP 未加密，令牌可能在网络中被看到。仅在可信的内部网络中使用；长期使用请启用 HTTPS。",
    invalidMcpUrl: "请输入以 /mcp 结尾的有效 HTTP 或 HTTPS 地址。", invalidMcpName: "连接名称必须以字母或数字开头，且只能包含字母、数字、点、下划线和连字符。",
    err_INVALID_NAME: "名称长度须为 1 至 60 个字符。", err_INVALID_SCOPES: "权限选择无效。", err_INVALID_EXPIRY: "有效期无效。",
    err_TOKEN_LIMIT: "最多只能有 10 个有效密钥。", err_generic: "操作未能完成，请重试。", revokeFailed: "密钥撤销失败，请重试。",
  },
};

export function scopeLabel(scope: string, copy: AgentCopy): string {
  switch (scope) {
    case "read": return copy.scope_read;
    case "deploy": return copy.scope_deploy;
    case "env": return copy.scope_env;
    default: return scope;
  }
}

/** Seçilen yetkileri API sırasıyla ve her zaman `read` içerecek biçimde döndürür. */
export function normalizeScopes(selected: Iterable<string>): AgentScope[] {
  const set = new Set(selected);
  set.add("read");
  return AGENT_SCOPES.filter((scope) => set.has(scope));
}

export function agentErrorMessage(code: string | undefined, copy: AgentCopy): string {
  switch (code) {
    case "INVALID_NAME": return copy.err_INVALID_NAME;
    case "INVALID_SCOPES": return copy.err_INVALID_SCOPES;
    case "INVALID_EXPIRY": return copy.err_INVALID_EXPIRY;
    case "TOKEN_LIMIT": return copy.err_TOKEN_LIMIT;
    case "ADMIN_MFA_REQUIRED": return copy.err_ADMIN_MFA_REQUIRED;
    case "RATE_LIMITED":
    case "TOO_MANY_ATTEMPTS": return copy.err_RATE_LIMITED;
    default: return copy.err_generic;
  }
}

export const MCP_URL = "https://mcp.deployvera.com/mcp";

export function mcpUrlForPanel(origin: string, internal: boolean, override = ""): string {
  if (!internal) return MCP_URL;
  // Internal Workspace: asla barındırılan DeployVera adresine düşme.
  const fixed = override ? normalizeMcpUrl(override) : null;
  if (fixed) return fixed;
  try {
    const url = new URL(origin);
    const labels = url.hostname.split(".");
    if (labels.length < 3 || /^[\d.]+$/.test(url.hostname) || url.hostname.includes(":")) return "";
    // workspace.<alan> -> mcp.workspace.<alan>; panel.ea.example.com -> mcp.ea.example.com
    url.hostname = labels[0] === "workspace" ? `mcp.${url.hostname}` : ["mcp", ...labels.slice(1)].join(".");
    url.port = "";
    url.pathname = "/mcp";
    url.search = "";
    url.hash = "";
    return normalizeMcpUrl(url.toString()) ?? "";
  } catch {
    return "";
  }
}

export function normalizeMcpUrl(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    const path = url.pathname.replace(/\/+$/, "");
    if (!path.endsWith("/mcp")) return null;
    url.pathname = path;
    return url.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function validMcpName(name: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(name.trim());
}

function setupValues(token: string, rawUrl: string, rawName: string) {
  const url = normalizeMcpUrl(rawUrl);
  const name = rawName.trim();
  if (!url || !validMcpName(name)) throw new TypeError("Invalid MCP server URL or connection name.");
  return { url, name };
}

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, "'\\''")}'`;
}

export function claudeCodeSnippet(token: string, rawUrl = MCP_URL, rawName = "deployvera"): string {
  const { url, name } = setupValues(token, rawUrl, rawName);
  return `claude mcp add --transport http ${name} ${shellQuote(url)} --header ${shellQuote(`Authorization: Bearer ${token}`)}`;
}

export function cursorSnippet(token: string, rawUrl = MCP_URL, rawName = "deployvera"): string {
  const { url, name } = setupValues(token, rawUrl, rawName);
  return JSON.stringify({ mcpServers: { [name]: { url, headers: { Authorization: `Bearer ${token}` } } } }, null, 2);
}

/** Codex: belirteç ortam değişkeninden okunur (bearer_token_env_var); resmi Codex MCP belgesindeki sözdizimi. */
export function codexSnippet(token: string, rawUrl = MCP_URL, rawName = "deployvera"): string {
  const { url, name } = setupValues(token, rawUrl, rawName);
  return `export DEPLOYVERA_TOKEN="${token}"\n\n# ~/.codex/config.toml\n[mcp_servers.${name}]\nurl = ${JSON.stringify(url)}\nbearer_token_env_var = "DEPLOYVERA_TOKEN"`;
}

export function validTokenName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= TOKEN_NAME_MAX;
}
