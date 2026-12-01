import type { Language } from "../../i18n/config";
import type { ChatState, DeployErrorKind, ProjectResult } from "./model";

/**
 * Veyra sohbet balonunun metinleri (özelliğe özgü beş dil). Türkçe referanstır;
 * diğer diller aynı anahtar kümesini zorunlu kılar. Hata metinleri ham sunucu
 * kodlarını göstermez; kodlar `ChatErrorKind` sınıflarına indirgenir.
 */
const tr = {
  title: "Veyra",
  open: "Veyra ile sohbet et",
  close: "Sohbeti kapat",
  panelLabel: "Veyra sohbeti",
  intro: "Merhaba, ben Veyra. Projelerinizin durumu hakkında soru sorabilirsiniz. Onayınız olmadan hiçbir şeyi değiştirmem.",
  inputLabel: "Veyra’ya mesaj",
  placeholder: "Veyra’ya sorun…",
  send: "Gönder",
  stop: "Durdur",
  clear: "Yeni sohbet",
  you: "Siz",
  veyra: "Veyra",
  counter: "{count} / {max}",
  tooLongHint: "Mesaj en fazla {max} karakter olabilir.",
  thinking: "Veyra yazıyor…",
  working: "Veyra projelerinizi inceliyor…",
  stopped: "Yanıt durduruldu.",
  noticeHistoryReset: "Konuşma çok uzadığı için yeniden başladı; önceki mesajlar Veyra’nın belleğinde yok.",
  answered: "Veyra yanıtladı: {text}",
  privacy: "Sohbetiniz eğitim için saklanmıyor.",
  errDisabled: "Veyra şu anda kapalı. Daha sonra tekrar deneyin.",
  errRateLimited: "Çok fazla soru sordunuz. Biraz bekleyip tekrar deneyin.",
  errRateLimitedWait: "Çok fazla soru sordunuz. Yaklaşık {seconds} saniye sonra tekrar deneyin.",
  errBusy: "Önceki yanıtınız hâlâ sürüyor. Bitmesini bekleyin.",
  errUnavailable: "Veyra şu anda yanıt veremiyor. Biraz sonra tekrar deneyin.",
  errNetwork: "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.",
  errForbidden: "Bu hesap Veyra’yı kullanamıyor.",
  errSession: "Oturumunuzun süresi dolmuş. Sayfayı yenileyip tekrar giriş yapın.",
  errTooLong: "Mesajınız kabul edilmedi. Kısaltıp tekrar deneyin.",
  errTruncated: "Yanıt yarıda kesildi. Soruyu daha dar tutup tekrar deneyin.",
  errInterrupted: "Yanıt yarıda kesildi. Tekrar deneyin.",
  errGeneric: "Bir sorun oluştu. Biraz sonra tekrar deneyin.",
  actionTitle: "Dağıtım başlatılsın mı?",
  actionProjects: "Dağıtılacak projeler",
  actionConfirm: "Dağıtımı başlat",
  actionCancel: "Vazgeç",
  actionRunning: "Başlatılıyor…",
  actionQueued: "Sırada",
  actionOk: "Dağıtım başlatıldı",
  actionErrForbidden: "Yetki yok ya da yönetici kilidi gerekiyor",
  actionErrRateLimited: "Çok fazla istek, sonra deneyin",
  actionErrConflict: "Zaten derleniyor ya da eşzamanlı derleme sınırına ulaşıldı",
  actionErrGeneric: "Başlatılamadı",
  actionDone: "Tüm dağıtımlar başlatıldı.",
  actionPartial: "Bazı dağıtımlar başlatılamadı.",
  actionFailed: "Dağıtım başlatılamadı.",
  actionCancelled: "Vazgeçildi, hiçbir şey dağıtılmadı.",
  actionExpired: "Bu önerinin süresi doldu. Veyra’dan yeniden isteyin.",
};

export type VeyraChatCopy = Record<keyof typeof tr, string>;

