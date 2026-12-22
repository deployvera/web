/**
 * Hata takibi (error tracking) kartının saf yardımcıları ve beş dilli metni.
 * API sözleşmesi: GET/POST/DELETE /services/:id/error-tracking ve .../issues.
 * Yalnızca servis kimliği gönderilir; organizasyon/proje bilgisi ne istenir ne gösterilir.
 * Bu dosya bilerek bağımlılıksız: birim testleri doğrudan derleyip içe aktarır.
 */

export type Lang = "tr" | "en" | "de" | "fr" | "zh";
export type TrackingReason = "free_plan" | "trial_ended" | "not_configured" | null;
export type TrackingStatus = "active" | "suspended" | null;
export type IssueStatus = "unresolved" | "resolved" | "ignored";
export type IssueLevel = "fatal" | "error" | "warning" | "info" | "debug";

export type ErrorTrackingState = {
  eligible: boolean;
  reason: TrackingReason;
  enabled: boolean;
  status: TrackingStatus;
  dsn: string | null;
  webUrl?: string | null;
  ingestRateLimit: { count: number; windowSeconds: number } | null;
  retentionDays: number | null;
};

export type TrackingIssue = {
  id: string;
  title: string;
  culprit: string | null;
  level: string;
  count: number;
  firstSeen: string | null;
  lastSeen: string | null;
  status: IssueStatus;
  type?: string | null;
};

export type TrackingFrame = { filename?: string | null; function?: string | null; lineno?: number | null; colno?: number | null; inApp?: boolean };

export type TrackingEvent = {
  eventId: string;
  timestamp: string | null;
  message: string | null;
  platform: string | null;
  environment: string | null;
  release: string | null;
  tags: { key: string; value: string }[];
  request: { url: string | null; method: string | null } | null;
  exception: { type: string | null; value: string | null; frames: TrackingFrame[] } | null;
};

export type CardView = "hidden" | "free_plan" | "trial_ended" | "off" | "on" | "suspended";

/** Hangi kartın çizileceği; tek yerde, test edilebilir. */
export function cardView(state: ErrorTrackingState | null | undefined): CardView {
  if (!state) return "hidden";
  if (!state.eligible) {
    if (state.reason === "free_plan") return "free_plan";
    if (state.reason === "trial_ended") return "trial_ended";
    return "hidden"; // not_configured ya da bilinmeyen neden: özellik bu API'de yok
  }
  if (!state.enabled) return "off";
  return state.status === "suspended" ? "suspended" : "on";
}

/** Uygunluk reddi (403) gövdesinden kart durumu üretir. */
export function stateFromIneligible(reason: unknown): ErrorTrackingState {
  const known = reason === "free_plan" || reason === "trial_ended" ? reason : "not_configured";
  return { eligible: false, reason: known, enabled: false, status: null, dsn: null, ingestRateLimit: null, retentionDays: null };
}

export const ISSUE_TABS: IssueStatus[] = ["unresolved", "resolved", "ignored"];

/** Bir sorun için sunulan durum geçişleri (çözüldü / yoksay / yeniden aç). */
export function nextStatuses(status: IssueStatus): IssueStatus[] {
  return status === "unresolved" ? ["resolved", "ignored"] : ["unresolved"];
}

export function isIssueStatus(value: unknown): value is IssueStatus {
  return value === "unresolved" || value === "resolved" || value === "ignored";
}

/** Seviye rozeti tonu: status-pill data-tone değerlerine eşlenir. */
export function levelTone(level: string): "red" | "amber" | "blue" | "neutral" {
  switch (level) {
    case "fatal":
    case "error": return "red";
    case "warning": return "amber";
    case "info": return "blue";
    default: return "neutral";
  }
}

const LEVELS: IssueLevel[] = ["fatal", "error", "warning", "info", "debug"];
export function normalizeLevel(level: string): IssueLevel {
  const value = String(level ?? "").toLowerCase();
  return (LEVELS as string[]).includes(value) ? (value as IssueLevel) : "error";
}

/** DSN içindeki gizli anahtarı maskeler; ana makine ve proje yolu görünür kalır. */
export function maskDsn(dsn: string): string {
  const match = /^([a-z][a-z0-9+.-]*:\/\/)([^@/]+)@(.*)$/i.exec(dsn.trim());
  if (!match) return "•".repeat(24);
  return `${match[1]}${"•".repeat(12)}@${match[3]}`;
}

