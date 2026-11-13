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
import { AsyncSection, Card, EmptyState, PageHeader } from "../ui";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("domainRegister", langFromMatches(matches));
}

const inputClass =
  "w-full rounded-xl border border-panel-border bg-panel-bg px-3.5 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent";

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
  const [searchError, setSearchError] = useState<ApiMessage | null>(null);

  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [years, setYears] = useState(1);
  const [deploymentId, setDeploymentId] = useState("");
  const [includeWww, setIncludeWww] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<ApiMessage | null>(null);

  const selected = results?.find((item) => item.domain === selectedDomain && item.available && item.price) ?? null;

  const search = async (term: string, searchCurrency: BillingCurrency) => {
    const value = term.trim();
    if (!value) return;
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
    setSubmitting(true);
    setSubmitError(null);
    try {
      const { invoiceId } = await api.createDomainRegistration({
        domain: selected.domain,
        years,
        currency: billingCurrency(selected.price.currency, currency),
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
        {results === null && !searching && <p className="text-sm text-panel-muted">{t("dm.emptyHint")}</p>}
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

              <div className="space-y-3">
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
