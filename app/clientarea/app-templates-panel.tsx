import { useState } from "react";
import { useNavigate } from "react-router";
import { Check, Download, Sparkles } from "lucide-react";
import { api } from "../api/client";
import { apiMessage } from "../api/errors";
import { APP_TEMPLATES, APP_TEMPLATE_COPY, appTemplateInstallPath, type AppTemplate } from "../data/app-templates";
import { buildDeploymentPayload, initialValues } from "./deployments/new/form-values";
import { deploymentDetailPath } from "./deployments/new/first-build";
import { isDeployable } from "./deployments/new/use-deployment-form";
import { templateValues } from "./deployments/new/template-values";
import { generatePreviewPassword } from "./deployments/preview-password";
import { usePreferences } from "../i18n/context";

const SENT_KEY = "deployvera:app-template-interest:v1";

function readSent(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SENT_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

type Status = "idle" | "sending" | "sent" | "failed" | "installing";

/**
 * Hazır uygulama şablonları. `available` olan şablon tek tıkla (tek uygun hizmet varsa) ya da sihirbaz
 * ön dolduruşuyla (birden çok hizmette hangisi olduğu sorulur) kurulur; diğerleri destek talebiyle ilgi kaydıdır.
 */
export function AppTemplatesPanel({ compact = false }: { compact?: boolean }) {
  const { pick, t } = usePreferences();
  const [sent, setSent] = useState<string[]>(() => (typeof window === "undefined" ? [] : readSent()));
  const [status, setStatus] = useState<Record<string, Status>>({});

  const navigate = useNavigate();
  const [installError, setInstallError] = useState<Record<string, string>>({});

  // Notlu şablonda önce not (+ tek hizmette önizleme parolası) gösterilir, onayla ilerler. Hiç hizmet yoksa siparişe gider.
  const [pending, setPending] = useState<{ templateId: string; serviceId?: string; password: string } | null>(null);

  const fail = (id: string, caught: unknown) => {
    const message = apiMessage(caught);
    setInstallError((prev) => ({ ...prev, [id]: t(message.key, message.vars) }));
    setStatus((prev) => ({ ...prev, [id]: "idle" }));
  };

  // Wizard ile aynı payload kaynağı (templateValues).
  const deploy = async (template: AppTemplate, serviceId: string, password: string) => {
    setStatus((prev) => ({ ...prev, [template.id]: "installing" }));
    try {
      const values = initialValues({ serviceId, name: template.id, ...templateValues(template, password) });
      const { deployment, buildStarted } = await api.createDeployment(serviceId, buildDeploymentPayload(values, []));
      navigate(deploymentDetailPath(deployment.id, buildStarted));
    } catch (caught) {
      fail(template.id, caught);
    }
  };

  const proceed = (template: AppTemplate, serviceId: string | undefined, password: string) =>
    serviceId ? deploy(template, serviceId, password) : navigate(appTemplateInstallPath(template.id));

  // Tek uygun hizmet: doğrudan kurar. Birden çoksa yanlış hizmete kurmamak için sihirbazda seçtirir; hiç yoksa siparişe gider.
  const install = async (template: AppTemplate) => {
    setInstallError((prev) => ({ ...prev, [template.id]: "" }));
    setPending(null);
    setStatus((prev) => ({ ...prev, [template.id]: "installing" }));
    try {
      const { services } = await api.services();
      const deployable = services.filter(isDeployable);
      if (deployable.length === 0) return navigate("/clientarea/order");
      const serviceId = deployable.length === 1 ? deployable[0].id : undefined;
      const password = generatePreviewPassword();
      if (!template.ownerNote && !template.dataWarning) return await proceed(template, serviceId, password);
      setPending({ templateId: template.id, serviceId, password });
      setStatus((prev) => ({ ...prev, [template.id]: "idle" }));
    } catch (caught) {
      fail(template.id, caught);
    }
  };

  const notify = async (template: AppTemplate) => {
    setStatus((prev) => ({ ...prev, [template.id]: "sending" }));
    try {
      await api.createTicket({
        department: "SALES",
        priority: "LOW",
        subject: `[${pick(APP_TEMPLATE_COPY.ticketSubject)}] ${template.name}`,
        message: `${pick(APP_TEMPLATE_COPY.ticketSubject)}: ${template.name}`,
      });
      const next = [...sent, template.id];
      setSent(next);
      localStorage.setItem(SENT_KEY, JSON.stringify(next));
      setStatus((prev) => ({ ...prev, [template.id]: "sent" }));
    } catch (caught) {
      void apiMessage(caught);
      setStatus((prev) => ({ ...prev, [template.id]: "failed" }));
    }
  };

  return (
    <div className="space-y-4">
      {!compact && <p className="text-sm leading-relaxed text-panel-muted">{pick(APP_TEMPLATE_COPY.lead)}</p>}
      <ul className={`grid gap-3 ${compact ? "sm:grid-cols-3" : "md:grid-cols-3"}`}>
        {APP_TEMPLATES.map((template) => {
          const done = sent.includes(template.id) || status[template.id] === "sent";
          const state = status[template.id] ?? "idle";
          return (
            <li key={template.id} className="flex flex-col gap-3 rounded-2xl border border-panel-border p-4">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-fg">
                  {template.name}
                  {!template.available && (
                    <span className="rounded-full border border-panel-border px-2 py-0.5 text-[11px] font-normal text-panel-muted">
                      {pick(APP_TEMPLATE_COPY.soon)}
                    </span>
                  )}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-panel-muted">{pick(template.tagline)}</p>
              </div>
              {template.available ? (
                <button
                  type="button"
                  disabled={state === "installing"}
                  onClick={() => void install(template)}
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-medium text-brand-ink disabled:opacity-60"
                >
                  <Download size={14} />
                  {state === "installing" ? pick(APP_TEMPLATE_COPY.sending) : pick(APP_TEMPLATE_COPY.install)}
                </button>
              ) : (
              <button
                type="button"
                disabled={done || state === "sending"}
                onClick={() => void notify(template)}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs font-medium text-fg enabled:hover:bg-panel-hover disabled:opacity-70"
              >
                {done ? <Check size={14} /> : <Sparkles size={14} />}
                {done
                  ? pick(APP_TEMPLATE_COPY.sent)
                  : state === "sending"
                    ? pick(APP_TEMPLATE_COPY.sending)
                    : pick(APP_TEMPLATE_COPY.notify)}
              </button>
              )}
              {pending?.templateId === template.id && (
                <div className="space-y-2 rounded-xl border border-panel-border p-3 text-xs leading-relaxed text-panel-muted">
                  {template.ownerNote && <p>{pick(template.ownerNote)}</p>}
                  {template.previewProtected && pending.serviceId && (
                    <p>
                      {pick(APP_TEMPLATE_COPY.previewLogin)} <code className="select-all break-all text-fg">preview / {pending.password}</code>
                    </p>
                  )}
                  {template.dataWarning && <p>{pick(template.dataWarning)}</p>}
                  <button
                    type="button"
                    disabled={state === "installing"}
                    onClick={() => void proceed(template, pending.serviceId, pending.password)}
                    className="rounded-full bg-accent px-4 py-2 font-medium text-brand-ink disabled:opacity-60"
                  >
                    {pick(APP_TEMPLATE_COPY.confirmInstall)}
                  </button>
                </div>
              )}
              {installError[template.id] && (
                <p role="alert" className="text-xs text-red-400">{installError[template.id]}</p>
              )}
              {state === "failed" && (
                <p role="alert" className="text-xs text-red-400">{pick(APP_TEMPLATE_COPY.failed)}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
