import { useState } from "react";
import type { Route } from "./+types/profile";
import { langFromMatches, metaFor } from "../../i18n/meta";
import { apiMessage, type ApiMessage } from "../../api/errors";
import { useApi } from "../../api/use-api";
import { DateText } from "../../components/datetime";
import { usePreferences } from "../../i18n/context";
import { Card, PageHeader, AsyncSection, RefreshButton } from "../ui";
import { currencyForCountry } from "../../data/plans";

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
  birthdate: profile.birthdate?.slice(0, 10) ?? "",
  gender: (["MALE", "FEMALE", "OTHER"].includes(profile.gender ?? "")
    ? profile.gender
    : "") as UpdateProfileInput["gender"],
  socialSecurityNumber: profile.social_security_number ?? "",
});

function ProfileForm({ profile, onSaved }: { profile: ApiProfile; onSaved: (profile: ApiProfile) => void }) {
  const [form, setForm] = useState(() => initialForm(profile));
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<ApiMessage | null>(null);
  const field = (name: keyof UpdateProfileInput) => ({
    value: form[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((current) => ({ ...current, [name]: event.target.value }));
      setSaved(false);
    },
  });

    setBusy(true); setError(null); setSaved(false);
    try {
    finally { setBusy(false); }
  };

    <label className="text-xs font-medium text-panel-muted">{t("pa.email")}<input value={profile.email} type="email" disabled className={`${inputClass} cursor-not-allowed opacity-60`} /><span className="mt-1 block text-[11px] text-fg-subtle">{t("pa.emailLocked")}</span></label>
}

export default function Profile() {
  const state = useApi(() => api.me().then((result) => result.user), []);
}