/** Hız sınırı penceresi: tam bölünen en büyük birimle ("1 dakika", "1 minute", "60 秒" değil "1 分钟"). */
export function windowLabel(seconds: number, lang: Lang): string {
  const units = [["day", 86400], ["hour", 3600], ["minute", 60], ["second", 1]] as const;
  const s = Math.max(1, Math.round(seconds));
  const [unit, size] = units.find(([, size]) => s % size === 0) ?? units[3];
  return new Intl.NumberFormat(lang, { style: "unit", unit, unitDisplay: "long" }).format(s / size);
}

/** Yığın izi çerçeveleri: Sentry en eskiyi başa koyar; en son çağrıyı üstte göstermek için ters çevrilir. */
export function orderFrames(frames: TrackingFrame[] | null | undefined): TrackingFrame[] {
  return Array.isArray(frames) ? [...frames].reverse() : [];
}

export function frameLocation(frame: TrackingFrame): string {
  const file = frame.filename || "?";
  if (typeof frame.lineno !== "number") return file;
  return typeof frame.colno === "number" ? `${file}:${frame.lineno}:${frame.colno}` : `${file}:${frame.lineno}`;
}

export type SetupPlatform = "node" | "python" | "php" | "browser";
export const SETUP_PLATFORMS: { id: SetupPlatform; label: string }[] = [
  { id: "node", label: "Node.js" },
  { id: "python", label: "Python" },
  { id: "php", label: "PHP" },
  { id: "browser", label: "JavaScript (browser)" },
];

export const DSN_PLACEHOLDER = "YOUR_DSN";

export function installCommand(platform: SetupPlatform): string {
  switch (platform) {
    case "node": return "npm install @sentry/node";
    case "python": return "pip install sentry-sdk";
    case "php": return "composer require sentry/sentry";
    case "browser": return "npm install @sentry/browser";
  }
}

/** Kurulum örneği; DSN her zaman yer tutucudur, gerçek değer ekrana basılmaz. */
export function setupSnippet(platform: SetupPlatform): string {
  switch (platform) {
    case "node":
      return `import * as Sentry from "@sentry/node";\n\nSentry.init({\n  dsn: process.env.SENTRY_DSN,\n});`;
    case "python":
      return `import os\nimport sentry_sdk\n\nsentry_sdk.init(dsn=os.environ["SENTRY_DSN"])`;
    case "php":
      return `<?php\n\\Sentry\\init([\n  'dsn' => getenv('SENTRY_DSN'),\n]);`;
    case "browser":
      return `import * as Sentry from "@sentry/browser";\n\nSentry.init({\n  dsn: "${DSN_PLACEHOLDER}",\n});`;
  }
}

export type TrackingCopy = ReturnType<typeof buildCopy>;

function buildCopy(c: {
  title: string; lead: string; freePlan: string; trialEnded: string; plans: string; upgrade: string;
  enableLead: string; enable: string; enabling: string; disable: string; disableConfirm: string;
  suspended: string; dsn: string; show: string; hide: string; copy: string; copied: string;
  dsnNote: string; webTitle: string; webLead: string; webInvite: string; webInviting: string; webInvited: (email: string) => string; webAlready: string; webClosed: string; webOpen: string; setup: string; envHint: string; compatible: string; install: string;
  rate: (count: string, window: string) => string; retention: (days: number) => string;
  issues: string; tabUnresolved: string; tabResolved: string; tabIgnored: string;
  emptyUnresolved: string; emptyResolved: string; emptyIgnored: string; loading: string;
  loadError: string; retry: string; loadMore: string; refresh: string; occurrences: (n: number) => string;
  lastSeen: string; firstSeen: string; stack: string; stackNote: string; noStack: string; inApp: string;
  tags: string; request: string; environment: string; release: string; platform: string;
  detailLoading: string; resolve: string; ignore: string; reopen: string;
  unavailable: string; saveFailed: string; notEligibleNow: string; openDetail: string; closeDetail: string;
  levels: Record<IssueLevel, string>; tabsLabel: string; setupTabsLabel: string; noMessage: string; disabledDone: string;
}) { return c; }

const plural = (n: number, one: string, other: string) => (n === 1 ? one : other);

