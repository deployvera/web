type Row = { last_error?: string | null; quarantined_at?: string | null };
type Text = { tr: string; en: string; de: string; fr: string; zh: string };

/** API'nin başlat/yeniden dağıt isteğini DEPLOYMENT_QUARANTINED ile reddettiği satırlar (deployments.js assertServiceOperable). */
export const isLocked = (row: Row) => Boolean(row.quarantined_at) || /^RUNTIME_[A-Z]/.test(row.last_error ?? "");

/** Müşteriye açıklanabilen kurallar; listede olmayan kural genel metni alır. */
const REASONS: Record<string, Text> = {
  ABUSE_TUNNEL_CLIENT_DOWNLOAD: {
    tr: "Derleme dosyanız bir tünel istemcisi (cloudflared, ngrok gibi) indiriyor. DeployVera internete açık uygulamalara kendi HTTPS adresini verir, tünele gerek yok.",
    en: "Your build file downloads a tunnel client, such as cloudflared or ngrok. DeployVera gives public apps their own HTTPS address, so you don't need a tunnel.",
    de: "Ihre Build-Datei lädt einen Tunnel-Client herunter, zum Beispiel cloudflared oder ngrok. Öffentliche Apps erhalten bei DeployVera eine eigene HTTPS-Adresse, ein Tunnel ist nicht nötig.",
    fr: "Votre fichier de build télécharge un client de tunnel, comme cloudflared ou ngrok. DeployVera donne aux applications publiques leur propre adresse HTTPS : le tunnel est inutile.",
    zh: "您的构建文件会下载隧道客户端（如 cloudflared 或 ngrok）。DeployVera 会为公开应用提供 HTTPS 地址，因此不需要隧道。",
  },
  ABUSE_PROXY_NAME_FREE_PLAN: {
    tr: "Projenin veya deponun adında bir VPN, proxy ya da madencilik aracının adı geçiyor.",
    en: "The project or repository name contains the name of a VPN, proxy or mining tool.",
    de: "Der Projekt- oder Repository-Name enthält den Namen eines VPN-, Proxy- oder Mining-Tools.",
    fr: "Le nom du projet ou du dépôt contient celui d'un outil de VPN, de proxy ou de minage.",
    zh: "项目名或仓库名中包含 VPN、代理或挖矿工具的名称。",
  },
  ABUSE_PHISHING_BRAND_LOGIN: {
    tr: "Bir giriş sayfasında tanınmış bir markanın adı ile şifre alanı birlikte bulundu.",
    en: "A login page contains a well-known brand name together with a password field.",
    de: "Eine Anmeldeseite enthält einen bekannten Markennamen zusammen mit einem Passwortfeld.",
    fr: "Une page de connexion contient le nom d'une marque connue et un champ de mot de passe.",
    zh: "某个登录页面同时包含知名品牌名称和密码输入框。",
  },
  ABUSE_BRAND_TYPOSQUAT: {
    tr: "Kodda bilinen bir markanın alan adına benzeyen bir adres bulundu.",
    en: "The code contains an address that looks like a known brand's domain.",
    de: "Der Code enthält eine Adresse, die der Domain einer bekannten Marke ähnelt.",
    fr: "Le code contient une adresse qui ressemble au domaine d'une marque connue.",
    zh: "代码中包含与知名品牌域名相似的地址。",
  },
  ABUSE_BULK_MAIL_SPAM: {
    tr: "Kodda toplu e-posta gönderimi bulundu.",
    en: "The code appears to send bulk email.",
    de: "Der Code verschickt offenbar Massen-E-Mails.",
    fr: "Le code semble envoyer des e-mails en masse.",
    zh: "代码疑似用于群发邮件。",
  },
  ABUSE_SCAN_TOOL_USE: {
    tr: "Proje bir ağ tarama aracı (nmap, sqlmap gibi) kuruyor veya çalıştırıyor.",
    en: "The project installs or runs a network scanning tool, such as nmap or sqlmap.",
    de: "Das Projekt installiert oder startet ein Netzwerk-Scan-Tool, zum Beispiel nmap oder sqlmap.",
    fr: "Le projet installe ou lance un outil d'analyse réseau, comme nmap ou sqlmap.",
    zh: "项目会安装或运行网络扫描工具（如 nmap 或 sqlmap）。",
  },
};
const GENERIC: Text = {
  tr: "Güvenlik kontrolü, kullanım politikasına uymayabilecek bir şey buldu.",
  en: "The security check found something that may break the acceptable use policy.",
  de: "Die Sicherheitsprüfung hat etwas gefunden, das gegen die Nutzungsrichtlinie verstoßen könnte.",
  fr: "Le contrôle de sécurité a trouvé un élément qui pourrait enfreindre la politique d'utilisation.",
  zh: "安全检查发现了可能违反使用政策的内容。",
};

const POLICY_BLOCK = /^DEPLOYMENT_POLICY_BLOCKED(?::([A-Z0-9_]*))?/;

/** Kilitli ya da politika kontrolüne takılmış dağıtımın nedeni; ikisi de değilse null. */
export function blockExplanation(row: Row): { locked: boolean; reason: Text } | null {
  const policy = POLICY_BLOCK.exec(row.last_error ?? "");
  const locked = isLocked(row);
  if (!locked && !policy) return null;
  return { locked, reason: REASONS[policy?.[1] ?? ""] ?? GENERIC };
}
