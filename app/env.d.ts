/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Hosting API kök adresi, ör. http://localhost:8000/api */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
