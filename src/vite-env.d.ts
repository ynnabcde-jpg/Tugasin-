/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_AI_PROXY_URL?: string;
  readonly VITE_ENABLE_CLOUD_SYNC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
