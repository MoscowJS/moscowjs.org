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

  const requestedAssets = []
  const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, 'http://mock')
    const [, type, id] = parsedUrl.pathname.split('/')
    if (type === 'assets') {
      requestedAssets.push(`${parsedUrl.pathname}${parsedUrl.search}`)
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
<Portrait
  photo={{ id: 'p-eager', url: '${directusUrl}/assets/p-eager' }}
  alt="Eager portrait"
  size={300}
  widths={[300, 600]}
  sizes="(max-width: 300px) 100vw, 300px"
  loading="eager"
  fetchpriority="high"
/>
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
  assert.ok(
    requestedAssets.includes('/assets/p?key=portrait'),
    `Expected default Portrait to request ?key=portrait, got: ${requestedAssets.join(', ')}`
  )
  assert.ok(
    requestedAssets.includes('/assets/p-eager?key=portrait'),
    `Expected eager Portrait to request ?key=portrait, got: ${requestedAssets.join(', ')}`
  )
  assert.ok(
    !requestedAssets.includes('/assets/p') &&
      !requestedAssets.includes('/assets/p-eager'),
    `Expected Portraits not to fetch raw asset URLs, got: ${requestedAssets.join(', ')}`
  )
  const nonPortraitRequests = requestedAssets.filter(
    url => !url.startsWith('/assets/p?') && !url.startsWith('/assets/p-eager?')
  )
  assert.ok(
    nonPortraitRequests.length > 0 &&
      nonPortraitRequests.every(url => !url.includes('key=portrait')),
    `Expected non-portrait assets not to use portrait preset, got: ${nonPortraitRequests.join(', ')}`
  )
  assert.match(html, /Hero content/)
  assert.match(html, /alt="With photo"/)
  assert.match(html, /alt="Eager portrait"/)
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

  const defaultPortraitMatch = html.match(/<img\b[^>]*alt="With photo"[^>]*>/)
  assert.ok(
    defaultPortraitMatch,
    'Expected built HTML to include default Portrait element'
  )
  const defaultPortrait = defaultPortraitMatch[0]
  assert.match(defaultPortrait, /\bloading="lazy"/)
  assert.doesNotMatch(defaultPortrait, /\bfetchpriority=/)
  assert.doesNotMatch(defaultPortrait, /\bsizes=/)
  assert.doesNotMatch(defaultPortrait, /\bsrcset=/)

  const eagerPortraitMatch = html.match(/<img\b[^>]*alt="Eager portrait"[^>]*>/)
  assert.ok(
    eagerPortraitMatch,
    'Expected built HTML to include eager Portrait element'
  )
  const eagerPortrait = eagerPortraitMatch[0]
  assert.match(eagerPortrait, /\bloading="eager"/)
  assert.match(eagerPortrait, /\bfetchpriority="high"/)
  assert.match(eagerPortrait, /\bsizes="\(max-width: 300px\) 100vw, 300px"/)

  const portraitSrcsetMatch = eagerPortrait.match(/\bsrcset="([^"]+)"/)
  assert.ok(
    portraitSrcsetMatch,
    'Expected eager Portrait to include srcset attribute'
  )
  const portraitSrcsetEntries = portraitSrcsetMatch[1].split(',').map(entry => {
    const [src, descriptor] = entry.trim().split(/\s+/)
    return { src, descriptor }
  })
  assert.deepEqual(
    portraitSrcsetEntries.map(({ descriptor }) => descriptor),
    ['300w', '600w']
  )
  const portraitSrcsetDimensions = await Promise.all(
    portraitSrcsetEntries.map(async ({ src }) => {
      assert.match(src, /^\/_astro\/[^"]+\.webp$/)
      const filePath = path.join(outDir, src)
      assert.ok(
        fs.existsSync(filePath),
        `Expected portrait srcset asset to exist in outDir: ${src}`
      )
      const { format, width, height } = await sharp(filePath).metadata()
      assert.equal(format, 'webp')
      return `${width}x${height}`
    })
  )
  assert.deepEqual(portraitSrcsetDimensions, ['300x300', '400x300'])

  const sizes = await Promise.all(
    [...html.matchAll(/src="(\/_astro\/[^"]+\.webp)"/g)].map(
      async ([, src]) => {
        const { width, height } = await sharp(path.join(outDir, src)).metadata()
        return `${width}x${height}`
      }
    )
  )
  assert.equal(sizes.length, 3)
  assert.equal(sizes[1], '150x150')
  assert.equal(sizes[2], '300x300')
})

test('Portrait falls back to raw Directus asset URL when portrait preset is not configured', async t => {
  const image = await sharp({
    create: { width: 400, height: 300, channels: 3, background: 'blue' },
  })
    .png()
    .toBuffer()

  const requests = []
  const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, 'http://mock')
    const [, type, id] = parsedUrl.pathname.split('/')
    if (type === 'assets') {
      requests.push({
        method: req.method,
        url: `${parsedUrl.pathname}${parsedUrl.search}`,
      })
      if (parsedUrl.searchParams.get('key') === 'portrait') {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            errors: [
              {
                message: 'Invalid query. Key "portrait" isn\'t configured.',
                extensions: {
                  reason: 'Key "portrait" isn\'t configured',
                  code: 'INVALID_QUERY',
                },
              },
            ],
          })
        )
        return
      }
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
  const root = fs.mkdtempSync(
    path.join(repo, '.cache', 'astro-media-fallback-')
  )
  t.after(() => {
    server.close()
    fs.rmSync(root, { recursive: true })
  })
  fs.mkdirSync(path.join(root, 'src/pages'), { recursive: true })
  fs.writeFileSync(
    path.join(root, 'src/pages/index.astro'),
    `---
import Portrait from '../../../../src-astro/components/media/Portrait.astro'
---
<Portrait photo={{ id: 'p1', url: '${directusUrl}/assets/p1' }} alt="First portrait" />
<Portrait photo={{ id: 'p2', url: '${directusUrl}/assets/p2' }} alt="Second portrait" />`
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
  assert.match(html, /alt="First portrait"/)
  assert.match(html, /alt="Second portrait"/)

  const presetProbes = requests.filter(r => r.url.includes('key=portrait'))
  assert.equal(
    presetProbes.length,
    1,
    `Expected exactly 1 cached preset probe, got: ${JSON.stringify(presetProbes)}`
  )
  assert.equal(presetProbes[0].method, 'HEAD')

  const rawGets = requests.filter(
    r => r.method === 'GET' && !r.url.includes('key=portrait')
  )
  assert.ok(
    rawGets.some(r => r.url === '/assets/p1') &&
      rawGets.some(r => r.url === '/assets/p2'),
    `Expected fallback GET requests for raw assets, got: ${JSON.stringify(rawGets)}`
  )

  const portraitSrcs = [...html.matchAll(/src="(\/_astro\/[^"]+\.webp)"/g)]
  assert.equal(portraitSrcs.length, 2)
  for (const [, src] of portraitSrcs) {
    const { width, height } = await sharp(path.join(outDir, src)).metadata()
    assert.equal(`${width}x${height}`, '150x150')
  }
})
