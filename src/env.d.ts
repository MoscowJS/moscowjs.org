/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL: string
  readonly PUBLIC_BFF_API_URL: string
  readonly DIRECTUS_URL?: string
  readonly DIRECTUS_TOKEN?: string
  readonly CFP_FORM_TYPE?: string
  readonly QNA_SESSION_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
