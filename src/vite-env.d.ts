/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the nyumi-api server (the client appends /graphql). */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
