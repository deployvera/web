/** Ajan OAuth girişi ve riskli işlem onayı: saf yardımcılar ve beş dilli metinler. */

export type OAuthLang = "tr" | "en" | "de" | "fr" | "zh";
export type OAuthCopy = Record<string, string>;
export const OAUTH_SCOPES = ["read", "deploy", "env"] as const;
export const GRANT_DAY_OPTIONS = [30, 90] as const;
export const DEFAULT_GRANT_DAYS = 30;

/** Yetki seçiminden API sırasıyla ve her zaman `read` içeren liste üretir. */
export function buildGrantScopes(choice: { deploy: boolean; env: boolean }): string[] {
  return OAUTH_SCOPES.filter((scope) => scope === "read" || (scope === "deploy" && choice.deploy) || (scope === "env" && choice.env));
}

/** İstemcinin istediği `scope` değerinden geçerli yetkileri çıkarır (bilinmeyenler atılır). */
export function requestedScopes(scope: string | null | undefined): string[] {
  const asked = new Set((scope ?? "").split(/[\s,]+/).filter(Boolean));
  return OAUTH_SCOPES.filter((item) => asked.has(item));
}

/** Hangi isteğe bağlı yetkilerin seçilebilir olduğu: istek `scope` göndermediyse ikisi de; gönderdiyse yalnız istenenler (API fazlasını reddeder). */
export function offeredScopes(scope: string | null | undefined): { deploy: boolean; env: boolean } {
  const asked = requestedScopes(scope);
  if (asked.length === 0) return { deploy: true, env: true };
  return { deploy: asked.includes("deploy"), env: asked.includes("env") };
}

/** İlk onay kutusu durumu: istek `scope` göndermediyse varsayılan (okuma + dağıtım). */
export function initialScopeChoice(scope: string | null | undefined): { deploy: boolean; env: boolean } {
  const asked = requestedScopes(scope);
  if (asked.length === 0) return { deploy: true, env: false };
  return { deploy: asked.includes("deploy"), env: asked.includes("env") };
}

/** Onay isteğinin gövdesi: özgün sorgu parametreleri + seçilen yetkiler (`scopes`), süre ve dağıtım onayı. */
export function consentBody(
  query: URLSearchParams,
  choice: { scopes: string[]; days: number; requireDeployApproval: boolean },
): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const [key, value] of query.entries()) body[key] = value;
  // `scope` özgün istek olarak kalır (API istenen kümeyi buradan doğrular); seçim `scopes` dizisindedir.
  body.scopes = choice.scopes;
  body.expiresInDays = choice.days;
  body.requireDeployApproval = choice.requireDeployApproval;
  return body;
}

/** Reddet isteği yalnızca özgün sorgu parametrelerini taşır. */
export function denyBody(query: URLSearchParams): Record<string, unknown> {
  return Object.fromEntries(query.entries());
}

/** API'nin döndürdüğü yönlendirme: yalnız https, loopback http ve özel şemalar; betik/veri şemaları asla. */
export function safeRedirectTarget(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > 4096) return null;
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (["javascript:", "data:", "file:", "blob:", "vbscript:", "about:"].includes(url.protocol)) return null;
  if (url.protocol === "http:" && !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) return null;
  return url.href;
}

