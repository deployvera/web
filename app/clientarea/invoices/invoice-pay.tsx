import type { Route } from "./+types/invoice-pay";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { formatPrice } from "../../data/plans";
import { usePreferences } from "../../i18n/context";

}


  const { t, lang } = usePreferences();


  const [pending, setPending] = useState(false);

    event.preventDefault();
    setPending(true);
      setPaid(true);
  };

  if (paid) {
    return (
      <div className="mx-auto max-w-lg space-y-6 py-10 text-center">
        </span>
        <div>
          <h1 className="text-2xl tracking-[-0.035em] text-fg sm:text-3xl">
            {t("iv.successTitle")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-panel-muted">
          </p>
        </div>

        <Card className="p-5 text-left">
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-panel-muted">{t("iv.total")}</dt>
            </div>
          </dl>
        </Card>

        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            to="/clientarea/invoices"
          >
            {t("iv.backToInvoices")}
          </Link>
          <Link
            to={`/clientarea/invoices/${invoice.id}`}
          >
            {t("iv.viewInvoice")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-panel-muted">
        </p>
      </div>


      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
        <Card className="p-5 sm:p-6">


                <input
                  required
                />
              </div>


        </Card>

        <Card className="h-fit p-5">
          <h2 className="text-sm font-semibold text-fg">{t("iv.payingFor")}</h2>
          <div className="mt-5 border-t border-panel-border pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-panel-muted">{t("iv.total")}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
