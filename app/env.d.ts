/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Hosting API kök adresi, ör. http://localhost:8000/api */
  readonly VITE_API_URL?: string;
  /** Loaded only after explicit analytics/advertising consent. */
  readonly VITE_GA4_MEASUREMENT_ID?: string;
  readonly VITE_GOOGLE_ADS_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