/** Ekranda gösterilecek hesap e-postası: yerel kısmın ilk iki karakteri kalır, alan adı açık ("yu***@gmail.com"). */
export function maskAccountEmail(email: string | null | undefined): string {
  const value = typeof email === "string" ? email.trim() : "";
  const at = value.lastIndexOf("@");
  if (at < 1 || at === value.length - 1) return "";
  const local = value.slice(0, at);
  const keep = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${keep}***${value.slice(at)}`;
}

/** {email} gibi yer tutucuları doldurur. */
export function fillCopy(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? values[key] : match));
}

/** API'nin alan adıyla doğruladığı istemci (yalnız CIMD + aynı https ana makinesi); değilse null. */
export function verifiedDomainOf(client: { verified?: boolean; verified_domain?: string } | undefined | null): string | null {
  const domain = client?.verified === true && typeof client.verified_domain === "string" ? client.verified_domain.trim() : "";
  return /^[a-z0-9.-]{1,253}$/i.test(domain) ? domain : null;
}

export function redirectHostOf(client: { host_of_redirect?: string; redirectHost?: string } | undefined | null): string {
  return client?.host_of_redirect ?? client?.redirectHost ?? "";
}

export type KnownClient = "Claude" | "ChatGPT" | "Cursor" | "VS Code" | "local";

/** Yönlendirme adresini tanınmış istemci ailelerine eşler; tam ana makine/şema eşleşmesi (benzer alan adları null döner). */
export function knownClientHost(redirectUri: unknown): KnownClient | null {
  if (typeof redirectUri !== "string" || redirectUri.length === 0 || redirectUri.length > 4096) return null;
  let url: URL;
  try { url = new URL(redirectUri); } catch { return null; }
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  const under = (base: string) => host === base || host.endsWith(`.${base}`);
  if (url.protocol === "https:") {
    if (under("claude.ai")) return "Claude";
    if (host === "chatgpt.com" || under("openai.com")) return "ChatGPT";
    return null;
  }
  if (url.protocol === "cursor:") return "Cursor";
  if (url.protocol === "vscode:" || url.protocol === "vscode-insiders:") return "VS Code";
  if (url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(host)) return "local";
  return null;
}

/** Önizleme ve onay hata kodlarını metin anahtarına çevirir. */
export function oauthErrorKey(code: string | undefined | null, httpStatus?: number): string {
  switch (code) {
    case "ADMIN_MFA_REQUIRED": return "err_ADMIN_MFA_REQUIRED";
    case "INVALID_CLIENT":
    case "CLIENT_NOT_FOUND":
    case "CLIENT_METADATA_INVALID": return "err_INVALID_CLIENT";
    case "INVALID_REDIRECT_URI":
    case "REDIRECT_URI_MISMATCH": return "err_INVALID_REDIRECT";
    case "INVALID_SCOPE": return "err_INVALID_SCOPE";
    case "INVALID_RESOURCE":
    case "INVALID_TARGET": return "err_INVALID_RESOURCE";
    case "INVALID_REQUEST":
    case "INVALID_CODE_CHALLENGE":
    case "UNSUPPORTED_RESPONSE_TYPE": return "err_INVALID_REQUEST";
    case "REAUTH_INVALID":
    case "INVALID_CREDENTIALS": return "err_REAUTH";
    case "RATE_LIMITED":
    case "TOO_MANY_ATTEMPTS": return "err_RATE_LIMITED";
    case "GRANT_LIMIT": return "err_GRANT_LIMIT";
    case "APPROVAL_NOT_PENDING": return "err_NOT_PENDING";
    case "NETWORK": return "err_NETWORK";
    default: return httpStatus === 404 ? "err_DISABLED" : "err_generic";
  }
}

/** Kalan süre `mm:ss`; süre dolduysa `00:00`. */
export function formatCountdown(msRemaining: number): string {
  const total = Math.max(0, Math.ceil((Number.isFinite(msRemaining) ? msRemaining : 0) / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export type ApprovalState = "pending" | "approved" | "denied" | "expired" | "used";

/** API durumunu ve süreyi tek bir görünür duruma indirger; bilinmeyen durum beklemede sayılmaz. */
export function approvalState(status: string | undefined, expiresAt: string | undefined, now: number): ApprovalState {
  switch ((status ?? "").toLowerCase()) {
    case "approved": return expiresAt && Date.parse(expiresAt) <= now ? "expired" : "approved";
    case "denied": return "denied";
    case "used": return "used";
    case "expired": return "expired";
    case "pending":
      return expiresAt && Date.parse(expiresAt) <= now ? "expired" : "pending";
    default: return "expired";
  }
}

export type ActionKind = "createProject" | "setDomain" | "removeDomain" | "rollback" | "envDelete" | "commitDeploy" | "deploy" | "other";

export function actionKind(kind: string | undefined): ActionKind {
  const k = (kind ?? "").toLowerCase().replace(/[^a-z]/g, "");
  // Yeni eylemler, alt dize eşleşmesi yapan eskilerden önce denetlenir.
  if (k === "createproject") return "createProject";
  if (k === "setdomain") return "setDomain";
  if (k === "removedomain") return "removeDomain";
  if (k.includes("rollback")) return "rollback";
  if (k.includes("env")) return "envDelete";
  if (k.includes("commit")) return "commitDeploy";
  if (k.includes("deploy")) return "deploy";
  return "other";
}

/** Eylem türünün kısa başlığı (5 dilde yerelleştirilmiş). */
export function actionLabel(action: { kind?: string } | undefined, copy: OAuthCopy): string {
  switch (actionKind(action?.kind)) {
    case "createProject": return copy.act_createProject;
    case "setDomain": return copy.act_setDomain;
    case "removeDomain": return copy.act_removeDomain;
    case "rollback": return copy.act_rollback;
    case "envDelete": return copy.act_envDelete;
    case "commitDeploy": return copy.act_commitDeploy;
    case "deploy": return copy.act_deploy;
    default: return action?.kind || copy.act_other;
  }
}

export type ApprovalActionInfo = { kind?: string; projectName?: string; detail?: string; repoUrl?: string; branch?: string; domain?: string };

/** Onay sayfasındaki ayrıntı satırları: `create_project` için `projectName` proje değil hizmet adıdır. */
export function approvalRows(action: ApprovalActionInfo | undefined, copy: OAuthCopy): { key: string; label: string; value: string }[] {
  const rows: { key: string; label: string; value: string }[] = [];
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const kind = actionKind(action?.kind);
  if (text(action?.projectName)) rows.push({ key: "project", label: kind === "createProject" ? copy.service : copy.project, value: text(action?.projectName) });
  if (kind === "createProject") {
    if (text(action?.repoUrl)) rows.push({ key: "repo", label: copy.repository, value: text(action?.repoUrl) });
    if (text(action?.branch)) rows.push({ key: "branch", label: copy.branch, value: text(action?.branch) });
  }
  if ((kind === "setDomain" || kind === "removeDomain") && text(action?.domain)) rows.push({ key: "domain", label: copy.domain, value: text(action?.domain) });
  return rows;
}

/** Eylemi tek okunur cümleye çevirir: API'nin `detail` cümlesi varsa o, yoksa tür başlığı. */
export function describeAction(action: { kind?: string; detail?: string } | undefined, copy: OAuthCopy): string {
  const detail = (action?.detail ?? "").trim();
  return detail || actionLabel(action, copy);
}

export const oauthCopy: Record<OAuthLang, OAuthCopy> = {
  tr: {
    localApp: "Bu bilgisayardaki bir uygulama", viaApp: "{app} üzerinden", unknownTitle: "Dikkat: tanınmayan uygulama", unknownWarn: "Bu bağlantı tanınmış bir uygulamaya (Claude, Cursor, VS Code, ChatGPT veya bu bilgisayardaki bir uygulama) ait değil. Bu bağlantıyı size başka biri gönderdiyse izin vermeyin.", unknownAck: "Bu uygulamayı tanıyorum ve kendim başlattım", unverifiedKnownNote: "Bu tanınmış bir uygulamaya benziyor, ancak kimliği doğrulanmadı. Yalnız kendi başlattığınız bir bağlantıya izin verin.",
    pageTitle: "Ajan erişimi — DeployVera", wants: "DeployVera hesabınıza erişmek istiyor", redirectsTo: "Yönlendirilecek adres", unverified: "Doğrulanmamış uygulama",
    unverifiedNote: "Bu uygulamanın kimliği DeployVera tarafından doğrulanmadı. Yalnız tanıdığınız bir uygulamaya izin verin.",
    scopeNotRequested: "Bu uygulama bunu istemedi.", scopesLabel: "Yetkiler", scope_read: "Okuma", scope_deploy: "Dağıtım", scope_env: "Ortam değişkenleri", scopeDeployHelp: "Ajan dağıtım başlatabilir; yeni proje oluşturma ve alan adı bağlama onayınızla yapılır.", scopeReadHelp: "Her zaman açık.", scopeEnvHelp: "Ajan ortam değişkeni yazabilir; değerleri hiçbir zaman geri okuyamaz.",
    durationLabel: "Bağlantı süresi", days: "gün", requireApproval: "Her dağıtımda onay iste", requireApprovalHelp: "Açıkken her dağıtım için sizden ayrıca onay istenir.",
    allow: "İzin ver", deny: "Reddet", working: "İşleniyor…", loading: "İstek doğrulanıyor…", redirecting: "Uygulamaya yönlendiriliyorsunuz…",
    errTitle: "Yetkilendirme isteği işlenemedi", mfaLink: "İki adımlı doğrulamaya git", backToPanel: "Panele dön",
    err_ADMIN_MFA_REQUIRED: "Yönetici hesabında ajan erişimi için önce iki adımlı doğrulamayı açın.",
    err_INVALID_CLIENT: "Uygulama tanınmadı veya bilgileri doğrulanamadı.", err_INVALID_REDIRECT: "Yönlendirme adresi bu uygulama için kayıtlı değil.",
    err_INVALID_SCOPE: "İstenen yetkiler geçersiz.", err_INVALID_RESOURCE: "İstenen kaynak geçersiz.", err_INVALID_REQUEST: "Yetkilendirme isteği eksik veya hatalı.",
    err_REAUTH: "Doğrulama başarısız. Lütfen tekrar deneyin.", err_RATE_LIMITED: "Çok fazla deneme yapıldı. Lütfen biraz bekleyin.", err_NETWORK: "Sunucuya ulaşılamadı. Bağlantınızı denetleyin.",
    err_GRANT_LIMIT: "Etkin bağlantı sınırına ulaşıldı. Önce kullanılmayan bir bağlantıyı kesin.", err_NOT_PENDING: "Bu istek artık beklemede değil; sayfayı yenileyin.",
    err_DISABLED: "Ajan ile giriş bu ortamda etkin değil.", err_generic: "İşlem tamamlanamadı. Lütfen tekrar deneyin.",
    apprTitle: "Ajan işlemi onayı", apprIntro: "Bir ajan aşağıdaki işlemi yapmak istiyor.", project: "Proje", action: "İşlem", requestedBy: "İsteyen", requestedAt: "İstek zamanı", expiresIn: "Kalan süre",
    approve: "Onayla", approvedTitle: "Onaylandı", approvedText: "Ajan işlemi şimdi tamamlayabilir, bu sekmeyi kapatabilirsiniz.",
    deniedTitle: "Reddedildi", deniedText: "Bu işlem reddedildi; ajan işlemi yapamaz.", expiredTitle: "Süresi doldu", expiredText: "Bu onay isteğinin süresi doldu. Gerekirse ajandan işlemi yeniden başlatmasını isteyin.",
    usedTitle: "Zaten kullanıldı", usedText: "Bu onay daha önce kullanıldı.", verifiedBadge: "Doğrulandı: {host}", verifiedNote: "Bu uygulamanın kimliği {host} alan adı üzerinden doğrulandı.", signedInAs: "{email} hesabıyla giriş yaptınız.", switchAccount: "Başka hesapla bağla", notFoundAccount: "Şu an {email} hesabıyla giriş yaptınız; bu onay başka bir hesaba ait olabilir.", changeAccount: "Hesap değiştir", notFoundTitle: "Onay isteği bulunamadı", notFoundText: "Bağlantı geçersiz olabilir ya da başka bir hesaba ait.",
    unknownApp: "Bilinmeyen ajan", loadFailed: "Onay isteği yüklenemedi.",
    act_rollback: "Önceki sürüme geri dönülecek", act_envDelete: "Ortam değişkeni silinecek", act_commitDeploy: "Seçilen commit dağıtılacak", act_deploy: "Dağıtım başlatılacak", act_createProject: "Yeni proje oluşturulacak", act_setDomain: "Alan adı bağlanacak", act_removeDomain: "Alan adı kaldırılacak", act_other: "Bilinmeyen işlem",
    service: "Hizmet", repository: "Depo", branch: "Dal", domain: "Alan adı",
  },
  en: {
    localApp: "An app on this computer", viaApp: "via {app}", unknownTitle: "Warning: unrecognised app", unknownWarn: "This link does not belong to a known app (Claude, Cursor, VS Code, ChatGPT or an app on this computer). If someone else sent you this link, do not allow it.", unknownAck: "I recognise this app and started this myself", unverifiedKnownNote: "This looks like a known app, but its identity is not verified. Only allow a link you started yourself.",
    pageTitle: "Agent access — DeployVera", wants: "wants to access your DeployVera account", redirectsTo: "Redirects to", unverified: "Unverified app",
    unverifiedNote: "DeployVera has not verified this app's identity. Only allow an app you recognise.",
    scopeNotRequested: "This app did not request it.", scopesLabel: "Permissions", scope_read: "Read", scope_deploy: "Deploy", scope_env: "Environment variables", scopeDeployHelp: "The agent can start deployments; creating projects and connecting domains happen only with your approval.", scopeReadHelp: "Always on.", scopeEnvHelp: "The agent can write environment variables but can never read their values back.",
    durationLabel: "Connection duration", days: "days", requireApproval: "Ask for approval on every deploy", requireApprovalHelp: "When on, each deployment needs your separate approval.",
    allow: "Allow", deny: "Deny", working: "Working…", loading: "Checking the request…", redirecting: "Redirecting you to the app…",
    errTitle: "The authorization request could not be processed", mfaLink: "Go to two-factor setup", backToPanel: "Back to the panel",
    err_ADMIN_MFA_REQUIRED: "For agent access on an administrator account, first turn on two-factor authentication.",
    err_INVALID_CLIENT: "The app is not recognised or its details could not be verified.", err_INVALID_REDIRECT: "The redirect address is not registered for this app.",
    err_INVALID_SCOPE: "The requested permissions are invalid.", err_INVALID_RESOURCE: "The requested resource is invalid.", err_INVALID_REQUEST: "The authorization request is incomplete or malformed.",
    err_REAUTH: "Verification failed. Please try again.", err_RATE_LIMITED: "Too many attempts. Please wait a moment.", err_NETWORK: "Could not reach the server. Check your connection.",
    err_GRANT_LIMIT: "The active connection limit was reached. Disconnect an unused app first.", err_NOT_PENDING: "This request is no longer pending; reload the page.",
    err_DISABLED: "Agent sign-in is not enabled in this environment.", err_generic: "The action could not be completed. Please try again.",
    apprTitle: "Agent action approval", apprIntro: "An agent wants to perform the action below.", project: "Project", action: "Action", requestedBy: "Requested by", requestedAt: "Requested", expiresIn: "Time left",
    approve: "Approve", approvedTitle: "Approved", approvedText: "The agent can now finish the action; you can close this tab.",
    deniedTitle: "Denied", deniedText: "This action was denied; the agent cannot perform it.", expiredTitle: "Expired", expiredText: "This approval request has expired. If needed, ask the agent to start the action again.",
    usedTitle: "Already used", usedText: "This approval has already been used.", verifiedBadge: "Verified: {host}", verifiedNote: "This app’s identity was verified through the {host} domain.", signedInAs: "Signed in as {email}.", switchAccount: "Connect a different account", notFoundAccount: "You are signed in as {email}; this approval may belong to another account.", changeAccount: "Switch account", notFoundTitle: "Approval request not found", notFoundText: "The link may be invalid or belong to another account.",
    unknownApp: "Unknown agent", loadFailed: "The approval request could not be loaded.",
    act_rollback: "Roll back to an earlier version", act_envDelete: "Delete environment variable", act_commitDeploy: "Deploy the selected commit", act_deploy: "Start a deployment", act_createProject: "Create a new project", act_setDomain: "Attach a custom domain", act_removeDomain: "Remove the custom domain", act_other: "Unknown action",
    service: "Service", repository: "Repository", branch: "Branch", domain: "Domain",
  },
  de: {
    localApp: "Eine App auf diesem Computer", viaApp: "über {app}", unknownTitle: "Achtung: unbekannte App", unknownWarn: "Dieser Link gehört zu keiner bekannten App (Claude, Cursor, VS Code, ChatGPT oder eine App auf diesem Computer). Wenn Ihnen jemand anderes diesen Link geschickt hat, erlauben Sie ihn nicht.", unknownAck: "Ich kenne diese App und habe den Vorgang selbst gestartet", unverifiedKnownNote: "Dies sieht nach einer bekannten App aus, ihre Identität ist jedoch nicht verifiziert. Erlauben Sie nur Links, die Sie selbst gestartet haben.",
    pageTitle: "Agent-Zugriff — DeployVera", wants: "möchte auf Ihr DeployVera-Konto zugreifen", redirectsTo: "Weiterleitung an", unverified: "Nicht verifizierte App",
    unverifiedNote: "DeployVera hat die Identität dieser App nicht verifiziert. Erlauben Sie nur Apps, die Sie kennen.",
    scopeNotRequested: "Diese App hat sie nicht angefordert.", scopesLabel: "Berechtigungen", scope_read: "Lesen", scope_deploy: "Bereitstellen", scope_env: "Umgebungsvariablen", scopeDeployHelp: "Der Agent kann Bereitstellungen starten; Projekte anlegen und Domains verbinden ist nur mit Ihrer Freigabe möglich.", scopeReadHelp: "Immer aktiv.", scopeEnvHelp: "Der Agent kann Umgebungsvariablen schreiben, die Werte aber nie wieder auslesen.",
    durationLabel: "Verbindungsdauer", days: "Tage", requireApproval: "Bei jeder Bereitstellung Freigabe verlangen", requireApprovalHelp: "Wenn aktiv, benötigt jede Bereitstellung Ihre gesonderte Freigabe.",
    allow: "Erlauben", deny: "Ablehnen", working: "Wird verarbeitet…", loading: "Anfrage wird geprüft…", redirecting: "Sie werden zur App weitergeleitet…",
    errTitle: "Die Autorisierungsanfrage konnte nicht verarbeitet werden", mfaLink: "Zur Zwei-Faktor-Einrichtung", backToPanel: "Zurück zum Panel",
    err_ADMIN_MFA_REQUIRED: "Für Agent-Zugriff mit einem Administratorkonto aktivieren Sie zuerst die Zwei-Faktor-Authentifizierung.",
    err_INVALID_CLIENT: "Die App ist unbekannt oder ihre Angaben konnten nicht verifiziert werden.", err_INVALID_REDIRECT: "Die Weiterleitungsadresse ist für diese App nicht registriert.",
    err_INVALID_SCOPE: "Die angeforderten Berechtigungen sind ungültig.", err_INVALID_RESOURCE: "Die angeforderte Ressource ist ungültig.", err_INVALID_REQUEST: "Die Autorisierungsanfrage ist unvollständig oder fehlerhaft.",
    err_REAUTH: "Bestätigung fehlgeschlagen. Bitte erneut versuchen.", err_RATE_LIMITED: "Zu viele Versuche. Bitte kurz warten.", err_NETWORK: "Server nicht erreichbar. Prüfen Sie Ihre Verbindung.",
    err_GRANT_LIMIT: "Das Limit aktiver Verbindungen ist erreicht. Trennen Sie zuerst eine ungenutzte App.", err_NOT_PENDING: "Diese Anfrage ist nicht mehr ausstehend; laden Sie die Seite neu.",
    err_DISABLED: "Die Agent-Anmeldung ist in dieser Umgebung nicht aktiviert.", err_generic: "Die Aktion konnte nicht abgeschlossen werden. Bitte erneut versuchen.",
    apprTitle: "Freigabe einer Agent-Aktion", apprIntro: "Ein Agent möchte die folgende Aktion ausführen.", project: "Projekt", action: "Aktion", requestedBy: "Angefragt von", requestedAt: "Angefragt", expiresIn: "Verbleibende Zeit",
    approve: "Freigeben", approvedTitle: "Freigegeben", approvedText: "Der Agent kann die Aktion jetzt abschließen; Sie können diesen Tab schließen.",
    deniedTitle: "Abgelehnt", deniedText: "Diese Aktion wurde abgelehnt; der Agent kann sie nicht ausführen.", expiredTitle: "Abgelaufen", expiredText: "Diese Freigabeanfrage ist abgelaufen. Bitten Sie den Agenten bei Bedarf, die Aktion erneut zu starten.",
    usedTitle: "Bereits verwendet", usedText: "Diese Freigabe wurde bereits verwendet.", verifiedBadge: "Verifiziert: {host}", verifiedNote: "Die Identität dieser App wurde über die Domain {host} verifiziert.", signedInAs: "Angemeldet als {email}.", switchAccount: "Mit anderem Konto verbinden", notFoundAccount: "Sie sind als {email} angemeldet; diese Freigabe gehört möglicherweise zu einem anderen Konto.", changeAccount: "Konto wechseln", notFoundTitle: "Freigabeanfrage nicht gefunden", notFoundText: "Der Link ist möglicherweise ungültig oder gehört zu einem anderen Konto.",
    unknownApp: "Unbekannter Agent", loadFailed: "Die Freigabeanfrage konnte nicht geladen werden.",
    act_rollback: "Auf eine frühere Version zurücksetzen", act_envDelete: "Umgebungsvariable löschen", act_commitDeploy: "Ausgewählten Commit bereitstellen", act_deploy: "Bereitstellung starten", act_createProject: "Neues Projekt wird erstellt", act_setDomain: "Eigene Domain wird verbunden", act_removeDomain: "Eigene Domain wird entfernt", act_other: "Unbekannte Aktion",
    service: "Dienst", repository: "Repository", branch: "Branch", domain: "Domain",
  },
  fr: {
    localApp: "Une application sur cet ordinateur", viaApp: "via {app}", unknownTitle: "Attention : application inconnue", unknownWarn: "Ce lien n’appartient à aucune application connue (Claude, Cursor, VS Code, ChatGPT ou une application sur cet ordinateur). Si quelqu’un d’autre vous a envoyé ce lien, ne l’autorisez pas.", unknownAck: "Je reconnais cette application et j’ai lancé cette demande moi-même", unverifiedKnownNote: "Cela ressemble à une application connue, mais son identité n’est pas vérifiée. N’autorisez qu’un lien que vous avez lancé vous-même.",
    pageTitle: "Accès agent — DeployVera", wants: "souhaite accéder à votre compte DeployVera", redirectsTo: "Redirige vers", unverified: "Application non vérifiée",
    unverifiedNote: "DeployVera n’a pas vérifié l’identité de cette application. N’autorisez qu’une application que vous connaissez.",
    scopeNotRequested: "Cette application ne l’a pas demandée.", scopesLabel: "Autorisations", scope_read: "Lecture", scope_deploy: "Déploiement", scope_env: "Variables d’environnement", scopeDeployHelp: "L’agent peut lancer des déploiements ; la création de projets et la connexion de domaines se font uniquement avec votre approbation.", scopeReadHelp: "Toujours activée.", scopeEnvHelp: "L’agent peut écrire des variables d’environnement, mais ne peut jamais relire leurs valeurs.",
    durationLabel: "Durée de la connexion", days: "jours", requireApproval: "Demander une approbation à chaque déploiement", requireApprovalHelp: "Si activé, chaque déploiement nécessite votre approbation distincte.",
    allow: "Autoriser", deny: "Refuser", working: "Traitement…", loading: "Vérification de la demande…", redirecting: "Redirection vers l’application…",
    errTitle: "La demande d’autorisation n’a pas pu être traitée", mfaLink: "Aller à la configuration 2FA", backToPanel: "Retour au panneau",
    err_ADMIN_MFA_REQUIRED: "Pour un accès agent avec un compte administrateur, activez d’abord l’authentification à deux facteurs.",
    err_INVALID_CLIENT: "L’application est inconnue ou ses informations n’ont pas pu être vérifiées.", err_INVALID_REDIRECT: "L’adresse de redirection n’est pas enregistrée pour cette application.",
    err_INVALID_SCOPE: "Les autorisations demandées sont invalides.", err_INVALID_RESOURCE: "La ressource demandée est invalide.", err_INVALID_REQUEST: "La demande d’autorisation est incomplète ou mal formée.",
    err_REAUTH: "Échec de la vérification. Veuillez réessayer.", err_RATE_LIMITED: "Trop de tentatives. Veuillez patienter un instant.", err_NETWORK: "Serveur injoignable. Vérifiez votre connexion.",
    err_GRANT_LIMIT: "La limite de connexions actives est atteinte. Déconnectez d’abord une application inutilisée.", err_NOT_PENDING: "Cette demande n’est plus en attente ; rechargez la page.",
    err_DISABLED: "La connexion par agent n’est pas activée dans cet environnement.", err_generic: "L’action n’a pas pu aboutir. Veuillez réessayer.",
    apprTitle: "Approbation d’une action d’agent", apprIntro: "Un agent souhaite effectuer l’action ci-dessous.", project: "Projet", action: "Action", requestedBy: "Demandé par", requestedAt: "Demandé", expiresIn: "Temps restant",
    approve: "Approuver", approvedTitle: "Approuvé", approvedText: "L’agent peut maintenant terminer l’action ; vous pouvez fermer cet onglet.",
    deniedTitle: "Refusé", deniedText: "Cette action a été refusée ; l’agent ne peut pas l’effectuer.", expiredTitle: "Expiré", expiredText: "Cette demande d’approbation a expiré. Si besoin, demandez à l’agent de relancer l’action.",
    usedTitle: "Déjà utilisée", usedText: "Cette approbation a déjà été utilisée.", verifiedBadge: "Vérifiée : {host}", verifiedNote: "L’identité de cette application a été vérifiée via le domaine {host}.", signedInAs: "Connecté en tant que {email}.", switchAccount: "Connecter un autre compte", notFoundAccount: "Vous êtes connecté en tant que {email} ; cette approbation appartient peut-être à un autre compte.", changeAccount: "Changer de compte", notFoundTitle: "Demande d’approbation introuvable", notFoundText: "Le lien est peut-être invalide ou appartient à un autre compte.",
    unknownApp: "Agent inconnu", loadFailed: "La demande d’approbation n’a pas pu être chargée.",
    act_rollback: "Revenir à une version antérieure", act_envDelete: "Supprimer la variable d’environnement", act_commitDeploy: "Déployer le commit sélectionné", act_deploy: "Lancer un déploiement", act_createProject: "Créer un nouveau projet", act_setDomain: "Connecter un domaine personnalisé", act_removeDomain: "Supprimer le domaine personnalisé", act_other: "Action inconnue",
    service: "Service", repository: "Dépôt", branch: "Branche", domain: "Domaine",
  },
  zh: {
    localApp: "此电脑上的应用", viaApp: "通过 {app}", unknownTitle: "警告：无法识别的应用", unknownWarn: "此链接不属于任何已知应用（Claude、Cursor、VS Code、ChatGPT 或此电脑上的应用）。如果此链接是他人发给您的，请勿授权。", unknownAck: "我认识此应用，且由我本人发起", unverifiedKnownNote: "这看起来像是已知应用，但其身份未经验证。请仅授权由您本人发起的链接。",
    pageTitle: "代理访问 — DeployVera", wants: "请求访问您的 DeployVera 账户", redirectsTo: "将跳转至", unverified: "未验证的应用",
    unverifiedNote: "DeployVera 未验证此应用的身份。请仅授权您认识的应用。",
    scopeNotRequested: "此应用未请求该权限。", scopesLabel: "权限", scope_read: "读取", scope_deploy: "部署", scope_env: "环境变量", scopeDeployHelp: "代理可以启动部署；新建项目和绑定域名需经您确认。", scopeReadHelp: "始终开启。", scopeEnvHelp: "代理可以写入环境变量，但永远无法读回其值。",
    durationLabel: "连接时长", days: "天", requireApproval: "每次部署都需要确认", requireApprovalHelp: "开启后，每次部署都需要您单独确认。",
    allow: "允许", deny: "拒绝", working: "处理中…", loading: "正在验证请求…", redirecting: "正在跳转回应用…",
    errTitle: "无法处理授权请求", mfaLink: "前往双重验证设置", backToPanel: "返回控制面板",
    err_ADMIN_MFA_REQUIRED: "要在管理员账户上使用代理访问，请先启用双重验证。",
    err_INVALID_CLIENT: "无法识别该应用，或无法验证其信息。", err_INVALID_REDIRECT: "该跳转地址未为此应用注册。",
    err_INVALID_SCOPE: "请求的权限无效。", err_INVALID_RESOURCE: "请求的资源无效。", err_INVALID_REQUEST: "授权请求不完整或格式有误。",
    err_REAUTH: "验证失败，请重试。", err_RATE_LIMITED: "尝试次数过多，请稍候。", err_NETWORK: "无法连接服务器，请检查网络。",
    err_GRANT_LIMIT: "已达到有效连接数上限，请先断开不用的应用。", err_NOT_PENDING: "此请求已不再待处理，请刷新页面。",
    err_DISABLED: "此环境未启用代理登录。", err_generic: "操作未能完成，请重试。",
    apprTitle: "代理操作确认", apprIntro: "有代理请求执行以下操作。", project: "项目", action: "操作", requestedBy: "请求方", requestedAt: "请求时间", expiresIn: "剩余时间",
    approve: "确认", approvedTitle: "已确认", approvedText: "代理现在可以完成该操作，您可以关闭此标签页。",
    deniedTitle: "已拒绝", deniedText: "该操作已被拒绝，代理无法执行。", expiredTitle: "已过期", expiredText: "此确认请求已过期。如有需要，请让代理重新发起该操作。",
    usedTitle: "已使用", usedText: "此确认已被使用。", verifiedBadge: "已验证：{host}", verifiedNote: "此应用的身份已通过 {host} 域名验证。", signedInAs: "当前登录账户：{email}。", switchAccount: "连接其他账户", notFoundAccount: "您当前以 {email} 登录；此确认可能属于其他账户。", changeAccount: "切换账户", notFoundTitle: "未找到确认请求", notFoundText: "链接可能无效，或属于其他账户。",
    unknownApp: "未知代理", loadFailed: "无法加载确认请求。",
    act_rollback: "回退到先前版本", act_envDelete: "删除环境变量", act_commitDeploy: "部署所选提交", act_deploy: "开始部署", act_createProject: "将创建新项目", act_setDomain: "将绑定自定义域名", act_removeDomain: "将移除自定义域名", act_other: "未知操作",
    service: "服务", repository: "代码仓库", branch: "分支", domain: "域名",
  },
};
