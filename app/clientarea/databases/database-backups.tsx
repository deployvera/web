import { useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, DatabaseBackup, HardDriveDownload, RotateCcw } from "lucide-react";
import { api, databaseReauthIntent, HostingApiError } from "../../api/client";
import { apiMessage } from "../../api/errors";
import { DatabaseReauthDialog } from "./database-reauth";
import { useApi } from "../../api/use-api";
import { usePreferences } from "../../i18n/context";
import { Panel, Section, StatusPill } from "../ui";
import { BACKED_UP_ENGINES, backupBadge, backupRows, bannerState, canSkipSnapshot, formatBytes, restoreConfirmed, restoreErrorKind, storedWhere, type RestoreErrorKind } from "./backup-view";

type L = Record<"tr" | "en" | "de" | "fr" | "zh", string>;
const copy = {
  title: { tr: "Yedekler", en: "Backups", de: "Backups", fr: "Sauvegardes", zh: "备份" } as L,
  badgeOn: { tr: "Yedekler açık", en: "Backups on", de: "Backups aktiv", fr: "Sauvegardes actives", zh: "备份已开启" } as L,
  badgeSettingUp: { tr: "Yedek kuruluyor", en: "Backups setting up", de: "Backups werden eingerichtet", fr: "Sauvegardes en configuration", zh: "备份设置中" } as L,
  redisBadge: { tr: "Yedeklenmez", en: "Not backed up", de: "Nicht gesichert", fr: "Non sauvegardé", zh: "不备份" } as L,
  badgeProblem: { tr: "Yedek sorunu", en: "Backup problem", de: "Backup-Problem", fr: "Problème de sauvegarde", zh: "备份异常" } as L,
  policyOffsite: {
    tr: "Otomatik günlük yedek, her zaman açık. Son {n} yedek sunucuda, {days} günlük geçmiş sunucu dışında tutulur.",
    en: "Automatic daily backups, always on. The last {n} are kept on the server and {days} days of history are kept off the server.",
    de: "Automatische tägliche Backups, immer aktiv. Die letzten {n} liegen auf dem Server, {days} Tage Verlauf liegen außerhalb des Servers.",
    fr: "Sauvegardes quotidiennes automatiques, toujours actives. Les {n} dernières sont conservées sur le serveur et {days} jours d’historique hors du serveur.",
    zh: "每日自动备份，始终开启。最近 {n} 份保存在服务器上，{days} 天的历史保存在服务器之外。",
  } as L,
  policyLocal: {
    tr: "Otomatik günlük yedek, her zaman açık. Yalnız son {n} yedek sunucuda tutulur; sunucu dışı geçmiş henüz etkin değil.",
    en: "Automatic daily backups, always on. Only the last {n} are kept, on the server; off-server history is not enabled yet.",
    de: "Automatische tägliche Backups, immer aktiv. Nur die letzten {n} liegen auf dem Server; ein Verlauf außerhalb des Servers ist noch nicht aktiv.",
    fr: "Sauvegardes quotidiennes automatiques, toujours actives. Seules les {n} dernières sont conservées, sur le serveur ; l’historique hors du serveur n’est pas encore activé.",
    zh: "每日自动备份，始终开启。仅在服务器上保留最近 {n} 份；服务器之外的历史尚未启用。",
  } as L,
  legacyNote: {
    tr: "Bu API sürümü yedek konumunu ve geri yüklenebilirliği bildirmiyor; liste yalnız kayıtlı yürütmeleri gösterir.",
    en: "This API version does not report where backups are stored or whether they can be restored; the list only shows recorded runs.",
    de: "Diese API-Version meldet weder den Speicherort noch die Wiederherstellbarkeit; die Liste zeigt nur erfasste Läufe.",
    fr: "Cette version de l’API n’indique ni l’emplacement ni la possibilité de restaurer ; la liste n’affiche que les exécutions enregistrées.",
    zh: "此 API 版本不报告备份存放位置和可恢复性；列表仅显示已记录的运行。",
  } as L,
  lastSuccess: { tr: "Son başarılı yedek", en: "Last successful backup", de: "Letztes erfolgreiches Backup", fr: "Dernière sauvegarde réussie", zh: "最近一次成功备份" } as L,
  noneYet: { tr: "Henüz başarılı yedek yok", en: "No successful backup yet", de: "Noch kein erfolgreiches Backup", fr: "Aucune sauvegarde réussie pour l’instant", zh: "尚无成功的备份" } as L,
  pending: {
    tr: "İlk yedek hazırlanıyor; en geç bir gün içinde alınır.",
    en: "The first backup is being prepared and runs within a day.",
    de: "Das erste Backup wird vorbereitet und läuft innerhalb eines Tages.",
    fr: "La première sauvegarde est en préparation et s’exécute sous un jour.",
    zh: "首次备份正在准备，将在一天内运行。",
  } as L,
  failing: {
    tr: "Son yedek başarısız oldu ({date}). Ekibimize bildirildi; son başarılı yedek yukarıda görünür.",
    en: "The latest backup failed ({date}). Our team has been notified; the last successful backup is shown above.",
    de: "Das letzte Backup ist fehlgeschlagen ({date}). Unser Team wurde benachrichtigt; das letzte erfolgreiche Backup steht oben.",
    fr: "La dernière sauvegarde a échoué ({date}). Notre équipe a été prévenue ; la dernière sauvegarde réussie figure ci-dessus.",
    zh: "最近一次备份失败（{date}）。我们的团队已收到通知；最近一次成功的备份显示在上方。",
  } as L,
  stale: {
    tr: "Bir buçuk günden uzun süredir başarılı yedek yok. Ekibimize bildirildi.",
    en: "There has been no successful backup for more than a day and a half. Our team has been notified.",
    de: "Seit mehr als eineinhalb Tagen gab es kein erfolgreiches Backup. Unser Team wurde benachrichtigt.",
    fr: "Aucune sauvegarde réussie depuis plus d’un jour et demi. Notre équipe a été prévenue.",
    zh: "已超过一天半没有成功的备份。我们的团队已收到通知。",
  } as L,
  notConfigured: {
    tr: "Yedek zamanlaması otomatik kuruluyor.",
    en: "The backup schedule is being set up automatically.",
    de: "Der Backup-Zeitplan wird automatisch eingerichtet.",
    fr: "La planification des sauvegardes est en cours de configuration automatique.",
    zh: "备份计划正在自动设置。",
  } as L,
  setupNow: { tr: "Şimdi kur", en: "Set up now", de: "Jetzt einrichten", fr: "Configurer maintenant", zh: "立即设置" } as L,
  backupNow: { tr: "Şimdi yedekle", en: "Back up now", de: "Jetzt sichern", fr: "Sauvegarder maintenant", zh: "立即备份" } as L,
  backupNowDone: { tr: "Yedek başlatıldı. Birkaç dakika içinde listede görünür.", en: "Backup started. It will appear in the list within a few minutes.", de: "Backup gestartet. Es erscheint in wenigen Minuten in der Liste.", fr: "Sauvegarde lancée. Elle apparaîtra dans la liste dans quelques minutes.", zh: "备份已开始，几分钟内会出现在列表中。" } as L,
  backupNowRunning: { tr: "Şu an bir yedek alınıyor; bitince tekrar deneyin.", en: "A backup is running right now; try again when it finishes.", de: "Gerade läuft ein Backup; versuchen Sie es nach Abschluss erneut.", fr: "Une sauvegarde est en cours ; réessayez une fois terminée.", zh: "当前正在备份，请在完成后重试。" } as L,
  backupNowLimit: { tr: "Saatte en fazla 3 elle yedek alınabilir.", en: "At most 3 manual backups can be taken per hour.", de: "Pro Stunde sind höchstens 3 manuelle Backups möglich.", fr: "Trois sauvegardes manuelles maximum par heure.", zh: "每小时最多可手动备份 3 次。" } as L,
  backupNowStopped: { tr: "Önce veritabanını başlatın, sonra yedekleyin.", en: "Start the database first, then back it up.", de: "Starten Sie zuerst die Datenbank und sichern Sie sie dann.", fr: "Démarrez d’abord la base, puis sauvegardez-la.", zh: "请先启动数据库，再备份。" } as L,
  setupDone: { tr: "Yedek zamanlaması kontrol edildi.", en: "Backup schedule checked.", de: "Backup-Zeitplan geprüft.", fr: "Planification vérifiée.", zh: "已检查备份计划。" } as L,
  empty: { tr: "Listelenecek yedek yok.", en: "No backups to list yet.", de: "Noch keine Backups vorhanden.", fr: "Aucune sauvegarde à afficher.", zh: "暂无备份可列出。" } as L,
  colDate: { tr: "Tarih", en: "Date", de: "Datum", fr: "Date", zh: "日期" } as L,
  colSize: { tr: "Boyut", en: "Size", de: "Größe", fr: "Taille", zh: "大小" } as L,
  colStatus: { tr: "Durum", en: "Status", de: "Status", fr: "Statut", zh: "状态" } as L,
  colStored: { tr: "Nerede", en: "Stored", de: "Gespeichert", fr: "Stockage", zh: "存放位置" } as L,
  success: { tr: "Başarılı", en: "Successful", de: "Erfolgreich", fr: "Réussie", zh: "成功" } as L,
  failed: { tr: "Başarısız", en: "Failed", de: "Fehlgeschlagen", fr: "Échec", zh: "失败" } as L,
  running: { tr: "Sürüyor", en: "Running", de: "Läuft", fr: "En cours", zh: "进行中" } as L,
  storedBoth: { tr: "Sunucu + sunucu dışı", en: "Server + off-server", de: "Server + extern", fr: "Serveur + hors serveur", zh: "服务器 + 服务器外" } as L,
  storedServer: { tr: "Sunucu", en: "Server", de: "Server", fr: "Serveur", zh: "服务器" } as L,
  storedOffsite: { tr: "Sunucu dışı", en: "Off-server", de: "Extern", fr: "Hors serveur", zh: "服务器外" } as L,
  storedNone: { tr: "Süresi doldu", en: "Expired", de: "Abgelaufen", fr: "Expirée", zh: "已过期" } as L,
  storedUnknown: { tr: "Bilinmiyor", en: "Unknown", de: "Unbekannt", fr: "Inconnu", zh: "未知" } as L,
  uploadFailed: { tr: "sunucu dışı yükleme başarısız", en: "off-server upload failed", de: "externer Upload fehlgeschlagen", fr: "envoi hors serveur échoué", zh: "服务器外上传失败" } as L,
  restore: { tr: "Geri yükle", en: "Restore", de: "Wiederherstellen", fr: "Restaurer", zh: "恢复" } as L,
  restoreFrom: { tr: "{date} yedeğinden geri yükle", en: "Restore from the backup of {date}", de: "Aus dem Backup vom {date} wiederherstellen", fr: "Restaurer depuis la sauvegarde du {date}", zh: "从 {date} 的备份恢复" } as L,
  restoreWarn: {
    tr: "Önce mevcut verinin güvenlik anlık görüntüsü alınır, ardından bu yedek mevcut verinin üzerine yazılır.",
    en: "A safety snapshot of the current data is taken first, then this backup overwrites the current data.",
    de: "Zuerst wird ein Sicherheits-Snapshot der aktuellen Daten erstellt, danach überschreibt dieses Backup die aktuellen Daten.",
    fr: "Un instantané de sécurité des données actuelles est d’abord pris, puis cette sauvegarde écrase les données actuelles.",
    zh: "会先对当前数据创建安全快照，然后用此备份覆盖当前数据。",
  } as L,
  skipSnapshot: { tr: "Güvenlik anlık görüntüsü olmadan geri yükle", en: "Restore without a safety snapshot", de: "Ohne Sicherheits-Snapshot wiederherstellen", fr: "Restaurer sans instantané de sécurité", zh: "不创建安全快照直接恢复" } as L,
  confirmTitle: { tr: "Onaylamak için veritabanı adını yazın:", en: "Type the database name to confirm:", de: "Zur Bestätigung den Datenbanknamen eingeben:", fr: "Saisissez le nom de la base pour confirmer :", zh: "请输入数据库名称以确认：" } as L,
  cancel: { tr: "Vazgeç", en: "Cancel", de: "Abbrechen", fr: "Annuler", zh: "取消" } as L,
  restoring: { tr: "Geri yükleniyor… birkaç dakika sürebilir.", en: "Restoring… this can take a few minutes.", de: "Wiederherstellung läuft … das kann einige Minuten dauern.", fr: "Restauration en cours… cela peut prendre quelques minutes.", zh: "正在恢复…可能需要几分钟。" } as L,
  restoreDone: { tr: "Geri yükleme tamamlandı.", en: "Restore completed.", de: "Wiederherstellung abgeschlossen.", fr: "Restauration terminée.", zh: "恢复完成。" } as L,
  restoreFailed: {
    tr: "Geri yükleme başarısız oldu. Veritabanını kontrol edin; gerekirse güvenlik anlık görüntüsünden geri dönebilirsiniz.",
    en: "The restore failed. Check the database; you can roll back with the safety snapshot if needed.",
    de: "Die Wiederherstellung ist fehlgeschlagen. Prüfen Sie die Datenbank; bei Bedarf können Sie mit dem Sicherheits-Snapshot zurückgehen.",
    fr: "La restauration a échoué. Vérifiez la base ; vous pouvez revenir en arrière avec l’instantané de sécurité si nécessaire.",
    zh: "恢复失败。请检查数据库；必要时可用安全快照回滚。",
  } as L,
  errSnapshot: { tr: "Güvenlik anlık görüntüsü alınamadı; hiçbir şey değiştirilmedi.", en: "The safety snapshot could not be taken, so nothing was changed.", de: "Der Sicherheits-Snapshot konnte nicht erstellt werden; es wurde nichts geändert.", fr: "L’instantané de sécurité n’a pas pu être pris ; rien n’a été modifié.", zh: "无法创建安全快照，未做任何更改。" } as L,
  errEvict: {
    tr: "Güvenlik anlık görüntüsü bu yedeği silerdi (sunucudaki en eski yedek). Anlık görüntüsüz geri yükleyin ya da daha yeni bir yedek seçin.",
    en: "A safety snapshot would remove this backup (it is the oldest on the server). Restore without the snapshot, or pick a newer backup.",
    de: "Ein Sicherheits-Snapshot würde dieses Backup entfernen (es ist das älteste auf dem Server). Ohne Snapshot wiederherstellen oder ein neueres Backup wählen.",
    fr: "Un instantané de sécurité supprimerait cette sauvegarde (la plus ancienne du serveur). Restaurez sans instantané ou choisissez une sauvegarde plus récente.",
    zh: "安全快照会删除此备份（它是服务器上最旧的）。请不创建快照直接恢复，或选择更新的备份。",
  } as L,
  errRunning: { tr: "Bu veritabanı için bir geri yükleme zaten sürüyor.", en: "A restore is already running for this database.", de: "Für diese Datenbank läuft bereits eine Wiederherstellung.", fr: "Une restauration est déjà en cours pour cette base.", zh: "此数据库已有恢复任务在进行。" } as L,
  errNotRestorable: { tr: "Bu yedek artık geri yüklenemiyor.", en: "This backup can no longer be restored.", de: "Dieses Backup kann nicht mehr wiederhergestellt werden.", fr: "Cette sauvegarde ne peut plus être restaurée.", zh: "此备份已无法恢复。" } as L,
  errNotRunning: { tr: "Önce veritabanını başlatın, sonra geri yükleyin.", en: "Start the database first, then restore.", de: "Starten Sie zuerst die Datenbank und stellen Sie dann wieder her.", fr: "Démarrez d’abord la base, puis restaurez.", zh: "请先启动数据库，再恢复。" } as L,
  redis: {
    tr: "Redis yedeklenmez. Veriler yalnız bu sunucudadır; gerekiyorsa bir kopyasını başka yerde tutun.",
    en: "Redis is not backed up. Its data exists only on this server; keep a copy elsewhere if you need one.",
    de: "Redis wird nicht gesichert. Die Daten liegen nur auf diesem Server; bewahren Sie bei Bedarf eine Kopie an anderer Stelle auf.",
    fr: "Redis n’est pas sauvegardé. Ses données n’existent que sur ce serveur ; conservez-en une copie ailleurs si nécessaire.",
    zh: "Redis 不做备份。数据仅存在于此服务器上；如有需要，请在别处保留副本。",
  } as L,
  download: { tr: "Şimdi indir (PostgreSQL)", en: "Download now (PostgreSQL)", de: "Jetzt herunterladen (PostgreSQL)", fr: "Télécharger maintenant (PostgreSQL)", zh: "立即下载（PostgreSQL）" } as L,
  downloadNote: { tr: "Anlık yedek indirilir (en çok 256 MB).", en: "Downloads an instant backup (up to 256 MB).", de: "Lädt ein Sofort-Backup herunter (bis 256 MB).", fr: "Télécharge une sauvegarde instantanée (256 Mo max).", zh: "下载即时备份（最大 256 MB）。" } as L,
  upload: { tr: "Dosyadan geri yükle", en: "Restore from file", de: "Aus Datei wiederherstellen", fr: "Restaurer depuis un fichier", zh: "从文件恢复" } as L,
  fileConfirmTitle: { tr: "Mevcut verinin üzerine yazılır. Onaylamak için veritabanı adını yazın:", en: "This overwrites current data. Type the database name to confirm:", de: "Aktuelle Daten werden überschrieben. Zur Bestätigung den Datenbanknamen eingeben:", fr: "Les données actuelles seront écrasées. Saisissez le nom de la base pour confirmer :", zh: "这会覆盖当前数据。请输入数据库名称以确认：" } as L,
  tooLarge: { tr: "Dosya 256 MB sınırını aşıyor.", en: "The file exceeds the 256 MB limit.", de: "Die Datei überschreitet 256 MB.", fr: "Le fichier dépasse 256 Mo.", zh: "文件超过 256 MB 限制。" } as L,
  unavailable: { tr: "Yedek bilgisi şu anda alınamadı.", en: "Backup information is unavailable right now.", de: "Backup-Informationen sind derzeit nicht verfügbar.", fr: "Les informations de sauvegarde sont indisponibles pour le moment.", zh: "当前无法获取备份信息。" } as L,
  actionFailed: { tr: "İşlem şu anda yapılamadı.", en: "The action is unavailable right now.", de: "Aktion derzeit nicht verfügbar.", fr: "Action indisponible pour le moment.", zh: "当前无法执行该操作。" } as L,
};
const fill = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ""));
const errorCopy: Record<RestoreErrorKind, L> = {
  snapshot: copy.errSnapshot, evict: copy.errEvict, running: copy.errRunning, notRestorable: copy.errNotRestorable, notRunning: copy.errNotRunning, generic: copy.actionFailed,
};

