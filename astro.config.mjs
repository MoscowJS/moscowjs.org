import { defineConfig } from 'astro/config'

import {
  directusAssetsIntegration,
  resolveDirectusRemotePatterns,
} from './scripts/directus-assets-integration.mjs'

export default defineConfig({
  site: process.env.SITE_URL || 'https://moscowjs.org',
  srcDir: './src-astro',
  publicDir: './astro-public',
  outDir: './dist',
  image: {
    remotePatterns: resolveDirectusRemotePatterns(process.env.DIRECTUS_URL),
  },
  integrations: [directusAssetsIntegration()],
})
