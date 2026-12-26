import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const repo = fileURLToPath(new URL('..', import.meta.url))

const readRepoFile = relativePath =>
  fs.readFileSync(path.join(repo, relativePath), 'utf8')

const relativeLuminance = hex => {
  const [r, g, b] = [1, 3, 5].map(offset => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrastRatio = (hexA, hexB) => {
  const lumA = relativeLuminance(hexA)
  const lumB = relativeLuminance(hexB)
  const lighter = Math.max(lumA, lumB)
  const darker = Math.min(lumA, lumB)
  return (lighter + 0.05) / (darker + 0.05)
}

test('global.css defines dual-color focus-visible tokens and forced-colors rules without outline suppression', () => {
  const globalCss = readRepoFile('src-astro/styles/global.css')

  assert.doesNotMatch(globalCss, /outline\s*:\s*(none|0)\b/i)
  assert.doesNotMatch(globalCss, /--color-outline\b/)
  assert.match(globalCss, /--focus-ring-outer\s*:\s*var\(--color-primary\)/)
  assert.match(globalCss, /--focus-ring-inner\s*:\s*#000000/)
  assert.match(globalCss, /--focus-ring-on-primary\s*:\s*#000000/)
  assert.match(globalCss, /--focus-ring-width\s*:\s*2px/)
  assert.match(globalCss, /--focus-ring-offset\s*:\s*2px/)
  assert.match(
    globalCss,
    /body\.light-mode\s*\{[\s\S]*?--focus-ring-outer\s*:\s*#000000[\s\S]*?--focus-ring-inner\s*:\s*#ffffff[\s\S]*?\}/
  )
  assert.match(
    globalCss,
    /:focus-visible\s*\{[\s\S]*?outline\s*:\s*var\(--focus-ring-width\)\s+solid\s+var\(--focus-ring-outer\)[\s\S]*?outline-offset\s*:\s*var\(--focus-ring-offset\)[\s\S]*?box-shadow\s*:\s*0 0 0 var\(--focus-ring-offset\) var\(--focus-ring-inner\)/
  )
  assert.match(
    globalCss,
    /@media\s*\(forced-colors:\s*active\)\s*\{[\s\S]*?Highlight[\s\S]*?:focus-visible\s*\{[\s\S]*?outline\s*:\s*var\(--focus-ring-width\)\s+solid\s+Highlight/
  )

  assert.ok(contrastRatio('#f7df1f', '#000000') >= 3)
  assert.ok(contrastRatio('#000000', '#ffffff') >= 3)
  assert.ok(contrastRatio('#000000', '#f7df1f') >= 3)
})

test('Header.astro and shared interactive components use :focus-visible outline tokens without outline suppression', () => {
  const headerAstro = readRepoFile('src-astro/components/Header.astro')
  assert.doesNotMatch(headerAstro, /outline\s*:\s*(none|0)\b/i)
  assert.doesNotMatch(headerAstro, /--color-outline\b/)
  assert.doesNotMatch(headerAstro, /\.mobile-menu-list a:focus(?![a-z-])/)
  assert.match(
    headerAstro,
    /\.menu a\[aria-current\]:focus-visible\s*\{[\s\S]*?outline\s*:\s*var\(--focus-ring-width\)\s+solid\s+var\(--focus-ring-on-primary\)/
  )
  assert.match(
    headerAstro,
    /\.mobile-menu\[open\] summary:focus-visible\s*\{[\s\S]*?outline\s*:\s*var\(--focus-ring-width\)\s+solid\s+var\(--focus-ring-on-primary\)/
  )
  assert.match(
    headerAstro,
    /\.mobile-menu-list a:focus-visible\s*\{[\s\S]*?outline\s*:\s*var\(--focus-ring-width\)\s+solid\s+var\(--focus-ring-on-primary\)/
  )
  assert.match(
    headerAstro,
    /\.mobile-menu-list a\[aria-current='page'\]:focus-visible\s*\{[\s\S]*?outline\s*:\s*var\(--focus-ring-width\)\s+solid\s+var\(--focus-ring-on-dark\)/
  )

  const reactComponentFiles = [
    'src/components/forms/button/index.ts',
    'src/components/forms/checkboxToggle/index.tsx',
    'src/components/forms/input/index.tsx',
    'src/components/forms/select/index.tsx',
    'src/components/forms/textarea/index.tsx',
    'src/components/elements/badge/index.ts',
    'src/components/layout/modal/index.tsx',
    'src/features/qna/questionForm/index.tsx',
  ]

  for (const file of reactComponentFiles) {
    const content = readRepoFile(file)
    assert.doesNotMatch(content, /outline\s*:\s*(none|0)\b/i, file)
    assert.doesNotMatch(content, /--color-outline\b/, file)
    assert.doesNotMatch(content, /:focus(?![a-z-])/, file)
    assert.match(content, /:focus-visible/, file)
    assert.match(
      content,
      /outline\s*:\s*var\(--focus-ring-width\)\s+solid\s+var\(--focus-ring-outer\)/,
      file
    )
  }

  const checkboxToggle = readRepoFile(
    'src/components/forms/checkboxToggle/index.tsx'
  )
  assert.match(
    checkboxToggle,
    /\.checkbox-toggle-input:focus-visible\s*\+\s*\.checkbox-toggle-faux/
  )
  assert.match(checkboxToggle, /@media\s*\(forced-colors:\s*active\)/)

  const cfpFormAstro = readRepoFile('src-astro/components/CfpForm.astro')
  assert.doesNotMatch(cfpFormAstro, /outline\s*:\s*(none|0)\b/i)
  assert.doesNotMatch(cfpFormAstro, /--color-outline\b/)
  assert.doesNotMatch(cfpFormAstro, /:focus(?![a-z-])/)
  assert.match(
    cfpFormAstro,
    /\.checkbox-toggle-input:focus-visible\s*\+\s*\.checkbox-toggle-faux/
  )
  assert.match(cfpFormAstro, /@media\s*\(forced-colors:\s*active\)/)
})
