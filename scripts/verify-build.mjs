import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

function collectHtmlFiles(rootDir, currentDir = rootDir) {
  if (!fs.existsSync(currentDir)) {
    return []
  }

  const results = []
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const fullPath = path.join(currentDir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(rootDir, fullPath))
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(path.relative(rootDir, fullPath))
    }
  }
  return results
}

export function verifyBuild({
  outDir = 'build-combined',
  astroDir = 'dist',
  expectedCname = 'moscowjs.org',
  expectedRoutes = ['index.html'],
} = {}) {
  const resolvedOutDir = path.resolve(outDir)
  const resolvedAstroDir = astroDir ? path.resolve(astroDir) : null

  if (!fs.existsSync(resolvedOutDir)) {
    throw new Error(
      `Build output directory not found: ${resolvedOutDir}. Run "npm run build:combined" first.`
    )
  }

  const cnamePath = path.join(resolvedOutDir, 'CNAME')
  if (!fs.existsSync(cnamePath)) {
    throw new Error(`Missing CNAME file in build output: ${cnamePath}`)
  }

  const cnameContent = fs.readFileSync(cnamePath, 'utf8').trim()
  if (cnameContent !== expectedCname) {
    throw new Error(
      `Invalid CNAME content in ${cnamePath}: expected "${expectedCname}", got "${cnameContent}"`
    )
  }

  for (const routeFile of expectedRoutes) {
    const routePath = path.join(resolvedOutDir, routeFile)
    if (!fs.existsSync(routePath)) {
      throw new Error(
        `Missing expected route file in build output: ${routePath}`
      )
    }
  }

  const verifiedAstroRoutes = []
  if (resolvedAstroDir && fs.existsSync(resolvedAstroDir)) {
    for (const relPath of collectHtmlFiles(resolvedAstroDir)) {
      const astroFile = path.join(resolvedAstroDir, relPath)
      const combinedFile = path.join(resolvedOutDir, relPath)
      if (!fs.existsSync(combinedFile)) {
        throw new Error(
          `Astro route file "${relPath}" missing from combined output: ${combinedFile}`
        )
      }
      const astroContent = fs.readFileSync(astroFile, 'utf8')
      const combinedContent = fs.readFileSync(combinedFile, 'utf8')
      if (astroContent !== combinedContent) {
        throw new Error(
          `Combined route file "${relPath}" does not match Astro output`
        )
      }
      verifiedAstroRoutes.push(relPath)
    }
  }

  return {
    outDir: resolvedOutDir,
    cname: cnameContent,
    expectedRoutes,
    verifiedAstroRoutes,
  }
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href

if (isMain) {
  const outDir =
    process.argv[2] || process.env.BUILD_OUTPUT_DIR || 'build-combined'
  try {
    const result = verifyBuild({ outDir })
    console.log(
      `Build verification passed for ${result.outDir} (CNAME=${
        result.cname
      }, routes=${result.expectedRoutes.join(', ')}, astroOverrides=${
        result.verifiedAstroRoutes.length
      })`
    )
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  }
}
