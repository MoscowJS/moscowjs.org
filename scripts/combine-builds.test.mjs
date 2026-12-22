import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./combine-builds.mjs', import.meta.url))

function combine(t, gatsby, astro) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'combine-'))
  t.after(() => fs.rmSync(root, { recursive: true }))
  for (const [dir, files] of Object.entries({ gatsby, astro })) {
    for (const file of files) {
      const target = path.join(root, dir, file)
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(target, dir)
    }
  }
  execFileSync(process.execPath, [script, 'gatsby', 'astro', 'out'], {
    cwd: root,
    stdio: 'pipe',
  })
  return file => {
    const target = path.join(root, 'out', file)
    return fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null
  }
}

test('Astro replaces migrated routes and keeps the other Gatsby routes', t => {
  const read = combine(
    t,
    [
      'index.html',
      'page-data/index/page-data.json',
      'coc/index.html',
      'page-data/coc/page-data.json',
      'pc/index.html',
      'page-data/pc/page-data.json',
    ],
    ['CNAME', 'index.html', 'coc/index.html']
  )

  assert.equal(read('index.html'), 'astro')
  assert.equal(read('page-data/index/page-data.json'), null)
  assert.equal(read('coc/index.html'), 'astro')
  assert.equal(read('page-data/coc/page-data.json'), null)
  assert.equal(read('pc/index.html'), 'gatsby')
  assert.equal(read('page-data/pc/page-data.json'), 'gatsby')
})

test('fails when CNAME is missing', t => {
  assert.throws(() => combine(t, ['index.html'], ['coc/index.html']), /CNAME/)
})
