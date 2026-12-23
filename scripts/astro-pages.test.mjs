import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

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
}

async function build(t, status = 200) {
  const server = http.createServer((req, res) => {
    const collection = new URL(req.url, 'http://mock').pathname.split('/')[2]
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ data: items[collection] }))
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

test('Astro builds only the interactive routes from Directus data', async t => {
  const outDir = await build(t)
  const files = fs.readdirSync(outDir, { recursive: true })
  const read = file => fs.readFileSync(path.join(outDir, file), 'utf8')

  const routes = files.filter(
    file => file.endsWith('.html') && !file.startsWith('qna/talk/')
  )
  assert.deepEqual(routes.sort(), [
    'cfp/index.html',
    'login/index.html',
    'qna/index.html',
  ])

  const cfp = read('cfp/index.html')
  assert.match(cfp, /<title>MoscowJS — Title cfp<\/title>/)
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
