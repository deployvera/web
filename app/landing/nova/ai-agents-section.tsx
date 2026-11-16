import type { Localized } from "../../i18n/config";
import { usePreferences } from "../../i18n/context";

const L = (tr: string, en: string, zh: string, de: string, fr: string): Localized => ({ tr, en, zh, de, fr });

export const MCP_CURSOR = "https://cursor.com/install-mcp?name=deployvera&config=eyJ1cmwiOiJodHRwczovL21jcC5kZXBsb3l2ZXJhLmNvbS9tY3AifQ%3D%3D";
export const MCP_DIRECTORY = "https://claude.ai/directory/connectors/deployvera";

const copy = {
  lead: L(
  ),
  cursor: L("Cursor'a ekle", "Add to Cursor", "添加到 Cursor", "Zu Cursor hinzufügen", "Ajouter à Cursor"),
};

  const { pick } = usePreferences();
  return (
  );
}

/** Homepage section for the hosted MCP server: a static, text-only transcript plus install links. */
export default function AiAgentsSection() {
  return (
    <section id="ai-agents" className="nova-section nova-agents" aria-labelledby="agents-heading" data-testid="home-ai-agents">
      <div className="nova-agents-copy" data-reveal>
        <h2 id="agents-heading">{pick(copy.title)}<em>{pick(copy.titleEm)}</em></h2>
        <p className="nova-agents-lead">{pick(copy.lead)}</p>
        <div className="nova-agents-install">
          <div className="nova-agents-links">
            <a className="nova-button nova-button-ghost" href={MCP_DIRECTORY} target="_blank" rel="noopener noreferrer">{pick(copy.directory)}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
