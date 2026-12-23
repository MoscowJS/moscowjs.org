import react from '@astrojs/react'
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
  integrations: [react(), directusAssetsIntegration()],
  vite: {
    define: {
      // The browser has no process.env. Set the value at build time, as Gatsby does.
      'process.env.GATSBY_BFF_API_URL': JSON.stringify(
        process.env.GATSBY_BFF_API_URL
      ),
    },
  },
})
