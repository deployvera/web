import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/profile";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { api, databaseReauthIntent, type ApiProfile, type UpdateProfileInput } from "../../api/client";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { DateText } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { Card, PageHeader, AsyncSection, RefreshButton } from "../ui";
import { currencyForCountry } from "../../data/plans";
import { returnToPath } from "../../auth/next-path";
import { purchaseProfileComplete } from "../order/purchase-profile";
import { LEGAL_DOCUMENTS } from "../../legal/documents";
import { DatabaseReauthDialog } from "../databases/database-reauth";
import { isValidTurkishNationalId } from "../../lib/turkish-national-id";
import { trackJourney } from "../../marketing/analytics";
import { internalMode } from "../../lib/internal-mode";

export function meta({ matches }: Route.MetaArgs) {
  return metaFor("profile", langFromMatches(matches));
}

const initialForm = (profile: ApiProfile): UpdateProfileInput => ({
  name: profile.name ?? "",
  surname: profile.surname ?? "",
  phone: profile.phone ?? "",
  address: profile.address ?? "",
  city: profile.city ?? "",
  country: profile.country ?? "",
  // Kayıtlı posta kodunu profil ekranında yeniden göstermeyiz; kullanıcı yalnızca
  // alanı doldurarak mevcut değeri değiştirebilir.
  zip: "",
  birthdate: profile.birthdate?.slice(0, 10) ?? "",
  gender: (["MALE", "FEMALE", "OTHER"].includes(profile.gender ?? "")
    ? profile.gender
    : "") as UpdateProfileInput["gender"],
  socialSecurityNumber: profile.social_security_number ?? "",
});

/** Currency the order page was opened with (`?currency=`); it decides which profile rule that page applies. */
const returnCurrency = (returnTo: string) => {
  const value = new URL(returnTo, "https://deployvera.com").searchParams.get("currency");
  return value === "TRY" || value === "USD" || value === "EUR" ? value : null;
};

