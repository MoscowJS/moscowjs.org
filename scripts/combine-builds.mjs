import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export function combineBuilds({
  gatsbyDir = 'public',
  astroDir = 'dist',
  staticDir = 'astro-public',
  outDir = 'build-combined',
} = {}) {
  const resolvedGatsbyDir = path.resolve(gatsbyDir)
  const resolvedAstroDir = path.resolve(astroDir)
  const resolvedStaticDir = path.resolve(staticDir)
  const resolvedOutDir = path.resolve(outDir)
  const cnameSource = path.join(resolvedStaticDir, 'CNAME')

  if (!fs.existsSync(resolvedGatsbyDir)) {
    throw new Error(
      `Gatsby build output directory not found: ${resolvedGatsbyDir}. Run "npm run build" first.`
    )
  }

  if (!fs.existsSync(resolvedAstroDir)) {
    throw new Error(
      `Astro build output directory not found: ${resolvedAstroDir}. Run "npm run astro:build" first.`
    )
  }

  if (!fs.existsSync(cnameSource)) {
    throw new Error(`Static CNAME file not found: ${cnameSource}`)
  }

  fs.rmSync(resolvedOutDir, { recursive: true, force: true })
  fs.mkdirSync(resolvedOutDir, { recursive: true })

  // 1. Copy unmigrated Gatsby output first as the base layer
  fs.cpSync(resolvedGatsbyDir, resolvedOutDir, { recursive: true, force: true })

  // 2. Overlay Astro output on top so migrated routes deterministically override Gatsby routes
  //    without deleting unmigrated Gatsby pages or assets
  fs.cpSync(resolvedAstroDir, resolvedOutDir, { recursive: true, force: true })

  // 3. Always copy the tracked static CNAME file into the final output root
  fs.copyFileSync(cnameSource, path.join(resolvedOutDir, 'CNAME'))

  return resolvedOutDir
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href

if (isMain) {
  const outDir = combineBuilds()
  console.log(`Combined Gatsby and Astro builds into ${outDir}`)
}
