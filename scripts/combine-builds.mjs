// Usage: node scripts/combine-builds.mjs <gatsbyDir> <astroDir> <outDir>
import fs from 'node:fs'
import path from 'node:path'

const [gatsbyDir, astroDir, outDir] = process.argv.slice(2)

fs.rmSync(outDir, { recursive: true, force: true })
fs.cpSync(gatsbyDir, outDir, { recursive: true })
fs.cpSync(astroDir, outDir, { recursive: true })

// Without page-data, a Gatsby <Link> does a full page load and opens the Astro page.
// With page-data, it renders the old Gatsby page.
for (const file of fs.readdirSync(astroDir, { recursive: true })) {
  if (!file.endsWith('.html')) continue
  const route = file.replace(/(^|\/)index\.html$/, '') || 'index'
  fs.rmSync(path.join(outDir, 'page-data', route, 'page-data.json'), {
    force: true,
  })
}

// GitHub Pages drops the custom domain when CNAME is missing.
fs.accessSync(path.join(outDir, 'CNAME'))
