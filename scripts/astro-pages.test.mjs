import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import sharp from 'sharp'

const repo = fileURLToPath(new URL('..', import.meta.url))
const token = 'secret-directus-token'

const page = (id, slug, template, content = '') => ({
  id,
  slug,
  template,
  title: `Title ${slug}`,
  content,
  status: 'published',
})

const meetup = (num, overrides = {}) => ({
  id: `meetup-${num}`,
  title: `MoscowJS ${num}`,
  type: 'offline',
  address: 'Москва, ул. Тверская, 1',
  status: num === 73 ? 'анонсирован' : 'завершен',
  date_start: `2026-0${Math.min(num - 67, 9)}-15T19:00:00`,
  date_end: `2026-0${Math.min(num - 67, 9)}-15T22:00:00`,
  title_formatted: null,
  registration_link: null,
  announcement_short: `Анонс митапа **MoscowJS ${num}**`,
  announcement_long: null,
  slug: `moscowjs-${num}`,
  stream_link: 'https://youtube.com/watch?v=test',
  video_link: null,
  talks: [],
  venue: null,
  companies: [{ companies_id: { id: 'c1', name: 'TestCo', slug: 'testco' } }],
  partners: [],
  ...overrides,
})

const items = {
  pages: [
    page('1', 'cfp', 'cfp', '1. first\n2. second\n\n<b>raw html</b>'),
    page('2', 'qna', 'qna', '# Questions'),
    page('3', 'coc', 'page'),
  ],
  navigation: [{ id: '1', title: 'Nav item', slug: ['cfp'], order: 1 }],
  config: [
    { name: 'title', value: 'MoscowJS', type: 'meta' },
    { name: 'session', value: 'mjs-test', type: 'qna' },
  ],
  meetups: [73, 72, 71, 70, 69, 68].map(n => meetup(n)),
}

async function build(t, status = 200) {
  const image = await sharp({
    create: { width: 400, height: 300, channels: 3, background: '#222222' },
  })
    .png()
    .toBuffer()

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://mock')
    const [, kind, target] = url.pathname.split('/')

    if (status !== 200) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ data: undefined }))
      return
    }

    if (kind === 'assets') {
      res.writeHead(200, { 'Content-Type': 'image/png' })
      res.end(image)
      return
    }

    if (kind === 'files') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(
        JSON.stringify({
          data: {
            id: target,
            width: 2560,
            height: 800,
            filesize: image.length,
          },
        })
      )
      return
    }

    if (
      kind === 'items' &&
      target === 'meetups' &&
      url.searchParams.has('aggregate[count]')
    ) {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ data: [{ count: { id: 73 } }] }))
      return
    }

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ data: items[target] }))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astro-pages-'))
  t.after(() => {
    server.close()
    fs.rmSync(outDir, { recursive: true })
  })
  await promisify(execFile)(
    process.execPath,
    ['node_modules/.bin/astro', 'build', '--outDir', outDir],
    {
      cwd: repo,
      env: {
        ...process.env,
        ASTRO_TELEMETRY_DISABLED: '1',
        DIRECTUS_URL: `http://127.0.0.1:${server.address().port}`,
        DIRECTUS_TOKEN: token,
        GATSBY_BFF_API_URL: 'https://bff.test',
      },
    }
  )
  return outDir
}

test('Astro builds the migrated routes including home page from Directus data', async t => {
  const outDir = await build(t)
  const files = fs.readdirSync(outDir, { recursive: true })
  const read = file => fs.readFileSync(path.join(outDir, file), 'utf8')

  const routes = files.filter(
    file => file.endsWith('.html') && !file.startsWith('qna/talk/')
  )
  assert.deepEqual(routes.sort(), [
    'cfp/index.html',
    'index.html',
    'login/index.html',
    'qna/index.html',
  ])

  const home = read('index.html')
  assert.match(home, /<title>MoscowJS — Главная<\/title>/)
  assert.match(home, /class="hero-background"/)
  assert.match(home, /<h1[^>]*>MoscowJS<\/h1>/)
  assert.match(home, /<h2[^>]*>.*MoscowJS 73.*<\/h2>/s)
  assert.match(home, /Для докладчиков/)
  assert.match(home, /href="\/cfp\/"/)
  assert.match(home, /Предыдущие мероприятия/)
  for (const num of [72, 71, 70, 69, 68]) {
    assert.match(home, new RegExp(`href="/events/moscowjs-${num}/"`))
  }
  assert.match(home, /href="\/events\/"[^>]*>Все мероприятия \(73\)<\/a>/)
  assert.ok(!home.includes('<astro-island'))

  const cfp = read('cfp/index.html')
  assert.match(cfp, /<title>MoscowJS — Title cfp<\/title>/)
  assert.match(cfp, /<h2[^>]*>MoscowJS<\/h2>/)
  assert.ok(!cfp.includes('class="hero-background"'))
  assert.match(cfp, /<a href="\/cfp\/" aria-current="page"[^>]*>\s*Nav item/)
  assert.match(cfp, /<ol>\s*<li>first<\/li>/)
  assert.match(cfp, /<b>raw html<\/b>/)
  assert.match(cfp, /<astro-island/)

  assert.match(read('qna/index.html'), /mjs-test/)
  assert.match(read('qna/talk/0/index.html'), /content="noindex, nofollow"/)

  const code = files
    .filter(file => /\.(html|js)$/.test(file))
    .map(read)
    .join('\n')
  assert.ok(code.includes('https://bff.test'))
  assert.ok(!code.includes('process.env.GATSBY_BFF_API_URL'))
  assert.ok(!code.includes(token))
})

test('the build fails when Directus is not available', async t => {
  await assert.rejects(build(t, 503), /status 503/)
})