function ProfileForm({ profile, onSaved }: { profile: ApiProfile; onSaved: (profile: ApiProfile) => void }) {
  const { t, pick } = usePreferences();
  const RequiredMark = () => <><span aria-hidden="true" className="ml-0.5 text-danger">*</span><span className="sr-only"> {pick({ tr: "zorunlu", en: "required", de: "erforderlich", fr: "obligatoire", zh: "必填" })}</span></>;
  const [form, setForm] = useState(() => initialForm(profile));
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const [changed, setChanged] = useState<Partial<UpdateProfileInput>>({});
  const [pendingSensitiveUpdate, setPendingSensitiveUpdate] = useState<Partial<UpdateProfileInput> | null>(null);
  const field = (name: keyof UpdateProfileInput) => ({
    value: form[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((current) => ({ ...current, [name]: event.target.value }));
      setChanged((current) => ({ ...current, [name]: event.target.value }));
      setSaved(false);
    },
  });

  const save = async (payload: Partial<UpdateProfileInput>, accountReauthToken?: string, rethrow = false) => {
    setBusy(true); setError(null); setSaved(false);
    trackJourney("profile", "attempted");
    try {
      const { user } = await api.updateProfile(payload, accountReauthToken);
      trackJourney("profile", "completed");
      onSaved(user); setChanged({}); setSaved(true);
    } catch (caught) { trackJourney("profile", "failed"); setError(apiMessage(caught)); if (rethrow) throw caught; }
    finally { setBusy(false); }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const phoneDigits = form.phone.replace(/\D/g, "");
    const turkey = currencyForCountry(form.country) === "TRY";
    const rawIdentity = form.socialSecurityNumber ?? "";
    const identity = turkey
      ? rawIdentity.replace(/\D/g, "")
      : rawIdentity.trim().replace(/[\s-]+/g, "");
    if (changed.phone && form.phone && (phoneDigits.length < 10 || phoneDigits.length > 15)) {
      setError({ key: "auth.phoneError" }); return;
    }
    if (rawIdentity && (turkey ? !isValidTurkishNationalId(identity) : !/^[a-z0-9]{4,30}$/i.test(identity))) {
      setError({ key: turkey ? "auth.nationalIdError" : "auth.identityDocumentError" }); return;
    }
    const payload = { ...changed };
    if (!changed.socialSecurityNumber || !rawIdentity) delete payload.socialSecurityNumber;
    if (!Object.keys(payload).length) {
      setSaved(true);
      onSaved(profile);
      return;
    }
    if (rawIdentity) {
      setPendingSensitiveUpdate(payload);
      return;
    }
    await save(payload);
  };

  // Yabancı (Türkiye dışı) siparişte yalnız ad, soyad, ülke zorunludur; diğerleri opsiyoneldir.
  const strictProfile = currencyForCountry(form.country) === "TRY";
  const inputClass = "mt-2 w-full rounded-xl border border-panel-border bg-panel-bg px-4 py-3 text-sm text-fg outline-none transition-colors focus:border-accent/70";
  return <>
    <form onSubmit={(event) => void submit(event)} className="mt-5 grid gap-4 sm:grid-cols-2">
    {!internalMode && <p className="sm:col-span-2 rounded-xl border border-accent/20 bg-accent/10 px-4 py-3 text-xs leading-relaxed text-panel-muted">{t("pa.encryptionNotice")}</p>}
    {!internalMode && <p className="sm:col-span-2 -mt-2 text-xs text-panel-muted"><span aria-hidden="true" className="text-danger">*</span> {pick({ tr: "Pilot veya hizmet başvurusu için zorunlu alan", en: "Required for a pilot or service application", de: "Für eine Pilot- oder Dienstleistungsanfrage erforderlich", fr: "Obligatoire pour une demande de pilote ou de service", zh: "试点或服务申请必填" })}</p>}
    <label className="text-xs font-medium text-panel-muted">{t("pa.firstName")}<RequiredMark /><input maxLength={100} {...field("name")} className={inputClass} /></label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.lastName")}<RequiredMark /><input maxLength={100} {...field("surname")} className={inputClass} /></label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.email")}<input value={profile.email} type="email" disabled className={`${inputClass} cursor-not-allowed opacity-60`} /><span className="mt-1 block text-[11px] text-fg-subtle">{t("pa.emailLocked")}</span></label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.phone")}{strictProfile && <RequiredMark />}<input type="tel" maxLength={30} placeholder={profile.has_phone ? t("pa.savedValueHidden") : ""} {...field("phone")} className={inputClass} /></label>
    {!internalMode && <>
    <label className="text-xs font-medium text-panel-muted sm:col-span-2">{t("pa.address")}{strictProfile && <RequiredMark />}<textarea rows={3} maxLength={500} placeholder={profile.has_address ? t("pa.savedValueHidden") : ""} {...field("address")} className={`${inputClass} resize-y`} /></label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.city")}{strictProfile && <RequiredMark />}<input maxLength={100} {...field("city")} className={inputClass} /></label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.country")}<RequiredMark /><input maxLength={100} {...field("country")} className={inputClass} /></label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.zip")}{strictProfile && <RequiredMark />}<input maxLength={20} autoComplete="postal-code" placeholder={profile.zip ? t("pa.savedValueHidden") : ""} {...field("zip")} className={inputClass} />{profile.zip && <span className="mt-1 block text-[11px] text-fg-subtle">{t("pa.savedValueHidden")}</span>}</label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.birthdate")}<input type="date" max={new Date().toISOString().slice(0, 10)} {...field("birthdate")} className={inputClass} />{profile.has_birthdate && <span className="mt-1 block text-[11px] text-fg-subtle">{t("pa.savedValueHidden")}</span>}</label>
    <label className="text-xs font-medium text-panel-muted">{t("pa.gender")}<select {...field("gender")} className={inputClass}><option value="">{profile.has_gender ? t("pa.savedValueHidden") : t("pa.genderNone")}</option><option value="MALE">{t("pa.genderMale")}</option><option value="FEMALE">{t("pa.genderFemale")}</option><option value="OTHER">{t("pa.genderOther")}</option></select></label>
    <label className="text-xs font-medium text-panel-muted">{t(currencyForCountry(form.country) === "TRY" ? "auth.nationalId" : "auth.identityDocument")} <span className="font-normal text-fg-subtle">({t("auth.optional")})</span><input inputMode={currencyForCountry(form.country) === "TRY" ? "numeric" : "text"} autoComplete="off" maxLength={30} placeholder={profile.has_identity_record ? pick({ tr: "Kayıtlı — değiştirmek için yenisini girin", en: "Saved — enter a new value to replace",
 de: "Gespeichert — geben Sie einen neuen zu ersetzenden Wert ein",
 fr: "Enregistrer — saisissez une nouvelle valeur à remplacer", zh: "已保存 — 输入新值以替换" }) : ""} {...field("socialSecurityNumber")} className={inputClass} /><span className="mt-1 block text-[11px] text-fg-subtle">{profile.has_identity_record ? pick({ tr: "Numara güvenlik nedeniyle gösterilmez.", en: "The number is hidden for security.",
 de: "Die Nummer ist für die Sicherheit versteckt.",
 fr: "Le numéro est caché pour la sécurité.", zh: "出于安全原因，该号码不会显示。" }) : t(currencyForCountry(form.country) === "TRY" ? "pa.nationalIdPurchaseHint" : "pa.identityDocumentHint")}</span></label></>}
    <div className="sm:col-span-2">{saved && <p className="mb-3 text-xs text-success">{t("pa.profileSaved")}</p>}{error && <p role="alert" className="mb-3 text-xs text-danger">{t(error.key, error.vars)}</p>}<button type="submit" disabled={busy} className="nv-btn nv-btn-primary disabled:opacity-50">{busy ? t("auth.pending") : t("pa.saveChanges")}</button></div>
    </form>
    {pendingSensitiveUpdate && (
      <DatabaseReauthDialog
        purpose="security"
        intent={databaseReauthIntent.profileIdentityUpdate()}
        onClose={() => setPendingSensitiveUpdate(null)}
        onAuthorized={async (token) => {
          await save(pendingSensitiveUpdate, token, true);
          setPendingSensitiveUpdate(null);
        }}
      />
    )}
  </>;
}

