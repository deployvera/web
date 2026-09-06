import {
  Check,
  CheckCircle2,
  Cloud,
  Container,
  Cpu,
  Globe,
  HardDrive,
  Server,
  Sparkles,
} from "lucide-react";
import type { Route } from "./+types/order";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { PRODUCT_CATEGORIES, type ProductIcon } from "../../data/products";
import { usePreferences } from "../../i18n/context";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("order", langFromMatches(matches));
}

const ICONS: Record<ProductIcon, typeof Server> = {
  shared: HardDrive,
  vps: Server,
  vds: Cpu,
  container: Container,
  domain: Globe,
  cloud: Cloud,
};

type Period = "monthly" | "yearly";

  const { t, pick, lang } = usePreferences();
  const [searchParams] = useSearchParams();

  const requestedCategory = searchParams.get("category");
  const [categoryId, setCategoryId] = useState(
      ? requestedCategory!
  );


    return (
      <div className="mx-auto max-w-lg space-y-6 py-10 text-center">
        </span>
        <div>
          <h1 className="text-2xl tracking-[-0.035em] text-fg sm:text-3xl">
            {t("sv.orderedTitle")}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-panel-muted">
          </p>
        </div>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
          >
            {t("sv.orderMore")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title={t("sv.orderTitle")} description={t("sv.orderLead")} />

        {PRODUCT_CATEGORIES.map((item) => {
          const Icon = ICONS[item.icon];
          const selected = item.id === categoryId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoryId(item.id)}
              aria-pressed={selected}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
                selected
                  : "border-panel-border bg-panel-card text-fg-muted hover:text-fg"
              }`}
            >
              <Icon size={15} />
              {pick(item.name)}
            </button>
          );
        })}
      </div>

        <p className="text-sm leading-relaxed text-panel-muted">{pick(category.description)}</p>
        {category.highlight && (
            <Container size={16} className="mt-0.5 shrink-0" />
            {pick(category.highlight)}
          </p>
        )}

      <div className="inline-flex items-center gap-1 rounded-full border border-panel-border bg-panel-card p-1.5">
        {(["monthly", "yearly"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setPeriod(option)}
            aria-pressed={period === option}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              period === option ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"
            }`}
          >
            {t(option === "monthly" ? "sv.monthly" : "sv.yearly")}
          </button>
        ))}
      </div>





    </div>
  );
}
