import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { api, databaseReauthIntent, type ReauthIntent } from "../../api/client";
import { managedDatabaseTools, type ManagedTool } from "../../api/database-tools";
import { usePreferences } from "../../i18n/context";
import { DatabaseReauthDialog } from "./database-reauth";

/**
 * Yönetilen veritabanı araçlarını (Adminer, phpMyAdmin, Mongo, Redis Commander)
 * hesap onayı (reauth) ve pencere hazırlığı akışıyla açan ortak mantık.
 * Veritabanları sayfası ve hizmet detay sayfası aynı yardımcıyı kullanır.
 */
const managedToolIntent = (id: string, tool: ManagedTool) =>
  tool === "mongo" ? databaseReauthIntent.managedMongoSession(id)
    : tool === "redis" ? databaseReauthIntent.managedRedisSession(id)
      : databaseReauthIntent.managedSession(id);

const openManagedTool = (id: string, token: string, tool: ManagedTool) =>
  tool === "mongo" ? api.openManagedMongoSession(id, token)
    : tool === "redis" ? api.openManagedRedisSession(id, token)
      : api.openManagedDatabaseSession(id, token, tool);

export type ReauthRequest = {
  intent: ReauthIntent;
  prepareWindow?: () => Window | null;
  onAuthorized: (token: string, preparedWindow: Window | null) => Promise<void>;
};

const prepareToolWindow = () => {
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;
  return tab;
};

export function useDatabaseToolLauncher() {
  const [opening, setOpening] = useState<string | null>(null);
  const [openingTool, setOpeningTool] = useState<ManagedTool | null>(null);
  const [reauth, setReauth] = useState<ReauthRequest | null>(null);

  const open = (id: string, managed: boolean, tool: ManagedTool = "adminer") => {
    setReauth({
      intent: managed ? managedToolIntent(id, tool) : databaseReauthIntent.externalSession(id),
      prepareWindow: prepareToolWindow,
      onAuthorized: async (token, tab) => {
        setOpening(id);
        setOpeningTool(managed ? tool : null);
        try {
          const result = managed ? await openManagedTool(id, token, tool) : await api.openDatabaseSession(id, token);
          if (tab) tab.location.href = result.url;
          else window.open(result.url, "_blank", "noopener,noreferrer");
        } finally { setOpening(null); setOpeningTool(null); }
      },
    });
  };

  const dialog = reauth ? (
    <DatabaseReauthDialog
      intent={reauth.intent}
      prepareWindow={reauth.prepareWindow}
      onAuthorized={reauth.onAuthorized}
      onClose={() => setReauth(null)}
    />
  ) : null;

  return { opening, openingTool, open, requestReauth: setReauth, dialog };
}

type ManagedToolButtonsProps = {
  id: string;
  engine: string;
  disabled: boolean;
  opening: string | null;
  openingTool: ManagedTool | null;
  onOpen: (id: string, managed: boolean, tool: ManagedTool) => void;
  className: string;
  iconSize: number;
};

export function ManagedToolButtons({ id, engine, disabled, opening, openingTool, onOpen, className, iconSize }: ManagedToolButtonsProps) {
  const { t, pick } = usePreferences();
  const tools = managedDatabaseTools(engine);
  const busy = opening === id;

  if (tools.length > 1) {
    return (
      <div role="group" aria-label={pick({ tr: "Veritabanı yönetim aracı", en: "Database management tool", de: "Datenbank-Verwaltungstool", fr: "Outil de gestion de la base", zh: "数据库管理工具" })} className="inline-flex items-center gap-1.5">
        <span className="text-xs text-panel-muted">{t("svc.manageDatabase")}:</span>
        {tools.map((tool) => (
          <button key={tool} type="button" disabled={disabled || busy} onClick={() => onOpen(id, true, tool)} title={tool === "phpmyadmin" ? pick({ tr: "phpMyAdmin ile aç", en: "Open in phpMyAdmin", de: "In phpMyAdmin öffnen", fr: "Ouvrir dans phpMyAdmin", zh: "在 phpMyAdmin 中打开" }) : pick({ tr: "Adminer ile aç", en: "Open in Adminer", de: "In Adminer öffnen", fr: "Ouvrir dans Adminer", zh: "在 Adminer 中打开" })} className={className}>
            <ExternalLink size={iconSize} />{busy && openingTool === tool ? t("auth.pending") : tool === "phpmyadmin" ? "phpMyAdmin" : "Adminer"}
          </button>
        ))}
      </div>
    );
  }

  const [tool] = tools;
  if (!tool) return null;
  const label = tool === "redis"
    ? pick({ tr: "Redis Commander'ı aç", en: "Open Redis Commander", de: "Redis Commander öffnen", fr: "Ouvrir Redis Commander", zh: "打开 Redis Commander" })
    : t("svc.manageDatabase");
  return (
    <button type="button" disabled={disabled || busy} onClick={() => onOpen(id, true, tool)} className={className}>
      <ExternalLink size={iconSize} />{busy ? t("auth.pending") : label}
    </button>
  );
}
