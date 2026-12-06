/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Nyumi API (the client appends /graphql). */
  readonly VITE_API_URL?: string;
  /** "1" in the public demo: shows the demo account on the sign-in screen. */
  readonly VITE_DEMO?: string;
  readonly VITE_DEMO_EMAIL?: string;
  readonly VITE_DEMO_PASSWORD?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
