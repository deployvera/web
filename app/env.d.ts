/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Hosting API kök adresi, ör. http://localhost:8000/api */
  readonly VITE_API_URL?: string;
  /** Cloudflare Turnstile site key (public). Unset = no captcha widget, no token sent. */
  readonly VITE_TURNSTILE_SITE_KEY?: string;
  /** GlitchTip DSN (public ingest key). Unset = built-in production DSN; empty string = error tracking off. */
  readonly VITE_GLITCHTIP_DSN?: string;
  /** Loaded only after explicit analytics/advertising consent. */
  readonly VITE_GA4_MEASUREMENT_ID?: string;
  readonly VITE_GOOGLE_ADS_ID?: string;
  /** Card checkout is hidden unless the approved provider is explicitly enabled. */
  readonly VITE_CARD_PAYMENTS_ENABLED?: string;
  /** "true" iken onaylı ziyaretçilerde davranış ölçümü açılır (politika onayından sonra). */
  readonly VITE_VISITOR_BEHAVIOR_ENABLED?: string;
  readonly VITE_BANK_NAME?: string;
  readonly VITE_BANK_ACCOUNT_HOLDER?: string;
  readonly VITE_BANK_IBAN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
