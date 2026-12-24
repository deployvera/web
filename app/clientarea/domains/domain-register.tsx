import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowLeft, Globe2, Search } from "lucide-react";
import type { Route } from "./+types/domain-register";
import { api, type DomainRegistrarInfo, type DomainSearchResult } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { ApiErrorText } from "../../api/error-text";
import CurrencySelect from "../../components/currency-select";
import { billingCurrency, currencyForLanguage, type BillingCurrency } from "../../data/currency";
import { formatPrice } from "../../data/plans";
import LegalConsent, { legalAcceptance } from "../../legal/consent";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { usePreferences } from "../../i18n/context";
import { registrationTarget, type RegisterTarget } from "./account-domains";
import DomainSearchLoading from "./domain-search-loading";
import { AsyncSection, Card, EmptyState, PageHeader } from "../ui";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domainRegister", langFromMatches(matches));
}

const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent";

const TARGET_LABEL = { none: "dm.reg.targetNone", project: "dm.reg.targetProject", account: "dm.reg.targetAccount" } as const;
const TARGET_HINT = { none: "dm.reg.targetNoneHint", project: "dm.reg.targetProjectHint", account: "dm.reg.targetAccountHint" } as const;

const UNAVAILABLE_REASON = {
  TAKEN: "dm.taken",
  NOT_SOLD: "dm.reg.notSold",
  PREMIUM: "dm.reg.premium",
  UNSUPPORTED: "dm.reg.unsupported",
} as const;