const en: VeyraChatCopy = {
  title: "Veyra",
  open: "Chat with Veyra",
  close: "Close chat",
  panelLabel: "Veyra chat",
  intro: "Hi, I’m Veyra. Ask me about the status of your projects. I never change anything without your approval.",
  inputLabel: "Message to Veyra",
  placeholder: "Ask Veyra…",
  send: "Send",
  stop: "Stop",
  clear: "New chat",
  you: "You",
  veyra: "Veyra",
  counter: "{count} / {max}",
  tooLongHint: "A message can be at most {max} characters.",
  thinking: "Veyra is typing…",
  working: "Veyra is looking at your projects…",
  stopped: "Reply stopped.",
  noticeHistoryReset: "The conversation got too long, so it started over; Veyra no longer remembers the earlier messages.",
  answered: "Veyra replied: {text}",
  privacy: "Your chat is not stored for training.",
  errDisabled: "Veyra is currently off. Please try again later.",
  errRateLimited: "You have asked too many questions. Wait a moment and try again.",
  errRateLimitedWait: "You have asked too many questions. Try again in about {seconds} seconds.",
  errBusy: "Your previous reply is still in progress. Wait for it to finish.",
  errUnavailable: "Veyra cannot answer right now. Please try again shortly.",
  errNetwork: "Could not connect. Check your internet connection and try again.",
  errForbidden: "This account cannot use Veyra.",
  errSession: "Your session has expired. Reload the page and sign in again.",
  errTooLong: "Your message was not accepted. Shorten it and try again.",
  errTruncated: "The reply was cut short. Try a narrower question.",
  errInterrupted: "The reply was cut short. Please try again.",
  errGeneric: "Something went wrong. Please try again shortly.",
  actionTitle: "Start a deployment?",
  actionProjects: "Projects to deploy",
  actionConfirm: "Start deployment",
  actionCancel: "Cancel",
  actionRunning: "Starting…",
  actionQueued: "Queued",
  actionOk: "Deployment started",
  actionErrForbidden: "Not permitted or admin unlock required",
  actionErrRateLimited: "Too many requests, try later",
  actionErrConflict: "Already building or concurrent build limit reached",
  actionErrGeneric: "Could not start",
  actionDone: "All deployments started.",
  actionPartial: "Some deployments could not be started.",
  actionFailed: "The deployment could not be started.",
  actionCancelled: "Cancelled, nothing was deployed.",
  actionExpired: "This proposal has expired. Ask Veyra again.",
};

const de: VeyraChatCopy = {
  title: "Veyra",
  open: "Mit Veyra chatten",
  close: "Chat schließen",
  panelLabel: "Veyra-Chat",
  intro: "Hallo, ich bin Veyra. Fragen Sie mich nach dem Status Ihrer Projekte. Ohne Ihre Zustimmung ändere ich nichts.",
  inputLabel: "Nachricht an Veyra",
  placeholder: "Veyra fragen…",
  send: "Senden",
  stop: "Stopp",
  clear: "Neuer Chat",
  you: "Sie",
  veyra: "Veyra",
  counter: "{count} / {max}",
  tooLongHint: "Eine Nachricht darf höchstens {max} Zeichen lang sein.",
  thinking: "Veyra schreibt…",
  working: "Veyra sieht sich Ihre Projekte an…",
  stopped: "Antwort gestoppt.",
  noticeHistoryReset: "Die Unterhaltung wurde zu lang und hat neu begonnen; Veyra kennt die früheren Nachrichten nicht mehr.",
  answered: "Veyra hat geantwortet: {text}",
  privacy: "Ihr Chat wird nicht für Trainingszwecke gespeichert.",
  errDisabled: "Veyra ist derzeit ausgeschaltet. Bitte versuchen Sie es später erneut.",
  errRateLimited: "Sie haben zu viele Fragen gestellt. Warten Sie einen Moment und versuchen Sie es erneut.",
  errRateLimitedWait: "Sie haben zu viele Fragen gestellt. Versuchen Sie es in etwa {seconds} Sekunden erneut.",
  errBusy: "Ihre vorherige Antwort läuft noch. Warten Sie, bis sie fertig ist.",
  errUnavailable: "Veyra kann gerade nicht antworten. Bitte versuchen Sie es gleich erneut.",
  errNetwork: "Verbindung fehlgeschlagen. Prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.",
  errForbidden: "Dieses Konto kann Veyra nicht nutzen.",
  errSession: "Ihre Sitzung ist abgelaufen. Laden Sie die Seite neu und melden Sie sich erneut an.",
  errTooLong: "Ihre Nachricht wurde nicht akzeptiert. Kürzen Sie sie und versuchen Sie es erneut.",
  errTruncated: "Die Antwort wurde abgebrochen. Stellen Sie eine engere Frage.",
  errInterrupted: "Die Antwort wurde abgebrochen. Bitte versuchen Sie es erneut.",
  errGeneric: "Etwas ist schiefgelaufen. Bitte versuchen Sie es gleich erneut.",
  actionTitle: "Bereitstellung starten?",
  actionProjects: "Zu startende Projekte",
  actionConfirm: "Bereitstellung starten",
  actionCancel: "Abbrechen",
  actionRunning: "Wird gestartet…",
  actionQueued: "Wartet",
  actionOk: "Bereitstellung gestartet",
  actionErrForbidden: "Nicht erlaubt oder Admin-Entsperrung nötig",
  actionErrRateLimited: "Zu viele Anfragen, später erneut versuchen",
  actionErrConflict: "Wird bereits gebaut oder Limit paralleler Builds erreicht",
  actionErrGeneric: "Start nicht möglich",
  actionDone: "Alle Bereitstellungen wurden gestartet.",
  actionPartial: "Einige Bereitstellungen konnten nicht gestartet werden.",
  actionFailed: "Die Bereitstellung konnte nicht gestartet werden.",
  actionCancelled: "Abgebrochen, es wurde nichts bereitgestellt.",
  actionExpired: "Dieser Vorschlag ist abgelaufen. Fragen Sie Veyra erneut.",
};

