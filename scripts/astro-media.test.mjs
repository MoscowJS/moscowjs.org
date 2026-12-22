import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { describe, it } from 'node:test'
import { promisify } from 'node:util'
import sharp from 'sharp'

const execFileAsync = promisify(execFile)

const REPO_ROOT = path.resolve(import.meta.dirname, '..')
const HERO_ID = '76bc020e-4b39-45d5-8eb6-b6f72066dff9'
const LOGO_ID = 'ba4413cc-8879-4786-b325-dc6ceca4ae41'
const SPEAKER_ID = 'speaker-portrait-001'
const SECRET_TOKEN = 'test-secret-directus-token-98765'

async function createSampleImage(width, height, color, format = 'png') {
  const img = sharp({
    create: {
      width,
      height,
      channels: 4,
      background: color,
    },
  })
  return format === 'jpeg' ? img.jpeg().toBuffer() : img.png().toBuffer()
}

function collectFiles(dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath))
    } else {
      files.push(fullPath)
    }
  }
  return files
}

describe('Astro media build-time optimization with authenticated Directus', () => {
  it('optimizes hero, header logo, and portrait to local WebP with CSS grayscale, UserX fallback, and zero token leakage', async () => {
    const [heroBuf, logoBuf, portraitBuf] = await Promise.all([
      createSampleImage(2800, 1200, { r: 220, g: 50, b: 47, alpha: 1 }, 'jpeg'),
      createSampleImage(240, 240, { r: 247, g: 223, b: 31, alpha: 1 }, 'png'),
      createSampleImage(400, 300, { r: 38, g: 139, b: 210, alpha: 1 }, 'png'),
    ])

    const assets = new Map([
      [HERO_ID, { data: heroBuf, contentType: 'image/jpeg' }],
      [LOGO_ID, { data: logoBuf, contentType: 'image/png' }],
      [SPEAKER_ID, { data: portraitBuf, contentType: 'image/png' }],
    ])

    const assetRequests = new Map()
    let unauthorizedAttempts = 0

    const server = http.createServer((req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1')
      if (!url.pathname.startsWith('/assets/')) {
        res.writeHead(404)
        res.end('Not Found')
        return
      }

      if (req.headers.authorization !== `Bearer ${SECRET_TOKEN}`) {
        unauthorizedAttempts++
        res.writeHead(401)
        res.end('Unauthorized')
        return
      }

      const id = decodeURIComponent(url.pathname.slice('/assets/'.length))
      const asset = assets.get(id)
      if (!asset) {
        res.writeHead(404)
        res.end('Asset Not Found')
        return
      }

      assetRequests.set(id, (assetRequests.get(id) || 0) + 1)
      res.writeHead(200, { 'Content-Type': asset.contentType })
      res.end(asset.data)
    })

    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    const { port } = server.address()
    const directusUrl = `http://127.0.0.1:${port}`

    const cacheParent = path.join(REPO_ROOT, '.cache')
    fs.mkdirSync(cacheParent, { recursive: true })
    const tempDir = fs.mkdtempSync(path.join(cacheParent, 'astro-media-test-'))
    const srcDir = path.join(tempDir, 'src')
    const pagesDir = path.join(srcDir, 'pages')
    const outDir = path.join(tempDir, 'dist')
    const cacheDir = path.join(tempDir, 'cache')
    fs.mkdirSync(pagesDir, { recursive: true })

    const integrationPath = path
      .join(REPO_ROOT, 'scripts', 'directus-assets-integration.mjs')
      .replace(/\\/g, '/')
    const mediaComponentsDir = path
      .join(REPO_ROOT, 'src-astro', 'components', 'media')
      .replace(/\\/g, '/')

    const configPath = path.join(tempDir, 'astro.config.mjs')
    fs.writeFileSync(
      configPath,
      `import { defineConfig } from 'astro/config'
import {
  directusAssetsIntegration,
  resolveDirectusRemotePatterns,
} from '${integrationPath}'

export default defineConfig({
  site: 'https://moscowjs.org',
  srcDir: '${srcDir.replace(/\\/g, '/')}',
  outDir: '${outDir.replace(/\\/g, '/')}',
  cacheDir: '${path.join(tempDir, 'astro-cache').replace(/\\/g, '/')}',
  image: {
    remotePatterns: resolveDirectusRemotePatterns(process.env.DIRECTUS_URL),
  },
  integrations: [
    directusAssetsIntegration({
      cacheDir: '${cacheDir.replace(/\\/g, '/')}',
    }),
  ],
})
`
    )

    fs.writeFileSync(
      path.join(pagesDir, 'index.astro'),
      `---
import Hero from '${mediaComponentsDir}/Hero.astro'
import HeaderLogo from '${mediaComponentsDir}/HeaderLogo.astro'
import Portrait from '${mediaComponentsDir}/Portrait.astro'
import EventLogo from '${mediaComponentsDir}/EventLogo.astro'

const speakerWithPhoto = {
  id: '${SPEAKER_ID}',
  url: '${directusUrl}/assets/${SPEAKER_ID}',
}
---
<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <title>Astro Media Verification</title>
  </head>
  <body>
    <Hero height="800px">
      <HeaderLogo isHome={true} asset={{ id: '${LOGO_ID}', width: 240, height: 240 }} />
      <p>MoscowJS Hero Content</p>
    </Hero>
    <main>
      <div class="portrait-box" style="width: 120px;">
        <Portrait photo={speakerWithPhoto} alt="Ada Lovelace" />
      </div>
      <div class="portrait-box" style="width: 300px;">
        <Portrait photo={null} alt="Anonymous Speaker" />
      </div>
      <EventLogo size="s" title="MoscowJS 73" />
      <EventLogo size="xs" title="MoscowJS" />
    </main>
  </body>
</html>
`
    )

    try {
      await execFileAsync(
        process.execPath,
        [
          path.join(REPO_ROOT, 'node_modules', 'astro', 'astro.js'),
          'build',
          '--config',
          path.relative(REPO_ROOT, configPath),
        ],
        {
          cwd: REPO_ROOT,
          env: {
            ...process.env,
            DIRECTUS_URL: directusUrl,
            DIRECTUS_TOKEN: SECRET_TOKEN,
          },
        }
      )

      // Shut down Directus immediately after build to confirm full static independence
      await new Promise(resolve => server.close(resolve))

      assert.equal(unauthorizedAttempts, 0)
      assert.equal(assetRequests.get(HERO_ID), 1)
      assert.equal(assetRequests.get(LOGO_ID), 1)
      assert.equal(assetRequests.get(SPEAKER_ID), 1)

      const htmlPath = path.join(outDir, 'index.html')
      const html = fs.readFileSync(htmlPath, 'utf8')

      // Check zero token leakage and zero runtime Directus image URLs across all output files
      const allOutputFiles = collectFiles(outDir)
      for (const file of allOutputFiles) {
        if (
          file.endsWith('.html') ||
          file.endsWith('.css') ||
          file.endsWith('.js')
        ) {
          const text = fs.readFileSync(file, 'utf8')
          assert.equal(
            text.includes(SECRET_TOKEN),
            false,
            `DIRECTUS_TOKEN leaked into ${file}`
          )
          assert.equal(
            text.includes(directusUrl),
            false,
            `Runtime Directus URL leaked into ${file}`
          )
        }
      }

      // Verify local WebP images emitted in _astro/
      const webpFiles = allOutputFiles.filter(f => f.endsWith('.webp'))
      assert.equal(
        webpFiles.length,
        3,
        `Expected 3 WebP assets (hero, logo, portrait), found ${webpFiles.length}`
      )

      const dimensions = await Promise.all(
        webpFiles.map(async f => {
          const meta = await sharp(f).metadata()
          return {
            file: path.basename(f),
            format: meta.format,
            width: meta.width,
            height: meta.height,
          }
        })
      )

      assert.ok(
        dimensions.some(
          d => d.format === 'webp' && d.width === 2560 && d.height === 800
        ),
        `Expected 2560x800 WebP hero, got ${JSON.stringify(dimensions)}`
      )
      assert.ok(
        dimensions.some(
          d => d.format === 'webp' && d.width === 120 && d.height === 120
        ),
        `Expected 120x120 WebP header logo, got ${JSON.stringify(dimensions)}`
      )
      assert.ok(
        dimensions.some(
          d => d.format === 'webp' && d.width === 150 && d.height === 150
        ),
        `Expected 150x150 WebP portrait, got ${JSON.stringify(dimensions)}`
      )

      // Verify HTML attributes, CSS grayscale, backdrop filter, and UserX fallback
      assert.match(html, /width="2560"/)
      assert.match(html, /height="800"/)
      assert.match(html, /width="150"/)
      assert.match(html, /height="150"/)
      assert.match(html, /data-fallback="user-x"/)
      assert.match(html, /background-image:\s*url\(\/_astro\/[^)]+\.webp\)/)

      const allCss = allOutputFiles
        .filter(f => f.endsWith('.css') || f.endsWith('.html'))
        .map(f => fs.readFileSync(f, 'utf8'))
        .join('\n')
      assert.match(allCss, /grayscale\(100%\)/)
      assert.match(allCss, /blur\(4px\)\s*brightness\(0?\.3\)/)
    } finally {
      if (server.listening) {
        await new Promise(resolve => server.close(resolve))
      }
      fs.rmSync(tempDir, { recursive: true, force: true })
    }
  })
})