type RestoreRun = { backupId: string; restoreId: string; snapshotId: string | null };
type Outcome = { kind: "success" | "failed" | "error"; text: string };

export function ManagedDatabaseBackups({ id, engine, name, running = true }: { id: string; engine: string; name?: string; running?: boolean }) {
  const { pick, lang } = usePreferences();
  const supported = BACKED_UP_ENGINES.includes(engine);
  const isRedis = engine === "REDIS";
  const state = useApi(() => (supported ? api.managedDatabaseBackups(id) : Promise.resolve(null)), [id, supported]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [reauth, setReauth] = useState<null | "dump" | "restore" | "backup-restore">(null);
  const [file, setFile] = useState<File | null>(null);
  const [confirm, setConfirm] = useState("");
  const [target, setTarget] = useState<{ id: string; label: string } | null>(null);
  const [typed, setTyped] = useState("");
  const [skipSnapshot, setSkipSnapshot] = useState(false);
  const [problem, setProblem] = useState<RestoreErrorKind | null>(null);
  const [run, setRun] = useState<RestoreRun | null>(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  // Başlayan geri yüklemeyi 3 sn'de bir izle (en çok 40 dk); sonuç bildirilince durur.
  useEffect(() => {
    if (!run) return;
    const startedAt = Date.now();
    const timer = window.setInterval(async () => {
      try {
        const { restore } = await api.managedDatabaseRestoreStatus(id, run.restoreId);
        if (!alive.current || restore.state === "running") {
          if (Date.now() - startedAt > 40 * 60_000) { window.clearInterval(timer); setRun(null); }
          return;
        }
        window.clearInterval(timer);
        setRun(null);
        setOutcome(restore.state === "success" ? { kind: "success", text: pick(copy.restoreDone) } : { kind: "failed", text: pick(copy.restoreFailed) });
        void state.reload();
      } catch { /* geçici hata: sonraki turda yeniden denenir */ }
    }, 3000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run?.restoreId, id]);

  const heading = <span className="inline-flex items-center gap-1.5"><DatabaseBackup size={15} aria-hidden="true" />{pick(copy.title)}</span>;
  if (isRedis) return <Section title={heading} collapsible badge={<StatusPill tone="warning">{pick(copy.redisBadge)}</StatusPill>}>
    <p className="text-xs text-panel-muted">{pick(copy.redis)}</p>
  </Section>;
  if (!supported) return null;

  const isPg = engine === "POSTGRESQL";
  const data = state.data ?? undefined;
  const banner = bannerState(data);
  const rows = backupRows(data);
  const stamp = (value: string | null | undefined) => value ? new Date(value).toLocaleString(lang) : "—";
  const policy = data?.policy;
  const fileFail = (error: unknown) => setOutcome({ kind: "error", text: error instanceof Error && "code" in error && ["DUMP_TOO_LARGE", "RESTORE_TOO_LARGE"].includes(String((error as { code?: string }).code)) ? pick(copy.tooLarge) : pick(copy.actionFailed) });

  const authorized = async (token: string) => {
    setOutcome(null);
    try {
      if (reauth === "dump") {
        const blob = await api.downloadManagedDatabaseDump(id, token);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url; link.download = `${name ?? "database"}-${new Date().toISOString().slice(0, 10)}.dump`; link.click();
        URL.revokeObjectURL(url);
      } else if (reauth === "restore" && file) {
        await api.restoreManagedDatabase(id, token, file, confirm);
        setFile(null); setConfirm(""); setOutcome({ kind: "success", text: pick(copy.restoreDone) });
      } else if (reauth === "backup-restore" && target && name) {
        setProblem(null);
        try {
          const { restore } = await api.restoreManagedDatabaseFromBackup(id, target.id, token, typed, skipSnapshot);
          setRun({ backupId: target.id, restoreId: restore.restoreId, snapshotId: restore.snapshotId });
          setTarget(null); setTyped(""); setSkipSnapshot(false);
        } catch (error) {
          const kind = restoreErrorKind(apiMessage(error).code);
          setProblem(kind);
          setOutcome({ kind: "error", text: pick(errorCopy[kind]) });
        }
      }
    } catch (error) { fileFail(error); }
  };
  const setupNow = async () => {
    setOutcome(null);
    try { await api.enableManagedDatabaseBackup(id); setOutcome({ kind: "success", text: pick(copy.setupDone) }); void state.reload(); }
    catch { setOutcome({ kind: "error", text: pick(copy.actionFailed) }); }
  };
  const [backingUp, setBackingUp] = useState(false);
  const backupNow = async () => {
    setOutcome(null); setBackingUp(true);
    try {
      await api.runManagedDatabaseBackup(id);
      setOutcome({ kind: "success", text: pick(copy.backupNowDone) });
      // Yürütme kaydı birkaç sn sonra görünür; bir kez daha geç kontrol edilir.
      for (const ms of [5000, 20000]) window.setTimeout(() => { if (alive.current) void state.reload(); }, ms);
    } catch (error) {
      const code = error instanceof HostingApiError ? error.code : undefined;
      const limited = error instanceof HostingApiError && error.httpStatus === 429;
      setOutcome({ kind: "error", text: pick(limited ? copy.backupNowLimit : code === "BACKUP_ALREADY_RUNNING" ? copy.backupNowRunning : code === "DATABASE_NOT_RUNNING" ? copy.backupNowStopped : copy.actionFailed) });
    } finally { if (alive.current) setBackingUp(false); }
  };
  const statusText = (status: string) => status === "success" ? pick(copy.success) : status === "failed" ? pick(copy.failed) : status === "running" ? pick(copy.running) : status;
  const storedText = (item: (typeof rows)[number]) => ({ both: copy.storedBoth, server: copy.storedServer, offsite: copy.storedOffsite, none: copy.storedNone, unknown: copy.storedUnknown })[storedWhere(item)];
  const bannerTone = banner === "failing" || banner === "stale" ? "border-danger/30 bg-danger/10 text-danger" : "border-panel-border bg-elev text-panel-muted";
  const badge = backupBadge(banner);
  const badgeText = badge ? pick(badge.label === "on" ? copy.badgeOn : badge.label === "settingUp" ? copy.badgeSettingUp : copy.badgeProblem) : null;
  const btn = "nv-btn nv-btn-ghost panel-btn-sm inline-flex items-center gap-1.5 disabled:opacity-40";

  // Sorun ya da süren geri yükleme varsa bölüm açık gelir; rozet kapalıyken de görünür.
  return <Section title={heading} collapsible defaultOpen={badge?.tone === "danger" || run !== null || target !== null}
    badge={badge ? <span data-testid="backup-badge"><StatusPill tone={badge.tone}>{badgeText}</StatusPill></span> : undefined}
    description={policy ? fill(pick(policy.offsite.enabled ? copy.policyOffsite : copy.policyLocal), { n: policy.onServerCount, days: policy.offsite.retentionDays }) : pick(copy.legacyNote)}>
    {state.error && !data && <p role="alert" className="mt-2 text-xs text-danger">{pick(copy.unavailable)}</p>}

    {data && banner && banner !== "legacy" && <div className="mt-2 space-y-2">
      <div className="flex items-start gap-2 rounded-lg border border-panel-border bg-elev px-3 py-2">
        {data.lastSuccessAt ? <CircleCheck size={15} className="mt-0.5 shrink-0 text-success" /> : <CircleAlert size={15} className="mt-0.5 shrink-0 text-panel-muted" />}
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wide text-panel-muted">{pick(copy.lastSuccess)}</p>
          <p className="text-sm font-semibold text-fg" data-testid="last-success">{data.lastSuccessAt ? `${stamp(data.lastSuccessAt)}${data.lastSuccessSizeBytes != null ? ` · ${formatBytes(data.lastSuccessSizeBytes)}` : ""}` : pick(copy.noneYet)}</p>
        </div>
      </div>
      {banner !== "not_configured" && running && <div>
        <button type="button" disabled={backingUp} onClick={() => void backupNow()} className={btn} data-testid="backup-now"><HardDriveDownload size={12} aria-hidden="true" />{pick(copy.backupNow)}</button>
      </div>}
      {banner !== "ok" && <div role="status" className={`flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-xs ${bannerTone}`}>
        <span>{banner === "pending" ? pick(copy.pending) : banner === "stale" ? pick(copy.stale) : banner === "failing" ? fill(pick(copy.failing), { date: stamp(data.lastFailureAt) }) : pick(copy.notConfigured)}</span>
        {banner === "not_configured" && <button type="button" onClick={() => void setupNow()} className={btn}>{pick(copy.setupNow)}</button>}
      </div>}
    </div>}

    {data && rows.length === 0 && banner !== "not_configured" && <p className="mt-2 text-xs text-panel-muted">{pick(copy.empty)}</p>}
    {rows.length > 0 && <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[30rem] text-left text-xs">
      <thead><tr className="text-panel-muted"><th className="py-1 pr-3 font-medium">{pick(copy.colDate)}</th><th className="py-1 pr-3 font-medium">{pick(copy.colSize)}</th><th className="py-1 pr-3 font-medium">{pick(copy.colStatus)}</th><th className="py-1 pr-3 font-medium">{pick(copy.colStored)}</th><th className="py-1"><span className="sr-only">{pick(copy.restore)}</span></th></tr></thead>
      <tbody>{rows.slice(0, 40).map((item) => <tr key={item.id} className="border-t border-panel-border text-panel-muted">
        <td className="py-1.5 pr-3 text-fg">{stamp(item.createdAt)}</td>
        <td className="py-1.5 pr-3">{formatBytes(item.sizeBytes)}</td>
        <td className={`py-1.5 pr-3 ${item.status === "failed" ? "text-danger" : ""}`}>{statusText(item.status)}</td>
        <td className="py-1.5 pr-3">{item.status === "success" ? <>{pick(storedText(item))}{item.offsiteFailed ? <span className="text-danger"> · {pick(copy.uploadFailed)}</span> : null}</> : "—"}</td>
        <td className="py-1.5 text-right">{item.restorable && <button type="button" disabled={!running || run !== null} onClick={() => { setTarget({ id: item.id, label: stamp(item.createdAt) }); setTyped(""); setSkipSnapshot(false); setProblem(null); setOutcome(null); }} aria-label={fill(pick(copy.restoreFrom), { date: stamp(item.createdAt) })} className={btn}><RotateCcw size={12} aria-hidden="true" />{pick(copy.restore)}</button>}</td>
      </tr>)}</tbody>
    </table></div>}

    {target && <Panel as="div" tone="danger" className="mt-3 space-y-2" title={fill(pick(copy.restoreFrom), { date: target.label })} description={<span className="text-danger">{pick(copy.restoreWarn)}</span>}>
      <p className="text-xs text-panel-muted">{pick(copy.confirmTitle)} <b>{name ?? ""}</b></p>
      <div className="flex flex-wrap items-center gap-2">
        <input value={typed} onChange={(event) => setTyped(event.target.value)} aria-label={pick(copy.confirmTitle)} autoComplete="off" className="rounded-lg border border-panel-border bg-panel-bg px-2.5 py-1.5 text-xs text-fg" />
        <button type="button" disabled={!restoreConfirmed(typed, name)} onClick={() => setReauth("backup-restore")} className={`${btn} text-danger`}>{pick(copy.restore)}</button>
        <button type="button" onClick={() => { setTarget(null); setTyped(""); }} className={btn}>{pick(copy.cancel)}</button>
      </div>
      {problem && canSkipSnapshot(problem) && <label className="flex items-center gap-2 text-xs text-fg"><input type="checkbox" checked={skipSnapshot} onChange={(event) => setSkipSnapshot(event.target.checked)} />{pick(copy.skipSnapshot)}</label>}
    </Panel>}
    {run && <p role="status" className="mt-2 text-xs text-fg"><StatusPill tone="warning" live>{pick(copy.restoring)}</StatusPill></p>}

    {isPg && <div className="mt-3 space-y-2 border-t border-panel-border pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setReauth("dump")} className={btn}>{pick(copy.download)}</button>
        <span className="text-xs text-panel-muted">{pick(copy.downloadNote)}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input type="file" accept=".dump,.sql,.backup" className="text-xs text-panel-muted" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setConfirm(""); }} />
      </div>
      {file && <div className="space-y-2">
        <p className="text-xs text-danger">{pick(copy.fileConfirmTitle)} <b>{name ?? ""}</b></p>
        <div className="flex flex-wrap items-center gap-2">
          <input value={confirm} onChange={(event) => setConfirm(event.target.value)} aria-label={pick(copy.fileConfirmTitle)} className="rounded-lg border border-panel-border bg-panel-bg px-2.5 py-1.5 text-xs text-fg" />
          <button type="button" disabled={!name || confirm !== name || file.size > 256 * 1024 * 1024} onClick={() => setReauth("restore")} className={`${btn} text-danger`}>{pick(copy.upload)}</button>
        </div>
      </div>}
    </div>}
    {reauth && <DatabaseReauthDialog
      intent={reauth === "dump" ? databaseReauthIntent.managedDump(id) : reauth === "restore" ? databaseReauthIntent.managedRestore(id) : databaseReauthIntent.managedBackupRestore(id, target?.id ?? "")}
      purpose="database" onAuthorized={async (grant) => { await authorized(grant); }} onClose={() => setReauth(null)} />}
    {outcome && <p role="status" className={`mt-2 text-xs ${outcome.kind === "success" ? "text-fg" : "text-danger"}`}>{outcome.text}</p>}
  </Section>;
}