function RegisterFlow({ registrar }: { registrar: DomainRegistrarInfo }) {
  const { t, lang } = usePreferences();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const candidates = useApi(() => api.domainConnections().then((result) => result.candidates.filter((item) => item.eligible)), []);

  const [currencyChoice, setCurrencyChoice] = useState<BillingCurrency | null>(
    searchParams.has("currency") ? billingCurrency(searchParams.get("currency")) : null,
  );
  const currency = currencyChoice ?? billingCurrency(registrar.currency, currencyForLanguage(lang));

  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState<string | null>(null);
  const [results, setResults] = useState<DomainSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [pendingTerm, setPendingTerm] = useState("");
  const [searchError, setSearchError] = useState<ApiMessage | null>(null);

  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [years, setYears] = useState(1);
  const [target, setTarget] = useState<RegisterTarget>("none");
  const [deploymentId, setDeploymentId] = useState("");
  const [makeDefault, setMakeDefault] = useState(false);
  const [includeWww, setIncludeWww] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<ApiMessage | null>(null);

  const targetReady = target !== "project" || Boolean(deploymentId);
  const selected = results?.find((item) => item.domain === selectedDomain && item.available && item.price) ?? null;

  const search = async (term: string, searchCurrency: BillingCurrency) => {
    const value = term.trim();
    if (!value) return;
    setPendingTerm(value);
    setSearching(true);
    setSearchError(null);
    setSubmitError(null);
    setSelectedDomain(null);
    try {
      const response = await api.searchDomains(value, searchCurrency);
      setResults(response.results);
      setSearched(value);
    } catch (caught) {
      setSearchError(apiMessage(caught));
    } finally {
      setSearching(false);
    }
  };

  const changeCurrency = (next: BillingCurrency) => {
    setCurrencyChoice(next);
    if (searched) void search(searched, next);
  };

  const submit = async () => {
    if (!selected || !selected.price || !accepted || !targetReady) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const { invoiceId } = await api.createDomainRegistration({
        domain: selected.domain,
        years,
        currency: billingCurrency(selected.price.currency, currency),
        ...registrationTarget({ target, deploymentId, includeWww, makeDefault }),
        legalAcceptance: legalAcceptance(accepted),
      });
      navigate(`/clientarea/invoices/${invoiceId}/pay`);
    } catch (caught) {
      setSubmitError(apiMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-5 sm:p-6">
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void search(query, currency);
          }}
        >
          <div>
            <label htmlFor="dm-search" className="text-sm font-medium text-fg">{t("dm.reg.searchLabel")}</label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="dm-search"
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder={t("dm.searchPlaceholder")}
                maxLength={253}
                className={`${inputClass} min-w-0 flex-1 font-mono`}
              />
              <button type="submit" disabled={searching || !query.trim()} className="nv-btn nv-btn-primary shrink-0 disabled:opacity-50">
                <Search size={16} aria-hidden="true" />
                {searching ? t("dm.searching") : t("dm.search")}
              </button>
            </div>
          </div>
          <CurrencySelect value={currency} onChange={changeCurrency} />
        </form>
        <p className="text-xs leading-relaxed text-panel-muted">{t("dm.reg.taxNote")}</p>
      </Card>

      {searchError && <p role="alert" className="text-sm text-danger"><ApiErrorText error={searchError} /></p>}

      <div aria-live="polite">
        {searching && <DomainSearchLoading term={pendingTerm} />}
        {results === null && !searching && <p className="text-sm text-panel-muted">{t("dm.emptyHint")}</p>}
        {results !== null && searched && !searching && (
          <section aria-labelledby="dm-results" className="space-y-3">
            <h2 id="dm-results" className="text-base font-medium text-fg break-words">{t("dm.resultsFor", { query: searched })}</h2>
            {results.length === 0 ? (
              <p className="text-sm text-panel-muted">{t("dm.reg.noResults")}</p>
            ) : (
              <Card>
                <fieldset>
                  <legend className="sr-only">{t("dm.reg.resultsLabel")}</legend>
                  <ul className="divide-y divide-panel-border">
                    {results.map((result) => {
                      const sellable = result.available && result.price !== null;
                      const checked = selectedDomain === result.domain;
                      return (
                        <li key={result.domain}>
                          <label
                            className={`flex items-center gap-3 px-4 py-3.5 sm:px-5 ${
                              sellable
                                ? "cursor-pointer hover:bg-panel-hover has-[:checked]:bg-accent/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-accent"
                                : "opacity-75"
                            }`}
                          >
                            <input
                              type="radio"
                              name="dm-domain"
                              value={result.domain}
                              checked={checked}
                              disabled={!sellable}
                              onChange={() => {
                                setSelectedDomain(result.domain);
                                setSubmitError(null);
                              }}
                              className="size-4 shrink-0 accent-[var(--color-accent)]"
                            />
                            <span className="min-w-0 flex-1 break-all font-mono text-[15px] text-fg">{result.domain}</span>
                            {sellable && result.price ? (
                              <span className="shrink-0 text-right">
                                <span className="block text-sm font-medium tabular-nums text-fg">
                                  {formatPrice(Number(result.price.register), lang, result.price.currency)}
                                  <span className="ml-1 text-xs font-normal text-panel-muted">{t("dm.perYear")}</span>
                                </span>
                                <span className="block text-[11px] text-accent">{checked ? t("dm.reg.selected") : t("dm.available")}</span>
                              </span>
                            ) : (
                              <span className="shrink-0 text-right text-xs text-panel-muted">
                                {t(UNAVAILABLE_REASON[result.reason ?? "TAKEN"] ?? "dm.taken")}
                              </span>
                            )}
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>
              </Card>
            )}
          </section>
        )}
      </div>

      {selected && selected.price && (
        <Card className="space-y-5 p-5 sm:p-6">
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <h2 className="break-all text-base font-medium text-fg">{t("dm.reg.detailsTitle", { domain: selected.domain })}</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="dm-years" className="text-sm font-medium text-fg">{t("dm.reg.years")}</label>
                <select id="dm-years" value={years} onChange={(event) => setYears(Number(event.currentTarget.value))} className={`${inputClass} mt-2`}>
                  {[1, 2, 3, 4, 5].map((count) => (
                    <option key={count} value={count}>{t("dm.reg.yearsOption", { count })}</option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="space-y-2" data-testid="register-target">
              <legend className="text-sm font-medium text-fg">{t("dm.reg.targetLabel")}</legend>
              {(["none", "project", "account"] as const).map((option) => (
                <label
                  key={option}
                  className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors ${
                    target === option ? "border-accent bg-accent/5" : "border-panel-border"
                  }`}
                >
                  <input
                    type="radio"
                    name="dm-target"
                    value={option}
                    checked={target === option}
                    onChange={() => setTarget(option)}
                    className="mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]"
                  />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 font-medium text-fg">
                      {t(TARGET_LABEL[option])}
                      {option === "account" && (
                        <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent">{t("dm.reg.recommended")}</span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-panel-muted">{t(TARGET_HINT[option])}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            {target === "project" && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="dm-publish" className="text-sm font-medium text-fg">{t("dm.reg.publishLabel")}</label>
                  <select
                    id="dm-publish"
                    value={deploymentId}
                    onChange={(event) => setDeploymentId(event.currentTarget.value)}
                    disabled={candidates.loading}
                    className={`${inputClass} mt-2`}
                  >
                    <option value="">{t("dm.reg.projectPick")}</option>
                    {(candidates.data ?? []).map((item) => (
                      <option key={item.deploymentId} value={item.deploymentId}>{item.deploymentName}</option>
                    ))}
                  </select>
                </div>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-fg">
                  <input
                    type="checkbox"
                    checked={includeWww}
                    onChange={(event) => setIncludeWww(event.currentTarget.checked)}
                    className="mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]"
                  />
                  <span>{t("dm.reg.wwwLabel")}</span>
                </label>
                <p className="text-xs leading-relaxed text-panel-muted">{t("dm.reg.publishHint")}</p>
              </div>
            )}

            {target === "account" && (
              <div className="space-y-2">
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-fg">
                  <input
                    type="checkbox"
                    checked={makeDefault}
                    onChange={(event) => setMakeDefault(event.currentTarget.checked)}
                    className="mt-0.5 size-4 shrink-0 accent-[var(--color-accent)]"
                  />
                  <span>{t("dm.reg.makeDefault")}</span>
                </label>
                <p className="text-xs leading-relaxed text-panel-muted">{t("dm.reg.accountHint")}</p>
              </div>
            )}

            <div className="space-y-1.5 rounded-xl border border-panel-border p-3.5 text-sm">
              <p className="text-fg">
                <span className="font-medium tabular-nums">{formatPrice(Number(selected.price.register), lang, selected.price.currency)}</span>{" "}
                <span className="text-panel-muted">{t("dm.perYear")}</span>
              </p>
              <p className="text-xs text-panel-muted">
                {t("dm.reg.renewNote", { price: formatPrice(Number(selected.price.renew), lang, selected.price.currency) })}
              </p>
              <p className="text-xs leading-relaxed text-panel-muted">{t("dm.reg.totalNote")}</p>
            </div>

            <LegalConsent context="SERVICE_PAID" accepted={accepted} onAcceptedChange={setAccepted} />

            {submitError && (
              <div role="alert" className="space-y-2 text-sm text-danger">
                <p><ApiErrorText error={submitError} /></p>
                {submitError.code === "REGISTRANT_PROFILE_INCOMPLETE" && (
                  <Link to="/clientarea/profile" className="nv-btn nv-btn-ghost">{t("dm.reg.profileLink")}</Link>
                )}
              </div>
            )}

            <div className="space-y-2">
              <button type="submit" disabled={submitting || !accepted || !targetReady} className="nv-btn nv-btn-primary w-full disabled:opacity-50 sm:w-auto">
                {submitting ? t("dm.reg.submitting") : t("dm.reg.submit")}
              </button>
              <p className="text-xs text-panel-muted">{t("dm.reg.submitHint")}</p>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}

export default function DomainRegister() {
  const { t } = usePreferences();
  const registrar = useApi(() => api.domainRegistrar(), []);

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/clientarea/domains"
          className="inline-flex items-center gap-1.5 text-sm text-panel-muted transition-colors hover:text-fg"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {t("dm.wiz.backToDomains")}
        </Link>
        <div className="mt-4">
          <PageHeader title={t("dm.registerTitle")} description={t("dm.registerLead")} />
        </div>
      </div>
      <AsyncSection state={registrar}>
        {(info) =>
          info.available ? (
            <RegisterFlow registrar={info} />
          ) : (
            <EmptyState icon={<Globe2 size={26} />} title={t("sv.comingSoon")} description={t("dm.comingSoonLead")} />
          )
        }
      </AsyncSection>
    </div>
  );
}
