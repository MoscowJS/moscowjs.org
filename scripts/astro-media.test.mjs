import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { build } from 'astro'
import sharp from 'sharp'

const repo = fileURLToPath(new URL('..', import.meta.url))

test('media components make local WebP files from Directus images', async t => {
  const image = await sharp({
    create: { width: 400, height: 300, channels: 3, background: 'red' },
  })
    .png()
    .toBuffer()

  const server = http.createServer((req, res) => {
    const [, type, id] = new URL(req.url, 'http://mock').pathname.split('/')
    if (type === 'assets') {
      res.writeHead(200, { 'Content-Type': 'image/png' })
      res.end(image)
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ data: { id } }))
    }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const directusUrl = `http://127.0.0.1:${server.address().port}`
  process.env.DIRECTUS_URL = directusUrl
  process.env.DIRECTUS_TOKEN = 'token'

  fs.mkdirSync(path.join(repo, '.cache'), { recursive: true })
  const root = fs.mkdtempSync(path.join(repo, '.cache', 'astro-media-'))
  t.after(() => {
    server.close()
    fs.rmSync(root, { recursive: true })
  })
  fs.mkdirSync(path.join(root, 'src/pages'), { recursive: true })
  fs.writeFileSync(
    path.join(root, 'src/pages/index.astro'),
    `---
import EventLogo from '../../../../src-astro/components/media/EventLogo.astro'
import Hero from '../../../../src-astro/components/media/Hero.astro'
import Portrait from '../../../../src-astro/components/media/Portrait.astro'
---
<Hero>Hero content</Hero>
<Portrait photo={{ id: 'p', url: '${directusUrl}/assets/p' }} alt="With photo" />
<Portrait photo={null} alt="Without photo" />
<EventLogo title="MoscowJS 73" />`
  )

  const outDir = path.join(root, 'dist')
  await build({
    root: repo,
    srcDir: path.join(root, 'src'),
    outDir,
    cacheDir: path.join(root, 'cache'),
    logLevel: 'error',
  })

  const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')
  assert.ok(!html.includes(directusUrl))
  assert.match(html, /Hero content/)
  assert.match(html, /alt="With photo"/)
  assert.match(
    html,
    /class="portrait-fallback"[^>]*aria-hidden="true"[^>]*>\s*<svg[^>]*aria-hidden="true"[^>]*focusable="false"/
  )
  assert.match(
    html,
    /class="event-logo-background"[^>]*aria-hidden="true"[^>]*>[\s\S]*?>\s*73\s*<\/span>/
  )

  const heroImgMatch = html.match(/<img\b[^>]*class="hero-img"[^>]*>/)
  assert.ok(heroImgMatch, 'Expected built HTML to include hero-img element')
  const heroImg = heroImgMatch[0]
  assert.match(heroImg, /\bsizes="100vw"/)
  assert.match(heroImg, /\bfetchpriority="high"/)

  const srcsetMatch = heroImg.match(/\bsrcset="([^"]+)"/)
  assert.ok(srcsetMatch, 'Expected hero-img to include srcset attribute')
  const srcsetEntries = srcsetMatch[1].split(',').map(entry => {
    const [src, descriptor] = entry.trim().split(/\s+/)
    return { src, descriptor }
  })
  assert.deepEqual(
    srcsetEntries.map(({ descriptor }) => descriptor),
    ['640w', '1024w', '1536w', '2560w']
  )
  for (const { src } of srcsetEntries) {
    assert.match(src, /^\/_astro\/[^"]+\.webp$/)
    assert.ok(
      fs.existsSync(path.join(outDir, src)),
      `Expected hero srcset asset to exist in outDir: ${src}`
    )
  }

  const sizes = await Promise.all(
    [...html.matchAll(/src="(\/_astro\/[^"]+\.webp)"/g)].map(
      async ([, src]) => {
        const { width, height } = await sharp(path.join(outDir, src)).metadata()
        return `${width}x${height}`
      }
    )
  )
  assert.equal(sizes.length, 2)
  assert.equal(sizes[1], '150x150')
})
