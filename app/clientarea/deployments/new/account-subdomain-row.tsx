import { useId } from "react";
import { ArrowRight, Layers } from "lucide-react";
import { usePreferences } from "../../../i18n/context";
import { JoinedLabelField } from "../../domains/account-domain-parts";
import { isValidLabel, publishSuffix, subdomainHost } from "../../domains/account-domains";
import type { AccountSubdomainChoice } from "./use-account-subdomain";

/** "Bu proje alan adınızda yayınlansın" satırı; herhangi bir doğrulanmış hesap alan adı varken görünür. */
export function AccountSubdomainRow({ choice }: { choice: AccountSubdomainChoice }) {
  const { t } = usePreferences();
  const id = useId();
  if (!choice.domain) return null;
  const valid = isValidLabel(choice.label);
  const multiple = choice.domains.length > 1;
  const lead = multiple ? "acd.new.leadChoose" : choice.hasDefault ? "acd.new.lead" : "acd.new.leadOptIn";
  const address = valid ? subdomainHost(choice.label, choice.domain.domain, choice.domain.baseLabel) : null;
  return (
    <section aria-labelledby={`${id}-t`} data-testid="account-subdomain-row" className="space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-4">
      <div className="flex items-start gap-3">
        <span className="rounded-lg bg-accent/10 p-2 text-accent"><Layers size={16} aria-hidden="true" /></span>
        <div className="min-w-0">
          <h3 id={`${id}-t`} className="text-sm font-medium text-fg">{t("acd.new.title")}</h3>
          <p className="mt-1 text-xs leading-relaxed text-panel-muted">{t(lead, { domain: publishSuffix(choice.domain) })}</p>
        </div>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-fg">
        <input
          type="checkbox"
          checked={!choice.optOut}
          onChange={(event) => choice.setOptOut(!event.currentTarget.checked)}
          className="size-4 shrink-0 accent-[var(--color-accent)]"
        />
        {t("acd.new.use")}
      </label>
      {!choice.optOut && (
        <div className="space-y-2">
          <label htmlFor={`${id}-l`} className="block text-xs font-medium text-fg">{t("acd.quick.label")}</label>
          <JoinedLabelField
            id={`${id}-l`}
            value={choice.label}
            onChange={choice.setLabel}
            invalid={choice.label.length > 0 && !valid}
            describedBy={`${id}-p`}
            domain={publishSuffix(choice.domain)}
            options={choice.domains}
            selectedId={choice.domain.id}
            onDomainChange={choice.setDomainId}
            domainLabel={t("acd.quick.domain")}
          />
          <p id={`${id}-p`} aria-live="polite" className="flex min-h-5 flex-wrap items-center gap-1.5 break-all text-xs text-panel-muted">
            {choice.label.length > 0 && !valid ? (
              <span className="text-danger">{t("acd.quick.invalid")}</span>
            ) : address ? (
              <>
                <ArrowRight size={12} aria-hidden="true" className="shrink-0 text-fg-subtle" />
                <span className="sr-only">{t("acd.quick.preview")}</span>
                <span data-testid="new-subdomain-preview" className="font-mono text-fg">{address}</span>
              </>
            ) : null}
          </p>
        </div>
      )}
    </section>
  );
}
