import { internalMode } from "../../lib/internal-mode";
import type { Route } from "./+types/settings";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { Link } from "react-router";
import { ArrowRight, Bell, CheckCircle2, Clock3, GitBranch, KeyRound, ShieldCheck } from "lucide-react";
import { LEGAL_DOCUMENTS } from "../../legal/documents";
import { AsyncSection, Card, PageHeader } from "../ui";
import MfaCard from "./mfa-card";
import PasswordCard from "./password-card";
import AgentAccessCard from "./agent-access-card";
import SessionsCard from "./sessions-card";
import { usePreferences } from "../../i18n/context";
import { useState } from "react";
import { api, type ApiProfile } from "../../api/client";
import { useApi } from "../../api/use-api";
import { apiMessage } from "../../api/errors";
import { veyraTokenCopy } from "./veyra-tokens/copy";
import { VEYRA_IN_PANEL } from "../veyra/visible";
import { useHarman } from "../harman/harman-mode";
import { HarmanAppearanceCard, HarmanProfileCard } from "../harman/account-cards";
import { hc } from "../harman/copy";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("settings", langFromMatches(matches));
}

type StatusLineProps = {
  label: string;
  description: string;
  status: "active" | "choice" | "planned";
};

function StatusLine({ label, description, status }: StatusLineProps) {
  const { t } = usePreferences();
  const active = status === "active";
  return (
    <div className="flex items-start justify-between gap-5 py-4">
      <div className="min-w-0">
        <p className="text-sm text-fg">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-panel-muted">
          {description}
        </p>
      </div>
      <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] ${active ? "border-success/25 bg-success/10 text-success" : "border-panel-border bg-elev text-panel-muted"}`}>
        {active ? <CheckCircle2 size={12} /> : <Clock3 size={12} />}
        {t(status === "active" ? "pa.statusActive" : status === "choice" ? "pa.statusAtLogin" : "pa.statusPlanned")}
      </span>
    </div>
  );
}

function BuildFailureToggle({ profile, onChanged }: { profile: ApiProfile; onChanged: (profile: ApiProfile) => void }) {
  const { t } = usePreferences();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const enabled = profile.build_failure_notifications;

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      const { user } = await api.updateBuildFailureNotifications(!enabled);
      onChanged(user);
    } catch (caught) {
      const message = apiMessage(caught);
      setError(t(message.key, message.vars));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="py-4">
      <div className="flex items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="text-sm text-fg">{t("pa.buildFailureAlerts")}</p>
          <p className="mt-1 text-xs leading-relaxed text-panel-muted">{t("pa.buildFailureAlertsDesc")}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label={t("pa.buildFailureAlerts")}
          disabled={busy}
          onClick={() => void toggle()}
          className="panel-toggle mt-0.5 disabled:opacity-50"
        />
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}

function VeyraTokensCard() {
  const { lang } = usePreferences();
  const c = veyraTokenCopy(lang);
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <KeyRound size={17} className="text-accent" />
        <h2 className="text-sm font-semibold text-fg">{c.navTitle}</h2>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-panel-muted">{c.navDescription}</p>
      <Link to="/clientarea/settings/veyra-tokens" className="mt-4 inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs font-medium text-fg transition-colors hover:bg-panel-hover">
        {c.navLink}
        <ArrowRight size={14} />
      </Link>
    </Card>
  );
}

const COPY = {
  advanced: { tr: "Gelişmiş: ajan erişimi, güvenlik ve bildirimler", en: "Advanced: agent access, security and notifications", de: "Erweitert: Agentenzugriff, Sicherheit und Benachrichtigungen", fr: "Avancé : accès agent, sécurité et notifications", zh: "高级：代理访问、安全与通知" },
};

export default function Settings() {
  const { t, pick } = usePreferences();
  const profileState = useApi(() => api.me().then((result) => result.user), []);
  const harman = useHarman();
  // Harman reads as one calm column; the classic layout keeps its two-column flow.
  const cols = harman ? "hm-stack" : "columns-1 gap-3 lg:columns-2 [&>*]:mb-3 [&>*]:break-inside-avoid";

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={harman ? pick(hc.accountEyebrow) : undefined}
        title={harman ? pick(hc.accountTitle) : t("pa.settingsTitle")}
        description={harman ? pick(hc.accountLead) : t("pa.settingsLead")}
      />

      {/*
        Grid yerine sütun akışı: grid'de her satır, o satırdaki en uzun
        kartın boyunu alıyor ve kısa kartın altında boşluk kalıyordu.
        Sütun akışında kartlar doğal boylarıyla yerleşip boşluğu dolduruyor.
        `break-inside-avoid` bir kartın iki sütuna bölünmesini engelliyor.
      */}
      <div className={cols}>
        {harman && <HarmanProfileCard />}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <GitBranch size={17} className="text-accent" />
            <h2 className="text-sm font-semibold text-fg">{pick({ tr: "Git bağlantıları", en: "Git connections", zh: "Git 连接", de: "Git-Verbindungen", fr: "Connexions Git" })}</h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-panel-muted">{pick({ tr: "GitHub ve GitLab hesaplarınızı bağlayın veya mevcut bağlantılarınızı yönetin. Yeni dağıtım oluşturmanız gerekmez.", en: "Connect your GitHub and GitLab accounts or manage existing connections without creating a deployment.", de: "Verbinden Sie Ihre GitHub- und GitLab-Konten oder verwalten Sie bestehende Verbindungen, ohne eine Bereitstellung zu erstellen.", fr: "Connectez vos comptes GitHub et GitLab ou gérez vos connexions existantes sans créer de déploiement.", zh: "连接 GitHub 和 GitLab 账户或管理现有连接，无需创建部署。" })}</p>
          <Link to="/clientarea/settings/git-connections" className="mt-4 inline-flex items-center gap-2 rounded-full border border-panel-border px-4 py-2 text-xs font-medium text-fg transition-colors hover:bg-panel-hover">
            {pick({ tr: "Git bağlantılarını yönet", en: "Manage Git connections", zh: "管理 Git 连接", de: "Git-Verbindungen verwalten", fr: "Gérer les connexions Git" })}
            <ArrowRight size={14} />
          </Link>
        </Card>
        {VEYRA_IN_PANEL && !internalMode && <VeyraTokensCard />}
        <MfaCard />
        <PasswordCard />
        <SessionsCard />
        {harman && <HarmanAppearanceCard />}
      </div>

      <details className="calm-section">
        <summary>{pick(COPY.advanced)}</summary>
      <div className={cols}>
        <AgentAccessCard />

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={17} className="text-accent" />
            <h2 className="text-sm font-semibold text-fg">
              {t("pa.security")}
            </h2>
          </div>
          <div className="mt-2 divide-y divide-panel-border">
            {/*
              Buradaki sahte "iki adımlı doğrulama" anahtarı kaldırıldı:
              gerçeği yandaki kartta ve iki tanesi yan yana durunca hangisinin
              işe yaradığı belirsizleşiyordu.
            */}
            <StatusLine status="active"
              label={t("pa.loginAlerts")}
              description={t("pa.loginAlertsDesc")}
            />
            <StatusLine status="choice"
              label={t("pa.keepSession")}
              description={t("pa.keepSessionDesc")}
            />
          </div>
        </Card>

        <Card data-tour="settings-notifications" className="p-5 sm:p-6">
          <div className="flex items-center gap-2.5"><Bell size={17} className="text-accent" /><h2 className="text-sm font-semibold text-fg">{t("pa.notifications")}</h2></div>
          <div className="mt-2 divide-y divide-panel-border">
            <AsyncSection state={profileState}>
              {(profile) => <BuildFailureToggle profile={profile} onChanged={profileState.setData} />}
            </AsyncSection>
            {!internalMode && <>
            <StatusLine status="planned"
              label={t("pa.autoRenew")}
              description={t("pa.autoRenewDesc")}
            />
            <StatusLine status="active"
              label={t("pa.invoiceReminders")}
              description={t("pa.invoiceRemindersDesc")}
            />
            </>}
            <StatusLine status="planned"
              label={t("pa.usageAlerts")}
              description={t("pa.usageAlertsDesc")}
            />
            <StatusLine status="planned"
              label={t("pa.marketingEmails")}
              description={t("pa.marketingEmailsDesc")}
            />
          </div>
        </Card>
      </div>
      </details>

      <details className="calm-section">
        <summary>{t("pa.legalDocs")}</summary>
        <p className="text-xs text-panel-muted">{t("pa.legalDocsDesc")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {LEGAL_DOCUMENTS.map((doc) => (
            <Link
              key={doc.slug}
              to={`/legal/${doc.slug}`}
              className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg-muted transition-colors hover:bg-panel-hover hover:text-fg"
            >
              {pick(doc.short)}
            </Link>
          ))}
        </div>
      </details>
    </div>
  );
}
