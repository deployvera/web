// Node birim testlerinde `import.meta.env` yoktur; Vite derlemesinde bu ifade değişkenlerle değiştirilir.
const env: Record<string, string | undefined> = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

/**
 * Dış adres tabanı (build-time). API'nin INTERNAL_PUBLIC_APP_BASE_DOMAIN / INTERNAL_PUBLIC_APP_SCHEME değerleriyle
 * aynı olmalı; yalnız onay penceresinde ÖNİZLEME içindir, gerçek adresi API üretir.
 */
export const internalPublicBaseDomain =
  String(env.VITE_INTERNAL_PUBLIC_APP_BASE_DOMAIN || "").trim().toLowerCase().replace(/^[a-z][a-z0-9+.-]*:\/\//, "").replace(/\/.*$/, "").replace(/^\.+|\.+$/g, "") || "app.example.com";
export const internalPublicScheme = String(env.VITE_INTERNAL_PUBLIC_APP_SCHEME || "https").trim().toLowerCase() === "http" ? "http" : "https";

/**
 * Internal Workspace: uygulamanın dış ağa (internete) açılması. Saf yardımcılar + 5 dilli metinler.
 * Kural sunucudadır (yalnız yönetici, API 403 PUBLIC_EXPOSURE_ADMIN_ONLY); burası yalnızca arayüzdür.
 */

export type Localized = { tr: string; en: string; de: string; fr: string; zh: string };

/** API ile aynı biçim: küçük harf/rakam/tire, en çok 40 karakter, tireyle başlayıp bitmez. */
export const PUBLIC_LABEL_PATTERN = /^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$/;
/** API `INTERNAL_RESERVED_LABELS` ile aynı (yalnız anlık uyarı; karar API'de). */
export const RESERVED_PUBLIC_LABELS = ["workspace", "api", "panel", "www", "admin", "mail", "coolify", "traefik"] as const;

export type LabelCheck = "ok" | "empty" | "invalid" | "reserved";

/** Boş = varsayılan (iç adresin etiketi) kullanılır. */
export function checkPublicLabel(input: string): LabelCheck {
  const label = String(input ?? "").trim().toLowerCase();
  if (!label) return "empty";
  if (!PUBLIC_LABEL_PATTERN.test(label)) return "invalid";
  if ((RESERVED_PUBLIC_LABELS as readonly string[]).includes(label)) return "reserved";
  return "ok";
}

const slug = (value: string) => String(value ?? "")
  .replace(/İ/g, "i").replace(/I/g, "i").toLowerCase()
  .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/g, "");

/** Önerilen etiket: iç adresin ilk etiketi (`erp` <- http://erp.workspace.example.com), yoksa addan. */
export function defaultPublicLabel(internalUrl: string | null | undefined, name: string): string {
  try {
    const host = new URL(String(internalUrl ?? "")).hostname.toLowerCase();
    const first = host.split(".")[0];
    if (host.includes(".") && PUBLIC_LABEL_PATTERN.test(first)) return first;
  } catch { /* geçersiz adres */ }
  return slug(name) || "app";
}

export const publicHostFor = (label: string) => `${label.trim().toLowerCase()}.${internalPublicBaseDomain}`;
export const publicUrlFor = (label: string) => `${internalPublicScheme}://${publicHostFor(label)}`;

/** Kayıtlı `public_domain` (ana bilgisayar adı) -> bağlantı; boşsa null. Yalnız geçerli ana bilgisayar adları. */
export function publicUrlFromHost(host: string | null | undefined): string | null {
  const value = String(host ?? "").trim().toLowerCase();
  if (!value || !/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(value)) return null;
  return `${internalPublicScheme}://${value}`;
}

export const fill = (text: string, vars: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? "");

