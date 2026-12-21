import { Link } from "react-router";
import { Check } from "lucide-react";
import type { Localized } from "../../i18n/config";
import { usePreferences } from "../../i18n/context";
import { AI_HUB_CTA, aiIntegrationPath } from "../../company/ai-paths";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

export const MCP_CURSOR = "https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D";
export const MCP_DIRECTORY = "https://claude.ai/directory/connectors/deployvera";

const copy = {
  title: L("Kod asistanınız", "Your coding assistant", "你的编程助手", "Ihr Coding-Assistent", "Votre assistant de code"),
  titleEm: L("yayına da alsın.", "can ship it too.", "也能帮你上线。", "kann auch gleich deployen.", "peut aussi mettre en ligne."),
  lead: L(
    "Claude Code, Cursor ve diğer MCP istemcileri projenizi sizin yerinize yayına alabilir.",
    "Claude Code, Cursor and other MCP clients can deploy for you.",
    "Claude Code、Cursor 等 MCP 客户端可以替你部署。",
    "Claude Code, Cursor und andere MCP-Clients deployen für Sie.",
    "Claude Code, Cursor et d'autres clients MCP déploient pour vous.",
  ),
  cursor: L("Cursor'a ekle", "Add to Cursor", "添加到 Cursor", "Zu Cursor hinzufügen", "Ajouter à Cursor"),
  /** Factual wording only: the connector is listed in Claude's directory. Never "approved" or "certified". */
  listed: L("Claude bağlayıcı dizininde yer alıyor", "Listed in the Claude connector directory", "已收录于 Claude 连接器目录", "Im Claude-Konnektorverzeichnis gelistet", "Référencé dans l'annuaire des connecteurs Claude"),
  directory: L("Claude dizininde gör", "View in Claude directory", "在 Claude 目录中查看", "Im Claude-Verzeichnis öffnen", "Ouvrir dans l'annuaire Claude"),
};

/** Small glass badge linking to the connector's listing in Claude's directory (text only, no logos). */
export function DirectoryBadge({ className = "", track }: { className?: string; track: string }) {
  const { pick } = usePreferences();
  return (
    <a className={`nova-dirbadge ${className}`.trim()} data-track={track} data-testid="mcp-directory-badge" href={MCP_DIRECTORY} target="_blank" rel="noopener noreferrer">
      <Check size={13} strokeWidth={3} aria-hidden="true" />
      <span>{pick(copy.listed)}</span>
    </a>
  );
}

/** Homepage section for the hosted MCP server: a static, text-only transcript plus install links. */
export default function AiAgentsSection() {
  const { pick, lang } = usePreferences();
  return (
    <section id="ai-agents" className="nova-section nova-agents" aria-labelledby="agents-heading" data-testid="home-ai-agents">
      <div className="nova-agents-copy" data-reveal>
        <h2 id="agents-heading">{pick(copy.title)}<em>{pick(copy.titleEm)}</em></h2>
        <DirectoryBadge className="nova-dirbadge-lg" track="agents-mcp-directory" />
        <p className="nova-agents-lead">{pick(copy.lead)}</p>
        <div className="nova-agents-install">
          <div className="nova-agents-links">
            <Link viewTransition className="nova-button nova-button-ghost" to={aiIntegrationPath(lang)}>{pick(AI_HUB_CTA)}</Link>
            <a className="nova-button nova-button-ghost" href={MCP_DIRECTORY} target="_blank" rel="noopener noreferrer">{pick(copy.directory)}</a>
            <a className="nova-button nova-button-ghost nova-agents-cursor" href={MCP_CURSOR} target="_blank" rel="noopener noreferrer">{pick(copy.cursor)}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
