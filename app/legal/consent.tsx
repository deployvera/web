import { LEGAL_POLICY_TITLES, LEGAL_POLICY_VERSION } from "./policy-manifest";
import { usePreferences } from "../i18n/context";
export type LegalAcceptanceInput = {
  version: string;
  accepted: boolean;
  privacyAcknowledged?: boolean;
};
export const legalAcceptance = (
  accepted: boolean,
  privacyAcknowledged?: boolean,
): LegalAcceptanceInput => ({
  version: LEGAL_POLICY_VERSION,
  accepted,
  ...(privacyAcknowledged === undefined ? {} : { privacyAcknowledged }),
});
const copy = {
  tr: {
    accept: "Okudum ve kabul ediyorum:",
    read: "Okuduğumu onaylıyorum:",
    and: " ve ",
  },
  en: {
    accept: "I have read and accept:",
    read: "I acknowledge that I have read:",
    and: " and ",
  },
  de: {
    accept: "Ich habe gelesen und akzeptiere:",
    read: "Ich bestätige, gelesen zu haben:",
    and: " und ",
  },
  fr: {
    accept: "J’ai lu et j’accepte :",
    read: "Je confirme avoir lu :",
    and: " et ",
  },
  zh: { accept: "我已阅读并接受：", read: "我确认已阅读：", and: "及" },
};
export default function LegalConsent({
  context,
  accepted,
  onAcceptedChange,
  privacyAcknowledged = false,
  onPrivacyChange,
}: {
  context: "REGISTER" | "SERVICE_FREE" | "SERVICE_PAID";
  accepted: boolean;
  onAcceptedChange: (value: boolean) => void;
  privacyAcknowledged?: boolean;
  onPrivacyChange?: (value: boolean) => void;
}) {
  const { lang, pick } = usePreferences();
  const c = copy[lang];
  const slugs =
    context === "REGISTER"
      ? ["terms-of-service"]
      : context === "SERVICE_FREE"
        ? ["terms-of-service", "acceptable-use"]
        : [
            "terms-of-service",
            "acceptable-use",
            "distance-sales-agreement",
            "pre-information-form",
          ];
  const links = (ids: string[]) =>
    ids.map((slug, i) => (
      <span key={slug}>
        {i > 0 ? (i === ids.length - 1 ? c.and : ", ") : ""}
        <a
          href={"/legal/" + slug}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-2"
        >
          {pick(LEGAL_POLICY_TITLES[slug as keyof typeof LEGAL_POLICY_TITLES])}
        </a>
      </span>
    ));
  return (
    <fieldset className="space-y-3 text-xs leading-relaxed text-fg-muted">
      <label className="flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          name="acceptedTerms"
          checked={accepted}
          onChange={(e) => onAcceptedChange(e.target.checked)}
          aria-required="true"
          className="mt-1 h-4 w-4 shrink-0 accent-brand"
        />
        <span>
          {c.accept} {links(slugs)}
        </span>
      </label>
      {context === "REGISTER" && (
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            name="privacyAcknowledged"
            checked={privacyAcknowledged}
            onChange={(e) => onPrivacyChange?.(e.target.checked)}
            aria-required="true"
            className="mt-1 h-4 w-4 shrink-0 accent-brand"
          />
          <span>
            {c.read} {links(["privacy-policy", "kvkk-notice"])}
          </span>
        </label>
      )}
    </fieldset>
  );
}
