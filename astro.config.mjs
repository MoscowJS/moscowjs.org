import react from '@astrojs/react'
import { defineConfig } from 'astro/config'

const directusUrl = process.env.DIRECTUS_URL

export default defineConfig({
  site: process.env.SITE_URL || 'https://moscowjs.org',
  srcDir: './src-astro',
  publicDir: './astro-public',
  outDir: './dist',
  // astro:assets optimizes remote images only from these domains.
  image: { domains: directusUrl ? [new URL(directusUrl).hostname] : [] },
  integrations: [react()],
  vite: {
    define: {
      // The browser has no process.env. Set the value at build time, as Gatsby does.
      'process.env.GATSBY_BFF_API_URL': JSON.stringify(
        process.env.GATSBY_BFF_API_URL
      ),
    },
  },
})
