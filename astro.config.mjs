import { defineConfig } from 'astro/config'

export default defineConfig({
  site: process.env.SITE_URL || 'https://moscowjs.org',
  srcDir: './src-astro',
  publicDir: './astro-public',
  outDir: './dist',
})
