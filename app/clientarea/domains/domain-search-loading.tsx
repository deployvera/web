import { usePreferences } from "../../i18n/context";
import { Card } from "../ui";

const MAX_LABEL_LENGTH = 24;

/** "deneme.com" yazılsa bile satırlarda yalnız ad kısmı gösterilir. */
export function searchLabel(term: string): string {
  const label = term.trim().toLowerCase().split(".")[0]?.replace(/[^a-z0-9-]/g, "") ?? "";
  return (label || "ornek").slice(0, MAX_LABEL_LENGTH);
}

export default function DomainSearchLoading({ term }: { term: string }) {
  const { t } = usePreferences();
  const label = searchLabel(term);

  return (
    <Card className="overflow-hidden" data-testid="domain-search-loading">
      <div role="status" className="flex items-center gap-3 border-b border-panel-border px-4 py-3.5 sm:px-5">
      </div>
      <ul className="divide-y divide-panel-border" aria-hidden="true">
            <span className="min-w-0 flex-1 break-all font-mono text-[15px] text-fg">
              {label}
              <span className="text-panel-muted">.{tld}</span>
            </span>
            <span className="ds-shimmer h-4 w-16 shrink-0 rounded-md" />
          </li>
        ))}
      </ul>
    </Card>
  );
}