export const publicAccessCopy = {
  title: { tr: "Dış ağ erişimi", en: "External network access", de: "Zugriff von außen", fr: "Accès depuis l’extérieur", zh: "外部网络访问" },
  closed: { tr: "Dış ağa kapalı. Yalnızca yöneticiler açabilir.", en: "Closed to the external network. Only administrators can open it.", de: "Für das externe Netz gesperrt. Nur Administratoren können es öffnen.", fr: "Fermé au réseau externe. Seuls les administrateurs peuvent l’ouvrir.", zh: "未对外网开放。仅管理员可以开放。" },
  open: { tr: "Dış ağa açık", en: "Open to the external network", de: "Für das externe Netz geöffnet", fr: "Ouvert au réseau externe", zh: "已对外网开放" },
  closedAdmin: { tr: "Dış ağa kapalı (yalnızca şirket içi)", en: "Closed to the external network (internal only)", de: "Für das externe Netz gesperrt (nur intern)", fr: "Fermé au réseau externe (interne uniquement)", zh: "未对外网开放（仅限内部）" },
  internalAddress: { tr: "İç adres", en: "Internal address", de: "Interne Adresse", fr: "Adresse interne", zh: "内部地址" },
  publicAddress: { tr: "Dış adres", en: "Public address", de: "Öffentliche Adresse", fr: "Adresse publique", zh: "外部地址" },
  subdomain: { tr: "Alt alan adı (isteğe bağlı)", en: "Subdomain (optional)", de: "Subdomain (optional)", fr: "Sous-domaine (facultatif)", zh: "子域名（可选）" },
  subdomainHint: { tr: "Boş bırakılırsa uygulamanın iç adresindeki ad kullanılır.", en: "If left empty, the name from the app's internal address is used.", de: "Wenn leer, wird der Name aus der internen Adresse der App verwendet.", fr: "Si vide, le nom de l’adresse interne de l’application est utilisé.", zh: "留空则使用应用内部地址中的名称。" },
  willCreate: { tr: "Oluşturulacak adres", en: "Address to be created", de: "Zu erstellende Adresse", fr: "Adresse qui sera créée", zh: "将创建的地址" },
  openButton: { tr: "Dış ağa aç", en: "Open to external network", de: "Für externes Netz öffnen", fr: "Ouvrir au réseau externe", zh: "对外网开放" },
  changeButton: { tr: "Adresi değiştir", en: "Change address", de: "Adresse ändern", fr: "Changer l’adresse", zh: "更改地址" },
  closeButton: { tr: "Dış ağa kapat", en: "Close to external network", de: "Für externes Netz schließen", fr: "Fermer au réseau externe", zh: "对外网关闭" },
  confirmOpen: { tr: "Uygulama internete açılacak ve herkes {url} adresinden erişebilecek. Devam edilsin mi?", en: "The app will be opened to the internet and anyone can reach it at {url}. Continue?", de: "Die App wird für das Internet geöffnet und ist für alle unter {url} erreichbar. Fortfahren?", fr: "L’application sera ouverte à Internet et accessible à tous à l’adresse {url}. Continuer ?", zh: "应用将对互联网开放，任何人都可通过 {url} 访问。是否继续？" },
  confirmClose: { tr: "Dış ağ erişimi kapatılsın mı? Uygulama yalnızca şirket içinde erişilebilir kalır.", en: "Close external access? The app stays reachable only inside the company network.", de: "Externen Zugriff schließen? Die App bleibt nur im Firmennetz erreichbar.", fr: "Fermer l’accès externe ? L’application reste accessible uniquement dans le réseau de l’entreprise.", zh: "关闭外部访问？应用将仅在公司内部网络中可访问。" },
  opened: { tr: "Uygulama dış ağa açıldı", en: "The app is now open to the external network", de: "Die App ist jetzt für das externe Netz geöffnet", fr: "L’application est maintenant ouverte au réseau externe", zh: "应用已对外网开放" },
  closedDone: { tr: "Dış ağ erişimi kapatıldı", en: "External access closed", de: "Externer Zugriff geschlossen", fr: "Accès externe fermé", zh: "外部访问已关闭" },
  manageInAdmin: { tr: "Yönetim panelinden yönet", en: "Manage in the admin area", de: "Im Verwaltungsbereich verwalten", fr: "Gérer dans l’espace d’administration", zh: "在管理区域中管理" },
  unsupported: { tr: "Bu kaynak türü dış ağa açılamaz.", en: "This kind of resource cannot be opened to the external network.", de: "Diese Art von Ressource kann nicht für das externe Netz geöffnet werden.", fr: "Ce type de ressource ne peut pas être ouvert au réseau externe.", zh: "此类资源无法对外网开放。" },
  errors: {
    PUBLIC_SUBDOMAIN_INVALID: { tr: "Alt alan adı yalnız küçük harf, rakam ve tire içerebilir (en çok 40 karakter).", en: "The subdomain may only contain lowercase letters, digits and hyphens (up to 40 characters).", de: "Die Subdomain darf nur Kleinbuchstaben, Ziffern und Bindestriche enthalten (max. 40 Zeichen).", fr: "Le sous-domaine ne peut contenir que des minuscules, des chiffres et des tirets (40 caractères max.).", zh: "子域名只能包含小写字母、数字和连字符（最多 40 个字符）。" },
    PUBLIC_SUBDOMAIN_RESERVED: { tr: "Bu alt alan adı sistem için ayrılmıştır.", en: "This subdomain is reserved for the system.", de: "Diese Subdomain ist für das System reserviert.", fr: "Ce sous-domaine est réservé au système.", zh: "该子域名为系统保留。" },
    PUBLIC_SUBDOMAIN_TAKEN: { tr: "Bu alt alan adı başka bir uygulamada kullanılıyor.", en: "This subdomain is already used by another app.", de: "Diese Subdomain wird bereits von einer anderen App verwendet.", fr: "Ce sous-domaine est déjà utilisé par une autre application.", zh: "该子域名已被其他应用使用。" },
    PUBLIC_EXPOSURE_UNSUPPORTED: { tr: "Bu kaynak türü dış ağa açılamaz.", en: "This kind of resource cannot be opened to the external network.", de: "Diese Art von Ressource kann nicht für das externe Netz geöffnet werden.", fr: "Ce type de ressource ne peut pas être ouvert au réseau externe.", zh: "此类资源无法对外网开放。" },
    PUBLIC_EXPOSURE_ADMIN_ONLY: { tr: "Dış ağ erişimini yalnızca yöneticiler değiştirebilir.", en: "Only administrators can change external access.", de: "Nur Administratoren können den externen Zugriff ändern.", fr: "Seuls les administrateurs peuvent modifier l’accès externe.", zh: "只有管理员可以更改外部访问。" },
  } satisfies Record<string, Localized>,
};