export default function Profile() {
  const { t, pick } = usePreferences();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // The order page sends a customer here when starting a trial needs more profile details; saving them
  // must take the customer back to where they were instead of leaving them on a saved form.
  const returnTo = returnToPath(searchParams);
  const state = useApi(() => api.me().then((result) => result.user), []);
  const onSaved = (user: ApiProfile) => {
    state.setData(user);
    if (returnTo && purchaseProfileComplete(user, returnCurrency(returnTo) ?? currencyForCountry(user.country))) navigate(returnTo);
  };
  return (
    <div className="space-y-8">
      <PageHeader
        title={t("pa.profileTitle")}
        description={t("pa.profileLead")}
        action={<RefreshButton onRefresh={state.reload} lastLoadedAt={state.lastLoadedAt} />}
      />

      {returnTo && !internalMode && (
        <Card data-testid="profile-return-notice" className="border-accent/30 bg-accent/10 p-5 sm:p-6">
          <p className="text-sm font-semibold text-fg">{pick({ tr: "Siparişten önce son bir adım", en: "One last step before your order", de: "Ein letzter Schritt vor Ihrer Bestellung", fr: "Une dernière étape avant votre commande", zh: "下单前的最后一步" })}</p>
          <p className="mt-2 text-xs leading-relaxed text-panel-muted">{pick({ tr: "Faturanın doğru kesilmesi için * ile işaretli alanları doldurun. Kaydettiğinizde kaldığınız yere döneceksiniz.", en: "Fill in the fields marked * so we can invoice you correctly. When you save, you go straight back to where you were.", de: "Füllen Sie die mit * markierten Felder aus, damit wir korrekt abrechnen können. Nach dem Speichern geht es direkt dorthin zurück, wo Sie waren.", fr: "Remplissez les champs marqués * pour que nous puissions facturer correctement. Après l’enregistrement, vous revenez directement là où vous étiez.", zh: "请填写标有 * 的字段，以便我们正确开具发票。保存后将直接返回您刚才所在的页面。" })}</p>
        </Card>
      )}

      {!internalMode && <details data-tour="profile-privacy" className="calm-section">
        <summary>{t("pa.profilePrivacyTitle")}</summary>
        <p className="mt-2 text-xs leading-relaxed text-panel-muted">{t("pa.profilePrivacyDesc")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/legal/kvkk-notice" className="nv-btn nv-btn-ghost panel-btn-sm">
            {t("pa.reviewKvkkConsent")}
          </Link>
          <Link to="/legal/privacy-policy" className="rounded-full border border-panel-border px-4 py-2 text-xs text-fg transition-colors hover:bg-panel-hover">
            {t("pa.reviewPrivacyPolicy")}
          </Link>
        </div>
      </details>}

      <AsyncSection state={state}>
        {(profile) => (
          <div data-tour="profile-details" className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,280px)]">
            <Card className="p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-fg">{t("pa.accountInfo")}</h2>
              <ProfileForm key={profile.id} profile={profile} onSaved={onSaved} />
            </Card>
            <Card className="h-fit p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-fg">{t("pa.accountSummary")}</h2>
              <dl className="mt-4 space-y-3.5 text-sm">
                <div><dt className="text-xs text-panel-muted">{t("pa.customerId")}</dt><dd className="mt-0.5 font-mono text-fg">DV-{profile.id.slice(0, 8).toUpperCase()}</dd></div>
                <div><dt className="text-xs text-panel-muted">{t("pa.username")}</dt><dd className="mt-0.5 text-fg">{profile.email.split("@")[0]}</dd></div>
                <div><dt className="text-xs text-panel-muted">{t("pa.memberSince")}</dt><dd className="mt-0.5 text-fg"><DateText value={profile.created_at ?? ""} /></dd></div>
              </dl>
            </Card>
          </div>
        )}
      </AsyncSection>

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
