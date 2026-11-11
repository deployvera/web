import CurrencySelect from "../../components/currency-select";
import { currencyForLanguage, type BillingCurrency } from "../../data/currency";
import { freePlanCopy } from "../../data/free-plan";
import { formatPrice } from "../../data/plans";
import { formatPlanCpu, formatPlanMemory } from "../../i18n/config";
import { usePreferences } from "../../i18n/context";
import { useSessionHint } from "../../api/auth";
import { api } from "../../api/client";
import { useApi } from "../../api/use-api";
import { motionCopy } from "../motion-copy";



export default function NovaHome() {
  const { lang, t, pick } = usePreferences();
  const c = motionCopy[lang];
  const freeCopy = freePlanCopy(lang);
  const session = useSessionHint();
  const root = useRef<HTMLElement>(null);
  const [currency, setCurrency] = useState<BillingCurrency>(currencyForLanguage(lang));
  const terms = offerCopy(lang);
  const founderPercent = directPurchaseOffer(plans.data?.founderOffer);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-in"); reveal.unobserve(entry.target); }
    }), { threshold: 0.12 });

  useEffect(() => {
  }, []);

  return (
    <main ref={root} className="nova">
      </section>

        <header className="nova-head" data-reveal>
        </header>
        <ol className="nova-steps">
        </ol>
      </section>


      </section>

      {/* ───────── Pricing (amounts always come from the API) ───────── */}
      <section id="plans" className="nova-section nova-pricing" aria-labelledby="plans-heading">
        <header className="nova-head nova-head-split" data-reveal>
          <div className="nova-plan-controls">
            <div className="nova-billing" role="group" aria-label={t("plans.monthly")}>
              {(["monthly", "yearly"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>
                  {t(value === "monthly" ? "plans.monthly" : "plans.yearly")}
                </button>
              ))}
            </div>
          </div>
        </header>
        {founderPercent > 0 && (
        )}
        {plans.loading && !plans.data ? (
          <p role="status">{t("common.loading")}</p>
        ) : plans.error ? (
          <p role="alert">{t(plans.error.key, plans.error.vars)}</p>
        ) : (
          <div className="nova-plans">
              const regular = planPrice(plan, period);
              const price = planPrice(plan, period, founderPercent);
              const free = Number(plan.monthly_price) === 0 && Number(plan.yearly_price) === 0;
              const featured = plan.id === "container-standard";
              return (
                  <h3>{typeof plan.name === "string" ? plan.name : plan.name[lang] || plan.name.en}</h3>
                  <p className="nova-plan-cycle">
                    {free ? freeCopy.permanent : period === "yearly" ? terms.annualBilling(formatPrice(price.total, lang, plan.currency)) : terms.monthlyBilling}
                  </p>
                  <ul>
                      <li key={spec}><Check size={16} />{spec}</li>
                    ))}
                  </ul>
                    className={`nova-button ${free || featured ? "nova-button-primary" : "nova-button-ghost"}`}
                    to={`${session ? "/clientarea/order" : "/register"}?category=container&plan=${encodeURIComponent(plan.id)}&period=${period}&currency=${currency}`}
                  >
                    {free ? freeCopy.start : t("plans.select")}
                    <i><ArrowUpRight size={17} /></i>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ───────── FAQ ───────── */}
      <section id="faq" className="nova-section nova-faq" aria-labelledby="faq-heading">
        <div>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ───────── Closing ───────── */}
        <div data-reveal>
            <i><ArrowRight size={18} /></i>
          </Link>
        </div>
      </section>
    </main>
  );
}
