import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const repo = fileURLToPath(new URL('..', import.meta.url))

const readRepoFile = relativePath =>
  fs.readFileSync(path.join(repo, relativePath), 'utf8')

test('TalkMeta.astro enforces 24px minimum target size and vertical spacing', () => {
  const talkMeta = readRepoFile('src-astro/components/talks/TalkMeta.astro')

  assert.match(talkMeta, /\.talk-meta\s*\{[\s\S]*?font-size:\s*0\.75rem/)
  assert.match(talkMeta, /\.talk-meta\s*\{[\s\S]*?margin-bottom:\s*0\.375rem/)
  assert.match(
    talkMeta,
    /\.talk-meta a\s*\{[\s\S]*?display:\s*inline-flex[\s\S]*?align-items:\s*center[\s\S]*?min-height:\s*24px[\s\S]*?min-width:\s*24px/
  )
})

test('TalkDescription.astro and SpeakerTalkItem.astro share TalkMeta without duplicating .talk-meta CSS', () => {
  for (const file of [
    'src-astro/components/talks/TalkDescription.astro',
    'src-astro/components/talks/SpeakerTalkItem.astro',
  ]) {
    const content = readRepoFile(file)
    assert.match(content, /import TalkMeta from '\.\/TalkMeta\.astro'/, file)
    assert.match(content, /<TalkMeta event=\{event\} \/>/, file)
    assert.doesNotMatch(content, /\.talk-meta\b/, file)
  }
})