const fr: VeyraChatCopy = {
  title: "Veyra",
  open: "Discuter avec Veyra",
  close: "Fermer la discussion",
  panelLabel: "Discussion avec Veyra",
  intro: "Bonjour, je suis Veyra. Posez-moi vos questions sur l’état de vos projets. Je ne modifie rien sans votre accord.",
  inputLabel: "Message à Veyra",
  placeholder: "Demandez à Veyra…",
  send: "Envoyer",
  stop: "Arrêter",
  clear: "Nouvelle discussion",
  you: "Vous",
  veyra: "Veyra",
  counter: "{count} / {max}",
  tooLongHint: "Un message peut contenir au plus {max} caractères.",
  thinking: "Veyra écrit…",
  working: "Veyra examine vos projets…",
  stopped: "Réponse arrêtée.",
  noticeHistoryReset: "La conversation est devenue trop longue et a repris à zéro ; Veyra ne se souvient plus des messages précédents.",
  answered: "Veyra a répondu : {text}",
  privacy: "Votre conversation n’est pas conservée pour l’entraînement.",
  errDisabled: "Veyra est actuellement désactivée. Réessayez plus tard.",
  errRateLimited: "Vous avez posé trop de questions. Patientez un instant puis réessayez.",
  errRateLimitedWait: "Vous avez posé trop de questions. Réessayez dans environ {seconds} secondes.",
  errBusy: "Votre réponse précédente est encore en cours. Attendez qu’elle se termine.",
  errUnavailable: "Veyra ne peut pas répondre pour le moment. Réessayez dans un instant.",
  errNetwork: "Connexion impossible. Vérifiez votre connexion internet puis réessayez.",
  errForbidden: "Ce compte ne peut pas utiliser Veyra.",
  errSession: "Votre session a expiré. Rechargez la page et reconnectez-vous.",
  errTooLong: "Votre message n’a pas été accepté. Raccourcissez-le puis réessayez.",
  errTruncated: "La réponse a été interrompue. Posez une question plus précise.",
  errInterrupted: "La réponse a été interrompue. Veuillez réessayer.",
  errGeneric: "Un problème est survenu. Réessayez dans un instant.",
  actionTitle: "Lancer un déploiement ?",
  actionProjects: "Projets à déployer",
  actionConfirm: "Lancer le déploiement",
  actionCancel: "Annuler",
  actionRunning: "Lancement…",
  actionQueued: "En attente",
  actionOk: "Déploiement lancé",
  actionErrForbidden: "Non autorisé ou déverrouillage admin requis",
  actionErrRateLimited: "Trop de requêtes, réessayez plus tard",
  actionErrConflict: "Déjà en cours de build ou limite de builds simultanés atteinte",
  actionErrGeneric: "Lancement impossible",
  actionDone: "Tous les déploiements ont été lancés.",
  actionPartial: "Certains déploiements n’ont pas pu être lancés.",
  actionFailed: "Le déploiement n’a pas pu être lancé.",
  actionCancelled: "Annulé, rien n’a été déployé.",
  actionExpired: "Cette proposition a expiré. Redemandez à Veyra.",
};