/** API hata kodunu metne çevirir; bilinmeyen kod için null (çağıran genel hata mesajını kullanır). */
export function publicAccessErrorText(code: string | undefined): Localized | null {
  const map = publicAccessCopy.errors as Record<string, Localized>;
  return code && code in map ? map[code] : null;
}

export const pageCopy = {
  title: { tr: "Dış ağa açık uygulamalar", en: "Apps open to the external network", de: "Für das externe Netz geöffnete Apps", fr: "Applications ouvertes au réseau externe", zh: "对外网开放的应用" },
  lead: { tr: "İnternete açılan uygulamalar ve açan yönetici. Varsayılan olarak tüm uygulamalar yalnızca şirket içinde erişilebilir.", en: "Apps opened to the internet and the administrator who opened them. By default every app is reachable only inside the company network.", de: "Ins Internet geöffnete Apps und der öffnende Administrator. Standardmäßig sind alle Apps nur im Firmennetz erreichbar.", fr: "Applications ouvertes à Internet et administrateur qui les a ouvertes. Par défaut, toute application n’est accessible que dans le réseau de l’entreprise.", zh: "已对互联网开放的应用及开放它们的管理员。默认情况下所有应用仅在公司内部网络可访问。" },
  app: { tr: "Uygulama", en: "App", de: "App", fr: "Application", zh: "应用" },
  owner: { tr: "Sahibi", en: "Owner", de: "Eigentümer", fr: "Propriétaire", zh: "所有者" },
  exposedAt: { tr: "Açılış zamanı", en: "Opened at", de: "Geöffnet am", fr: "Ouvert le", zh: "开放时间" },
  exposedBy: { tr: "Açan yönetici", en: "Opened by", de: "Geöffnet von", fr: "Ouvert par", zh: "开放者" },
  actions: { tr: "İşlemler", en: "Actions", de: "Aktionen", fr: "Actions", zh: "操作" },
  empty: { tr: "Dış ağa açık uygulama yok", en: "No apps are open to the external network", de: "Keine Apps für das externe Netz geöffnet", fr: "Aucune application ouverte au réseau externe", zh: "没有对外网开放的应用" },
  details: { tr: "Ayrıntı", en: "Details", de: "Details", fr: "Détails", zh: "详情" },
};