export const trackingCopy: Record<Lang, TrackingCopy> = {
  tr: buildCopy({
    title: "Hata takibi",
    lead: "Uygulamanızdaki çalışma zamanı hatalarını toplayın, gruplayın ve çözüldü olarak işaretleyin.",
    freePlan: "Hata takibi kısıtlı ücretsiz planda kapalıdır. Ücretli planlarda kullanılabilir.",
    trialEnded: "Deneme süreniz bitti; hata takibi için ücretli bir plana geçin. Verileriniz plan uygunluğu sürdükçe saklanır.",
    plans: "Studio’ya geç", upgrade: "Yükselt",
    enableLead: "Beklenmedik hatalar kullanıcılarınızdan önce size ulaşsın. Hata takibini açtığınızda bu servis için bir DSN oluşturulur; Sentry SDK'sıyla uyumludur.",
    enable: "Hata takibini aç", enabling: "Açılıyor…", disable: "Hata takibini kapat",
    disableConfirm: "Hata takibi kapatılırsa toplanan tüm hata kayıtları silinir ve DSN geçersiz olur. Devam edilsin mi?",
    suspended: "Planınızın uygunluğu bitti; olay alımı duraklatıldı. Mevcut kayıtlar görüntülenebilir.",
    dsn: "DSN", show: "Göster", hide: "Gizle", copy: "Kopyala", copied: "Kopyalandı",
    dsnNote: "DSN gizli bir anahtar içerir; yalnızca uygulamanızın ortam değişkeninde saklayın. Bu DSN'i DeployVera'da barındırmadığınız projeler dahil istediğiniz her uygulamada kullanabilirsiniz; abonelikleriniz sürdükçe geçerlidir.",
    webTitle: "GlitchTip'in kendi arayüzü", webLead: "İsterseniz hata kayıtlarına GlitchTip'in kendi panelinden de bakabilirsiniz. Hesabınızın e-postası organizasyonunuza davet edilir; yalnızca kendi kayıtlarınızı görürsünüz.", webInvite: "GlitchTip'e davet et", webInviting: "Davet gönderiliyor…",
    webInvited: (e)=>`Davet ${e} adresine gönderildi. GlitchTip'e bu e-postayla giriş yapın, sonra e-postadaki bağlantıyla daveti kabul edin.`, webAlready: "Bu organizasyona zaten üyesiniz; GlitchTip'e doğrudan giriş yapabilirsiniz.", webClosed: "GlitchTip'e doğrudan giriş şu an kapalı. Hatalarınızı bu panelden izlemeye devam edebilirsiniz.", webOpen: "GlitchTip'i aç",
    setup: "Kurulum", envHint: "DSN'yi kodda değil, SENTRY_DSN ortam değişkeninde tutun.",
    compatible: "Sentry SDK uyumludur: mevcut @sentry/* paketleri yalnızca DSN değiştirilerek çalışır.",
    install: "Kurulum komutu",
    rate: (count, window) => `Hız sınırı: ${count} olay / ${window}`,
    retention: (days) => `Saklama süresi: ${days} gün`,
    issues: "Hatalar", tabUnresolved: "Çözülmemiş", tabResolved: "Çözüldü", tabIgnored: "Yoksayıldı",
    emptyUnresolved: "Çözülmemiş hata yok. Uygulamanız hata gönderdiğinde burada görünür.",
    emptyResolved: "Çözüldü olarak işaretlenmiş hata yok.", emptyIgnored: "Yoksayılan hata yok.",
    loading: "Yükleniyor…", loadError: "Hata takibi şu anda yüklenemedi.", retry: "Tekrar dene",
    loadMore: "Daha fazla göster", refresh: "Yenile",
    occurrences: (n) => `${n} kez`, lastSeen: "Son görülme", firstSeen: "İlk görülme",
    stack: "Yığın izi", stackNote: "En son çağrı üstte; uygulama kodunuz vurgulanır.", noStack: "Bu olay için yığın izi yok.",
    inApp: "Uygulama kodu", tags: "Etiketler", request: "İstek", environment: "Ortam", release: "Sürüm", platform: "Platform",
    detailLoading: "Ayrıntılar yükleniyor…", resolve: "Çözüldü olarak işaretle", ignore: "Yoksay", reopen: "Yeniden aç",
    unavailable: "Hata takibi şu anda kullanılamıyor. Biraz sonra tekrar deneyin.",
    saveFailed: "İşlem tamamlanamadı. Tekrar deneyin.", notEligibleNow: "Bu servis için hata takibi şu anda açılamıyor.",
    openDetail: "Ayrıntıyı aç", closeDetail: "Ayrıntıyı kapat",
    levels: { fatal: "Kritik", error: "Hata", warning: "Uyarı", info: "Bilgi", debug: "Ayıklama" },
    tabsLabel: "Hata durumu", setupTabsLabel: "Kurulum dili", noMessage: "(mesaj yok)", disabledDone: "Hata takibi kapatıldı.",
  }),
  en: buildCopy({
    title: "Error tracking",
    lead: "Collect, group and resolve runtime errors from your application.",
    freePlan: "Error tracking is off on the restricted free plan. It is available on paid plans.",
    trialEnded: "Your trial has ended; move to a paid plan to use error tracking. Existing data is kept while the plan is eligible.",
    plans: "Upgrade to Studio", upgrade: "Upgrade",
    enableLead: "Hear about unexpected errors before your users do. Turning it on creates a DSN for this service and works with the Sentry SDK.",
    enable: "Turn on error tracking", enabling: "Turning on…", disable: "Turn off error tracking",
    disableConfirm: "Turning off error tracking deletes all collected error records and invalidates the DSN. Continue?",
    suspended: "Your plan is no longer eligible; event intake is paused. Existing records stay viewable.",
    dsn: "DSN", show: "Show", hide: "Hide", copy: "Copy", copied: "Copied",
    dsnNote: "The DSN contains a secret key; keep it only in your application's environment variables. You can use this DSN in any application, including projects not hosted on DeployVera, for as long as your subscription is active.",
    webTitle: "GlitchTip's own interface", webLead: "You can also browse your errors in GlitchTip's own dashboard. Your account email is invited to your organization; you only see your own data.", webInvite: "Invite me to GlitchTip", webInviting: "Sending invite…",
    webInvited: (e)=>`Invitation sent to ${e}. Sign in to GlitchTip with this email, then accept the invitation from the email link.`, webAlready: "You are already a member; you can sign in to GlitchTip directly.", webClosed: "Direct sign-in to GlitchTip is currently closed. You can keep tracking your errors in this panel.", webOpen: "Open GlitchTip",
    setup: "Setup", envHint: "Keep the DSN in the SENTRY_DSN environment variable, not in code.",
    compatible: "Sentry SDK compatible: existing @sentry/* packages work by changing only the DSN.",
    install: "Install command",
    rate: (count, window) => `Rate limit: ${count} events / ${window}`,
    retention: (days) => `Retention: ${days} ${plural(days, "day", "days")}`,
    issues: "Errors", tabUnresolved: "Unresolved", tabResolved: "Resolved", tabIgnored: "Ignored",
    emptyUnresolved: "No unresolved errors. They appear here once your application reports one.",
    emptyResolved: "No errors are marked resolved.", emptyIgnored: "No ignored errors.",
    loading: "Loading…", loadError: "Error tracking could not be loaded right now.", retry: "Try again",
    loadMore: "Show more", refresh: "Refresh",
    occurrences: (n) => `${n} ${plural(n, "time", "times")}`, lastSeen: "Last seen", firstSeen: "First seen",
    stack: "Stack trace", stackNote: "Most recent call first; your application code is highlighted.", noStack: "This event has no stack trace.",
    inApp: "App code", tags: "Tags", request: "Request", environment: "Environment", release: "Release", platform: "Platform",
    detailLoading: "Loading details…", resolve: "Mark resolved", ignore: "Ignore", reopen: "Reopen",
    unavailable: "Error tracking is unavailable right now. Please try again shortly.",
    saveFailed: "The action could not be completed. Try again.", notEligibleNow: "Error tracking cannot be turned on for this service right now.",
    openDetail: "Open details", closeDetail: "Close details",
    levels: { fatal: "Fatal", error: "Error", warning: "Warning", info: "Info", debug: "Debug" },
    tabsLabel: "Error status", setupTabsLabel: "Setup language", noMessage: "(no message)", disabledDone: "Error tracking was turned off.",
  }),
  de: buildCopy({
    title: "Fehlerverfolgung",
    lead: "Laufzeitfehler Ihrer Anwendung erfassen, gruppieren und als gelöst markieren.",
    freePlan: "Die Fehlerverfolgung ist im eingeschränkten kostenlosen Tarif deaktiviert. Sie steht in bezahlten Tarifen zur Verfügung.",
    trialEnded: "Ihre Testphase ist beendet; für die Fehlerverfolgung ist ein bezahlter Tarif nötig. Vorhandene Daten bleiben erhalten, solange der Tarif berechtigt ist.",
    plans: "Auf Studio upgraden", upgrade: "Upgrade",
    enableLead: "Erfahren Sie von unerwarteten Fehlern vor Ihren Nutzern. Beim Aktivieren wird für diesen Dienst ein DSN erstellt; kompatibel mit dem Sentry-SDK.",
    enable: "Fehlerverfolgung aktivieren", enabling: "Wird aktiviert…", disable: "Fehlerverfolgung deaktivieren",
    disableConfirm: "Beim Deaktivieren werden alle erfassten Fehler gelöscht und der DSN wird ungültig. Fortfahren?",
    suspended: "Ihr Tarif ist nicht mehr berechtigt; die Ereigniserfassung ist pausiert. Vorhandene Einträge bleiben sichtbar.",
    dsn: "DSN", show: "Anzeigen", hide: "Verbergen", copy: "Kopieren", copied: "Kopiert",
    dsnNote: "Der DSN enthält einen geheimen Schlüssel; speichern Sie ihn nur in den Umgebungsvariablen Ihrer Anwendung. Sie können diesen DSN in jeder Anwendung verwenden, auch in Projekten, die nicht bei DeployVera gehostet werden, solange Ihr Abonnement aktiv ist.",
    webTitle: "Eigene GlitchTip-Oberfläche", webLead: "Sie können Ihre Fehler auch direkt im GlitchTip-Dashboard ansehen. Ihre Konto-E-Mail wird in Ihre Organisation eingeladen; Sie sehen nur Ihre eigenen Daten.", webInvite: "Zu GlitchTip einladen", webInviting: "Einladung wird gesendet…",
    webInvited: (e)=>`Einladung an ${e} gesendet. Melden Sie sich mit dieser E-Mail bei GlitchTip an und nehmen Sie dann die Einladung über den Link in der E-Mail an.`, webAlready: "Sie sind bereits Mitglied; Sie können sich direkt bei GlitchTip anmelden.", webClosed: "Die direkte Anmeldung bei GlitchTip ist derzeit geschlossen. Sie können Ihre Fehler weiterhin in diesem Panel verfolgen.", webOpen: "GlitchTip öffnen",
    setup: "Einrichtung", envHint: "Halten Sie den DSN in der Umgebungsvariable SENTRY_DSN, nicht im Code.",
    compatible: "Sentry-SDK-kompatibel: vorhandene @sentry/*-Pakete funktionieren, wenn nur der DSN geändert wird.",
    install: "Installationsbefehl",
    rate: (count, window) => `Ratenlimit: ${count} Ereignisse / ${window}`,
    retention: (days) => `Aufbewahrung: ${days} ${plural(days, "Tag", "Tage")}`,
    issues: "Fehler", tabUnresolved: "Ungelöst", tabResolved: "Gelöst", tabIgnored: "Ignoriert",
    emptyUnresolved: "Keine ungelösten Fehler. Sie erscheinen hier, sobald Ihre Anwendung einen meldet.",
    emptyResolved: "Keine Fehler als gelöst markiert.", emptyIgnored: "Keine ignorierten Fehler.",
    loading: "Wird geladen…", loadError: "Die Fehlerverfolgung konnte gerade nicht geladen werden.", retry: "Erneut versuchen",
    loadMore: "Mehr anzeigen", refresh: "Aktualisieren",
    occurrences: (n) => `${n}×`, lastSeen: "Zuletzt gesehen", firstSeen: "Erstmals gesehen",
    stack: "Stacktrace", stackNote: "Neuester Aufruf zuerst; Ihr Anwendungscode ist hervorgehoben.", noStack: "Für dieses Ereignis gibt es keinen Stacktrace.",
    inApp: "App-Code", tags: "Tags", request: "Anfrage", environment: "Umgebung", release: "Release", platform: "Plattform",
    detailLoading: "Details werden geladen…", resolve: "Als gelöst markieren", ignore: "Ignorieren", reopen: "Wieder öffnen",
    unavailable: "Die Fehlerverfolgung ist gerade nicht verfügbar. Bitte versuchen Sie es gleich erneut.",
    saveFailed: "Die Aktion konnte nicht abgeschlossen werden. Bitte erneut versuchen.", notEligibleNow: "Die Fehlerverfolgung kann für diesen Dienst gerade nicht aktiviert werden.",
    openDetail: "Details öffnen", closeDetail: "Details schließen",
    levels: { fatal: "Fatal", error: "Fehler", warning: "Warnung", info: "Info", debug: "Debug" },
    tabsLabel: "Fehlerstatus", setupTabsLabel: "Sprache der Einrichtung", noMessage: "(keine Meldung)", disabledDone: "Die Fehlerverfolgung wurde deaktiviert.",
  }),
  fr: buildCopy({
    title: "Suivi des erreurs",
    lead: "Collectez, regroupez et résolvez les erreurs d'exécution de votre application.",
    freePlan: "Le suivi des erreurs est désactivé sur l'offre gratuite restreinte. Il est disponible sur les offres payantes.",
    trialEnded: "Votre essai est terminé ; passez à une offre payante pour utiliser le suivi des erreurs. Les données existantes sont conservées tant que l'offre est éligible.",
    plans: "Passer à Studio", upgrade: "Mettre à niveau",
    enableLead: "Soyez prévenu des erreurs inattendues avant vos utilisateurs. L'activation crée un DSN pour ce service ; compatible avec le SDK Sentry.",
    enable: "Activer le suivi des erreurs", enabling: "Activation…", disable: "Désactiver le suivi des erreurs",
    disableConfirm: "La désactivation supprime toutes les erreurs collectées et invalide le DSN. Continuer ?",
    suspended: "Votre offre n'est plus éligible ; la réception des événements est suspendue. Les enregistrements existants restent consultables.",
    dsn: "DSN", show: "Afficher", hide: "Masquer", copy: "Copier", copied: "Copié",
    dsnNote: "Le DSN contient une clé secrète ; conservez-le uniquement dans les variables d'environnement de votre application. Vous pouvez utiliser ce DSN dans n'importe quelle application, y compris des projets non hébergés chez DeployVera, tant que votre abonnement est actif.",
    webTitle: "Interface propre de GlitchTip", webLead: "Vous pouvez aussi consulter vos erreurs dans le tableau de bord de GlitchTip. L'e-mail de votre compte est invité dans votre organisation ; vous ne voyez que vos propres données.", webInvite: "M'inviter sur GlitchTip", webInviting: "Envoi de l'invitation…",
    webInvited: (e)=>`Invitation envoyée à ${e}. Connectez-vous à GlitchTip avec cet e-mail, puis acceptez l'invitation via le lien de l'e-mail.`, webAlready: "Vous êtes déjà membre ; vous pouvez vous connecter directement à GlitchTip.", webClosed: "La connexion directe à GlitchTip est actuellement fermée. Vous pouvez continuer à suivre vos erreurs dans ce panneau.", webOpen: "Ouvrir GlitchTip",
    setup: "Installation", envHint: "Gardez le DSN dans la variable d'environnement SENTRY_DSN, pas dans le code.",
    compatible: "Compatible avec le SDK Sentry : les paquets @sentry/* existants fonctionnent en changeant uniquement le DSN.",
    install: "Commande d'installation",
    rate: (count, window) => `Limite de débit : ${count} événements / ${window}`,
    retention: (days) => `Conservation : ${days} ${plural(days, "jour", "jours")}`,
    issues: "Erreurs", tabUnresolved: "Non résolues", tabResolved: "Résolues", tabIgnored: "Ignorées",
    emptyUnresolved: "Aucune erreur non résolue. Elles apparaissent ici dès que votre application en signale une.",
    emptyResolved: "Aucune erreur marquée comme résolue.", emptyIgnored: "Aucune erreur ignorée.",
    loading: "Chargement…", loadError: "Le suivi des erreurs n'a pas pu être chargé pour le moment.", retry: "Réessayer",
    loadMore: "Afficher plus", refresh: "Actualiser",
    occurrences: (n) => `${n} ${plural(n, "fois", "fois")}`, lastSeen: "Dernière occurrence", firstSeen: "Première occurrence",
    stack: "Pile d'appels", stackNote: "Appel le plus récent en haut ; le code de votre application est mis en évidence.", noStack: "Cet événement n'a pas de pile d'appels.",
    inApp: "Code applicatif", tags: "Étiquettes", request: "Requête", environment: "Environnement", release: "Version", platform: "Plateforme",
    detailLoading: "Chargement des détails…", resolve: "Marquer comme résolue", ignore: "Ignorer", reopen: "Rouvrir",
    unavailable: "Le suivi des erreurs est indisponible pour le moment. Réessayez dans un instant.",
    saveFailed: "L'action n'a pas pu aboutir. Réessayez.", notEligibleNow: "Le suivi des erreurs ne peut pas être activé pour ce service pour le moment.",
    openDetail: "Ouvrir les détails", closeDetail: "Fermer les détails",
    levels: { fatal: "Fatale", error: "Erreur", warning: "Avertissement", info: "Info", debug: "Débogage" },
    tabsLabel: "Statut des erreurs", setupTabsLabel: "Langage d'installation", noMessage: "(aucun message)", disabledDone: "Le suivi des erreurs a été désactivé.",
  }),
  zh: buildCopy({
    title: "错误追踪",
    lead: "收集、归并应用的运行时错误，并将其标记为已解决。",
    freePlan: "受限的免费套餐不提供错误追踪。付费套餐可使用。",
    trialEnded: "试用已结束；请升级到付费套餐以使用错误追踪。套餐仍符合条件时，已有数据会保留。",
    plans: "升级至 Studio", upgrade: "升级",
    enableLead: "比用户更早发现意外错误。开启后将为此服务创建 DSN，并兼容 Sentry SDK。",
    enable: "开启错误追踪", enabling: "正在开启…", disable: "关闭错误追踪",
    disableConfirm: "关闭错误追踪会删除所有已收集的错误记录，并使 DSN 失效。是否继续？",
    suspended: "您的套餐已不再符合条件；事件接收已暂停。现有记录仍可查看。",
    dsn: "DSN", show: "显示", hide: "隐藏", copy: "复制", copied: "已复制",
    dsnNote: "DSN 含有密钥；请仅保存在应用的环境变量中。 只要订阅有效，您可以在任何应用中使用此 DSN，包括未托管在 DeployVera 的项目。",
    webTitle: "GlitchTip 自带界面", webLead: "您也可以在 GlitchTip 自带的控制台中查看错误。您的账户邮箱将被邀请加入您的组织；您只能看到自己的数据。", webInvite: "邀请我使用 GlitchTip", webInviting: "正在发送邀请…",
    webInvited: (e)=>`邀请已发送至 ${e}。请使用此邮箱登录 GlitchTip，然后通过邮件链接接受邀请。`, webAlready: "您已是成员，可直接登录 GlitchTip。", webClosed: "GlitchTip 直接登录目前已关闭。您可以继续在此面板中跟踪错误。", webOpen: "打开 GlitchTip",
    setup: "接入", envHint: "请将 DSN 放在 SENTRY_DSN 环境变量中，不要写进代码。",
    compatible: "兼容 Sentry SDK：现有 @sentry/* 包只需更换 DSN 即可使用。",
    install: "安装命令",
    rate: (count, window) => `速率限制：${count} 个事件 / ${window}`,
    retention: (days) => `保留时间：${days} 天`,
    issues: "错误", tabUnresolved: "未解决", tabResolved: "已解决", tabIgnored: "已忽略",
    emptyUnresolved: "没有未解决的错误。应用上报后会显示在这里。",
    emptyResolved: "没有标记为已解决的错误。", emptyIgnored: "没有已忽略的错误。",
    loading: "加载中…", loadError: "暂时无法加载错误追踪。", retry: "重试",
    loadMore: "显示更多", refresh: "刷新",
    occurrences: (n) => `${n} 次`, lastSeen: "最近出现", firstSeen: "首次出现",
    stack: "堆栈跟踪", stackNote: "最近的调用在最上方；应用代码会高亮显示。", noStack: "此事件没有堆栈跟踪。",
    inApp: "应用代码", tags: "标签", request: "请求", environment: "环境", release: "版本", platform: "平台",
    detailLoading: "正在加载详情…", resolve: "标记为已解决", ignore: "忽略", reopen: "重新打开",
    unavailable: "错误追踪暂时不可用，请稍后再试。",
    saveFailed: "操作未能完成，请重试。", notEligibleNow: "目前无法为此服务开启错误追踪。",
    openDetail: "展开详情", closeDetail: "收起详情",
    levels: { fatal: "致命", error: "错误", warning: "警告", info: "信息", debug: "调试" },
    tabsLabel: "错误状态", setupTabsLabel: "接入语言", noMessage: "（无消息）", disabledDone: "错误追踪已关闭。",
  }),
};
