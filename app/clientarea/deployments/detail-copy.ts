type L = { tr: string; en: string; de: string; fr: string; zh: string };

/** Proje detay sayfasının sekme ve özet metinleri (5 dil). Mevcut `dp.*` anahtarları ilgili dosyalarda kullanılmaya devam eder. */
export const detailCopy = {
  sections: { tr: "Proje bölümleri", en: "Project sections", de: "Projektbereiche", fr: "Sections du projet", zh: "项目分区" } satisfies L,
  tabOverview: { tr: "Genel bakış", en: "Overview", de: "Übersicht", fr: "Aperçu", zh: "概览" } satisfies L,
  tabActivity: { tr: "Derlemeler ve günlükler", en: "Builds and logs", de: "Builds und Logs", fr: "Builds et journaux", zh: "构建与日志" } satisfies L,
  tabEnv: { tr: "Ortam değişkenleri", en: "Environment variables", de: "Umgebungsvariablen", fr: "Variables d’environnement", zh: "环境变量" } satisfies L,
  tabAccess: { tr: "Alan adı ve erişim", en: "Domain and access", de: "Domain und Zugriff", fr: "Domaine et accès", zh: "域名与访问" } satisfies L,
  tabSettings: { tr: "Ayarlar", en: "Settings", de: "Einstellungen", fr: "Paramètres", zh: "设置" } satisfies L,
  project: { tr: "Proje", en: "Project", de: "Projekt", fr: "Projet", zh: "项目" } satisfies L,
  moreActions: { tr: "Diğer işlemler", en: "More actions", de: "Weitere Aktionen", fr: "Autres actions", zh: "更多操作" } satisfies L,
  details: { tr: "Ayrıntılar", en: "Details", de: "Details", fr: "Détails", zh: "详情" } satisfies L,
  security: { tr: "Erişim ve güvenlik", en: "Access and security", de: "Zugriff und Sicherheit", fr: "Accès et sécurité", zh: "访问与安全" } satisfies L,
  technical: { tr: "Teknik ayarlar", en: "Technical settings", de: "Technische Einstellungen", fr: "Paramètres techniques", zh: "技术设置" } satisfies L,
  technicalLead: { tr: "Derleme ve başlatma komutları, çalışma ortamı ve port.", en: "Build and start commands, runtime and port.", de: "Build- und Startbefehle, Laufzeit und Port.", fr: "Commandes de build et de démarrage, environnement et port.", zh: "构建与启动命令、运行时和端口。" } satisfies L,
  workspace: { tr: "Terminal ve dosyalar", en: "Terminal and files", de: "Terminal und Dateien", fr: "Terminal et fichiers", zh: "终端和文件" } satisfies L,
  danger: { tr: "Tehlike bölgesi", en: "Danger zone", de: "Gefahrenzone", fr: "Zone dangereuse", zh: "危险区域" } satisfies L,
  dangerLead: { tr: "Proje, yayın adresi ve container kaynakları kalıcı olarak silinir. Önce parolan doğrulanır; işlem geri alınamaz.", en: "The project, its live URL and container resources are deleted permanently. Your password is verified first; this cannot be undone.", de: "Projekt, Live-URL und Container-Ressourcen werden dauerhaft gelöscht. Zuerst wird Ihr Passwort geprüft; das lässt sich nicht rückgängig machen.", fr: "Le projet, son URL publique et ses ressources conteneur sont supprimés définitivement. Votre mot de passe est vérifié d’abord ; c’est irréversible.", zh: "项目、发布地址和容器资源将被永久删除。会先验证密码，且无法撤销。" } satisfies L,
  deleteTitle: { tr: "Dağıtımı sil", en: "Delete deployment", de: "Bereitstellung löschen", fr: "Supprimer le déploiement", zh: "删除部署" } satisfies L,
  deleteContinue: { tr: "Silme işlemine devam et", en: "Continue deletion", de: "Löschen fortsetzen", fr: "Continuer la suppression", zh: "继续删除" } satisfies L,
  liveLogs: { tr: "Canlı", en: "Live", de: "Live", fr: "En direct", zh: "实时" } satisfies L,
  olderLogs: { tr: "Eski loglar", en: "Older logs", de: "Ältere Logs", fr: "Anciens journaux", zh: "历史日志" } satisfies L,
  unlockLogs: { tr: "Logları güvenle aç", en: "Unlock logs", de: "Protokolle entsperren", fr: "Déverrouiller les journaux", zh: "解锁日志" } satisfies L,
  logsLocked: {
    tr: "Uygulama logları yanlışlıkla gizli değer içerebilir. Görüntülemek için parolanızla kısa süreli erişim açın.",
    en: "Application logs can accidentally contain secrets. Verify your password to unlock short-lived access.",
    de: "Anwendungsprotokolle können versehentlich Geheimnisse enthalten. Überprüfen Sie Ihr Passwort, um kurzlebigen Zugriff freizuschalten.",
    fr: "Les journaux d'application peuvent contenir accidentellement des secrets. Vérifiez votre mot de passe pour débloquer l'accès de courte durée.",
    zh: "应用日志可能意外包含机密信息。请验证密码以获取短时访问权限。",
  } satisfies L,
  savingAutoDeploy: { tr: "Ayar kaydediliyor ve doğrulanıyor…", en: "Saving and verifying the setting…", de: "Einstellung wird gespeichert und geprüft…", fr: "Enregistrement et vérification du paramètre…", zh: "正在保存并验证设置…" } satisfies L,
  trackMove: { tr: "Hizmet taşımasını izle", en: "Track service move", de: "Dienstverschiebung verfolgen", fr: "Suivre le déplacement", zh: "查看服务迁移" } satisfies L,
};
