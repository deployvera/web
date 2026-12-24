import { Check, Minus } from "lucide-react";
import type { ApiPlan } from "../api/client";
import { FREE_PLAN_ID } from "../data/free-plan";
import { formatPlanCpu, formatPlanMemory, type Language } from "../i18n/config";
import { usePreferences } from "../i18n/context";

type Text = Record<Language, string>;
const L = (tr: string, en: string, de: string, fr: string, zh: string): Text => ({ tr, en, de, fr, zh });

const copy = {
  title: L("Paketleri karşılaştırın", "Compare plans", "Tarife vergleichen", "Comparer les forfaits", "套餐对比"),
  feature: L("Özellik", "Feature", "Funktion", "Fonctionnalité", "功能"),
  yes: L("Dahil", "Included", "Enthalten", "Inclus", "包含"),
  no: L("Dahil değil", "Not included", "Nicht enthalten", "Non inclus", "不包含"),
};

const limits: [Text, (plan: ApiPlan, lang: Language) => string][] = [
  [L("vCPU", "vCPU", "vCPU", "vCPU", "vCPU"), (plan, lang) => formatPlanCpu(plan.cpu_limit ?? 0, lang)],
  [L("RAM", "RAM", "RAM", "RAM", "内存"), (plan, lang) => formatPlanMemory(plan.memory_mb ?? 0, lang)],
  [L("SSD disk", "SSD storage", "SSD-Speicher", "Stockage SSD", "SSD 存储"), (plan) => `${plan.disk_gb ?? "—"} GB`],
  [L("Uygulama sayısı", "Applications", "Anwendungen", "Applications", "应用数量"), (plan) => String(plan.app_quota ?? "—")],
];

/** Each row mirrors a rule the API or the edge enforces; `paidOnly` rows are refused for `container-free`. */
const features: [Text, "all" | "paidOnly"][] = [
  [L("HTTPS’li alt alan adı", "Subdomain with HTTPS", "Subdomain mit HTTPS", "Sous-domaine avec HTTPS", "带 HTTPS 的子域名"), "all"],
  [L("Yönetilen PostgreSQL, MySQL, MongoDB, Redis", "Managed PostgreSQL, MySQL, MongoDB, Redis", "Verwaltetes PostgreSQL, MySQL, MongoDB, Redis", "PostgreSQL, MySQL, MongoDB, Redis managés", "托管 PostgreSQL、MySQL、MongoDB、Redis"), "all"],
  [L("Kendi alan adınız", "Your own domain", "Eigene Domain", "Votre propre domaine", "自定义域名"), "paidOnly"],
  [L("Git push ile otomatik yayın", "Automatic deploy on Git push", "Automatisches Deployment bei Git-Push", "Déploiement automatique au Git push", "Git push 自动部署"), "paidOnly"],
  [L("WebSocket", "WebSocket", "WebSocket", "WebSocket", "WebSocket"), "paidOnly"],
  [L("Önizleme parola koruması", "Password-protected previews", "Passwortschutz für Vorschauen", "Aperçus protégés par mot de passe", "预览密码保护"), "paidOnly"],
  [L("Özel TCP/UDP portu", "Dedicated TCP/UDP port", "Eigener TCP/UDP-Port", "Port TCP/UDP dédié", "独立 TCP/UDP 端口"), "paidOnly"],
  [L("Hata takibi", "Error tracking", "Fehlerverfolgung", "Suivi des erreurs", "错误追踪"), "paidOnly"],
];

export default function PlanCompare({ plans }: { plans: ApiPlan[] }) {
  const { lang } = usePreferences();
  if (!plans.some((plan) => plan.id === FREE_PLAN_ID) || plans.length < 2) return null;
  const name = (plan: ApiPlan) => (typeof plan.name === "string" ? plan.name : plan.name[lang] || plan.name.en);
  const cell = "border-t border-line-strong px-3 py-2.5 text-center";
  const head = "border-t border-line-strong px-3 py-2.5 text-left font-normal";
  return (
    <div className="mx-auto mt-10 w-full max-w-4xl" data-testid="plan-compare">
      <h3 className="mb-3 text-center text-lg font-semibold">{copy.title[lang]}</h3>
      {/* relative: keeps the sr-only cell labels inside the scroller, else the page scrolls sideways on phones. */}
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <thead>
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-normal"><span className="sr-only">{copy.feature[lang]}</span></th>
              {plans.map((plan) => <th key={plan.id} scope="col" className="px-3 py-2 text-center font-semibold">{name(plan)}</th>)}
            </tr>
          </thead>
          <tbody>
            {limits.map(([label, value]) => (
              <tr key={label.en}>
                <th scope="row" className={head}>{label[lang]}</th>
                {plans.map((plan) => <td key={plan.id} className={cell}>{value(plan, lang)}</td>)}
              </tr>
            ))}
            {features.map(([label, rule]) => (
              <tr key={label.en}>
                <th scope="row" className={head}>{label[lang]}</th>
                {plans.map((plan) => {
                  const included = rule === "all" || plan.id !== FREE_PLAN_ID;
                  return (
                    <td key={plan.id} className={cell}>
                      {included ? <Check size={16} className="mx-auto text-accent" aria-hidden="true" /> : <Minus size={16} className="mx-auto opacity-50" aria-hidden="true" />}
                      <span className="sr-only">{included ? copy.yes[lang] : copy.no[lang]}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