const zh: VeyraChatCopy = {
  title: "Veyra",
  open: "与 Veyra 聊天",
  close: "关闭聊天",
  panelLabel: "Veyra 聊天",
  intro: "你好，我是 Veyra。您可以向我询问项目的状态。未经您的确认，我不会更改任何内容。",
  inputLabel: "发送给 Veyra 的消息",
  placeholder: "向 Veyra 提问…",
  send: "发送",
  stop: "停止",
  clear: "新对话",
  you: "您",
  veyra: "Veyra",
  counter: "{count} / {max}",
  tooLongHint: "每条消息最多 {max} 个字符。",
  thinking: "Veyra 正在输入…",
  working: "Veyra 正在查看您的项目…",
  stopped: "回复已停止。",
  noticeHistoryReset: "对话过长，已重新开始；Veyra 不再记得之前的消息。",
  answered: "Veyra 的回复：{text}",
  privacy: "您的对话不会被保存用于训练。",
  errDisabled: "Veyra 目前已关闭，请稍后再试。",
  errRateLimited: "您提问过于频繁，请稍等片刻后再试。",
  errRateLimitedWait: "您提问过于频繁，请约 {seconds} 秒后再试。",
  errBusy: "上一条回复仍在进行中，请等待其完成。",
  errUnavailable: "Veyra 目前无法回答，请稍后再试。",
  errNetwork: "无法连接。请检查网络连接后重试。",
  errForbidden: "此账户无法使用 Veyra。",
  errSession: "您的会话已过期。请刷新页面并重新登录。",
  errTooLong: "您的消息未被接受，请缩短后重试。",
  errTruncated: "回复被中断。请尝试更具体的问题。",
  errInterrupted: "回复被中断，请重试。",
  errGeneric: "出现问题，请稍后再试。",
  actionTitle: "要开始部署吗？",
  actionProjects: "待部署的项目",
  actionConfirm: "开始部署",
  actionCancel: "取消",
  actionRunning: "正在启动…",
  actionQueued: "排队中",
  actionOk: "部署已开始",
  actionErrForbidden: "无权限或需要管理员解锁",
  actionErrRateLimited: "请求过多，请稍后再试",
  actionErrConflict: "已在构建中或已达并发构建上限",
  actionErrGeneric: "无法启动",
  actionDone: "所有部署均已开始。",
  actionPartial: "部分部署无法启动。",
  actionFailed: "无法启动部署。",
  actionCancelled: "已取消，未部署任何内容。",
  actionExpired: "此建议已过期，请重新向 Veyra 提出。",
};

const COPY: Record<Language, VeyraChatCopy> = { tr, en, de, fr, zh };

export const veyraChatCopy = (lang: Language): VeyraChatCopy => COPY[lang] ?? tr;

export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ""));

const ERROR_KEYS = {
  disabled: "errDisabled",
  rateLimited: "errRateLimited",
  busy: "errBusy",
  unavailable: "errUnavailable",
  network: "errNetwork",
  forbidden: "errForbidden",
  session: "errSession",
  tooLong: "errTooLong",
  truncated: "errTruncated",
  interrupted: "errInterrupted",
  generic: "errGeneric",
} as const satisfies Record<string, keyof VeyraChatCopy>;

/** Hata sınıfını kullanıcıya gösterilecek yerelleştirilmiş metne çevirir (429'da bekleme süresiyle). */
export function errorText(c: VeyraChatCopy, kind: keyof typeof ERROR_KEYS, retryAfterSeconds?: number): string {
  if (kind === "rateLimited" && retryAfterSeconds) return fill(c.errRateLimitedWait, { seconds: retryAfterSeconds });
  return c[ERROR_KEYS[kind]];
}

const DEPLOY_ERROR_KEYS = {
  forbidden: "actionErrForbidden",
  rateLimited: "actionErrRateLimited",
  conflict: "actionErrConflict",
  generic: "actionErrGeneric",
} as const satisfies Record<DeployErrorKind, keyof VeyraChatCopy>;

/** Proje başına dağıtım sonucunun (ok ya da hata sınıfı) yerelleştirilmiş kısa metni. */
export function projectResultText(c: VeyraChatCopy, result: ProjectResult): string {
  return result === "ok" ? c.actionOk : c[DEPLOY_ERROR_KEYS[result]];
}

/** Ekran okuyucu duyurusunun üst sınırı; uzun yanıtın tamamı listede okunabilir. */
const ANNOUNCE_MAX_CHARS = 600;

/**
 * aria-live alanının metni: akış sürerken tek sabit cümle (her parçada tekrar duyurulmaz),
 * bitince yanıtın kendisi ya da durdurma/hata bildirimi.
 */
export function statusAnnouncement(c: VeyraChatCopy, state: ChatState): string {
  const reply = state.messages[state.messages.length - 1];
  switch (state.phase) {
    case "waiting":
    case "streaming":
      return state.toolActive ? c.working : c.thinking;
    case "done":
      return reply?.role === "assistant" && reply.text !== ""
        ? fill(c.answered, { text: reply.text.slice(0, ANNOUNCE_MAX_CHARS) })
        : "";
    case "stopped":
      return c.stopped;
    case "error":
      return reply?.error ? errorText(c, reply.error, reply.retryAfterSeconds) : c.errGeneric;
    default:
      return "";
  }
}
