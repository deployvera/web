// Proje paylaşımı: rol etiketleri, açıklamaları ve hata metinleri (API: docs/ops/deployment-sharing.md).
import type { DeploymentAccess, ShareRole } from "../../api/client";

type L = { tr: string; en: string; de: string; fr: string; zh: string };

export const SHARE_ROLES: ShareRole[] = ["VIEWER", "DEVELOPER", "MANAGER"];

export const ROLE_LABEL: Record<ShareRole | "OWNER", L> = {
  OWNER: { tr: "Sahip", en: "Owner", de: "Eigentümer", fr: "Propriétaire", zh: "所有者" },
  VIEWER: { tr: "Görüntüleyen", en: "Viewer", de: "Betrachter", fr: "Lecteur", zh: "查看者" },
  DEVELOPER: { tr: "Geliştirici", en: "Developer", de: "Entwickler", fr: "Développeur", zh: "开发者" },
  MANAGER: { tr: "Yönetici", en: "Manager", de: "Verwalter", fr: "Gestionnaire", zh: "管理者" },
};

export const ROLE_HINT: Record<ShareRole, L> = {
  VIEWER: { tr: "Durumu, build geçmişini ve logları görür. Değişiklik yapamaz.", en: "Sees status, build history and logs. Cannot change anything.", de: "Sieht Status, Build-Verlauf und Logs. Kann nichts ändern.", fr: "Voit l’état, l’historique des builds et les journaux. Ne peut rien modifier.", zh: "可查看状态、构建历史和日志，不能做任何更改。" },
  DEVELOPER: { tr: "Görüntüleyen + yayınlar, başlatır, durdurur, yeniden başlatır ve geri alır.", en: "Viewer + deploys, starts, stops, restarts and rolls back.", de: "Betrachter + veröffentlicht, startet, stoppt, startet neu und setzt zurück.", fr: "Lecteur + déploie, démarre, arrête, redémarre et revient en arrière.", zh: "查看者 + 部署、启动、停止、重启和回滚。" },
  MANAGER: { tr: "Geliştirici + ortam değişkenleri, alan adı, ayarlar ve terminal. Projeyi silemez, taşıyamaz, paylaşamaz.", en: "Developer + environment variables, domain, settings and terminal. Cannot delete, move or share the project.", de: "Entwickler + Umgebungsvariablen, Domain, Einstellungen und Terminal. Kann das Projekt nicht löschen, verschieben oder teilen.", fr: "Développeur + variables d’environnement, domaine, réglages et terminal. Ne peut pas supprimer, déplacer ni partager le projet.", zh: "开发者 + 环境变量、域名、设置和终端。不能删除、迁移或共享项目。" },
};

const ERRORS: Record<string, L> = {
  SHARE_USER_NOT_FOUND: { tr: "Bu e-posta ile etkin bir hesap bulunamadı. Kişinin önce hesap açması gerekir.", en: "No active account uses this email. The person needs to sign up first.", de: "Kein aktives Konto mit dieser E-Mail. Die Person muss sich zuerst registrieren.", fr: "Aucun compte actif n’utilise cet e-mail. La personne doit d’abord s’inscrire.", zh: "没有使用此邮箱的有效账户，对方需要先注册。" },
  SHARE_SELF: { tr: "Projeyi kendinizle paylaşamazsınız.", en: "You cannot share the project with yourself.", de: "Sie können das Projekt nicht mit sich selbst teilen.", fr: "Vous ne pouvez pas partager le projet avec vous-même.", zh: "不能与自己共享项目。" },
  SHARE_LIMIT: { tr: "Bir proje en fazla 20 kişiyle paylaşılabilir.", en: "A project can be shared with at most 20 people.", de: "Ein Projekt kann mit höchstens 20 Personen geteilt werden.", fr: "Un projet peut être partagé avec 20 personnes au maximum.", zh: "一个项目最多可与 20 人共享。" },
  SHARE_INVALID_EMAIL: { tr: "Geçerli bir e-posta adresi girin.", en: "Enter a valid email address.", de: "Geben Sie eine gültige E-Mail-Adresse ein.", fr: "Saisissez une adresse e-mail valide.", zh: "请输入有效的邮箱地址。" },
  SHARE_ROLE_FORBIDDEN: { tr: "Rolünüz bu işleme izin vermiyor.", en: "Your role does not allow this action.", de: "Ihre Rolle erlaubt diese Aktion nicht.", fr: "Votre rôle ne permet pas cette action.", zh: "您的角色不允许此操作。" },
};
const GENERIC: L = { tr: "İşlem tamamlanamadı. Biraz sonra yeniden deneyin.", en: "The action could not be completed. Try again shortly.", de: "Die Aktion konnte nicht abgeschlossen werden. Versuchen Sie es gleich erneut.", fr: "L’action n’a pas pu aboutir. Réessayez dans un instant.", zh: "操作未能完成，请稍后重试。" };

export const shareErrorText = (code: string | undefined): L => (code && ERRORS[code]) || GENERIC;

/** Erişim bilgisi gelene kadar ya da alınamazsa: sahip varsayılır; sunucu her istekte yine denetler. */
export const OWNER_ACCESS: DeploymentAccess = { role: "OWNER", view: true, deploy: true, manage: true, share: true, delete: true };

export const isValidShareEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.trim().length <= 254;
