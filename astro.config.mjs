import { defineConfig } from 'astro/config'
import react from '@astrojs/react'

export default defineConfig({
  site: process.env.SITE_URL || 'https://moscowjs.org/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [react()],
  vite: {
    ssr: {
      noExternal: [
        'styled-components',
        '@emotion/stylis',
        /^reakit/,
        /^date-fns/,
      ],
    },
  },
})
