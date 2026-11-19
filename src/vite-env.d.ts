/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PRINTIFY_AFFILIATE_URL?: string;
  readonly VITE_HOSTINGER_REFERRAL_URL?: string;
  readonly VITE_GA4_MEASUREMENT_ID?: string;
  readonly VITE_PINTEREST_TAG_ID?: string;
  readonly VITE_GOOGLE_SEARCH_CONSOLE_CODE?: string;
  readonly [key: string]: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
