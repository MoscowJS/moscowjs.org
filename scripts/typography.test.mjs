import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import Typography from 'typography'

import {
  BASE_LINE_HEIGHT,
  getSize,
  rhythm,
  sizes,
} from '../src/utils/typography.ts'

const repo = fileURLToPath(new URL('..', import.meta.url))

const readRepoFile = relativePath =>
  fs.readFileSync(path.join(repo, relativePath), 'utf8')

const referenceTypography = new Typography({
  baseFontSize: '20px',
  baseLineHeight: BASE_LINE_HEIGHT,
  scaleRatio: 2,
  googleFonts: [
    {
      name: 'Source Sans Pro',
      styles: ['600'],
    },
    {
      name: 'Ubuntu',
      styles: ['300', '700'],
    },
  ],
  headerFontFamily: ['Source Sans Pro', 'sans-serif'],
  headerWeight: 600,
  bodyFontFamily: ['Ubuntu', 'sans-serif'],
  bodyWeight: 300,
  boldWeight: 700,
  includeNormalize: true,
  blockMarginBottom: 0.5,
})

test('rhythm matches typography.rhythm across all used inputs, zero, negatives, and omitted argument', () => {
  const inputs = [
    0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9, 1, 1.2, 1.5, 1.6, 2, 4, 6, 8, 10,
    12, 0, -0.1, -0.5, -1, -2,
  ]

  for (const input of inputs) {
    assert.equal(
      rhythm(input),
      referenceTypography.rhythm(input),
      `rhythm(${input}) should match typography.rhythm(${input})`
    )
  }

  assert.equal(
    rhythm(),
    referenceTypography.rhythm(),
    'rhythm() with omitted argument should match typography.rhythm()'
  )
  assert.equal(rhythm(0.1), '0.15rem')
  assert.equal(rhythm(1), '1.5rem')
  assert.equal(rhythm(), '1.5rem')
})

test('sizes and getSize preserve expected scale values, defaults, and passthrough fallbacks', () => {
  assert.deepEqual(sizes, {
    xxxs: referenceTypography.rhythm(1.2),
    xxs: referenceTypography.rhythm(1.5),
    xs: referenceTypography.rhythm(2),
    s: referenceTypography.rhythm(4),
    m: referenceTypography.rhythm(6),
    l: referenceTypography.rhythm(8),
    xl: referenceTypography.rhythm(10),
    xxl: referenceTypography.rhythm(12),
  })

  assert.equal(getSize(), sizes.xs)
  assert.equal(getSize(), '3rem')
  assert.equal(getSize('xxxs'), '1.8rem')
  assert.equal(getSize('xxl'), '18rem')

  assert.equal(getSize('10px'), '10px')
  assert.equal(getSize('2.5rem'), '2.5rem')
  assert.equal(getSize('auto'), 'auto')
  assert.equal(getSize('100%'), '100%')
})

test('src/utils/typography.ts is zero-dependency and BaseLayout uses typographyStyles', () => {
  const typographySource = readRepoFile('src/utils/typography.ts')
  assert.doesNotMatch(
    typographySource,
    /from\s+['"]typography['"]/,
    'src/utils/typography.ts must not import typography'
  )
  assert.doesNotMatch(
    typographySource,
    /require\s*\(\s*['"]typography['"]\s*\)/,
    'src/utils/typography.ts must not require typography'
  )
  assert.doesNotMatch(typographySource, /new\s+Typography\b/)

  const stylesSource = readRepoFile('src/utils/typographyStyles.ts')
  assert.match(stylesSource, /import\s+Typography\s+from\s+['"]typography['"]/)
  assert.match(stylesSource, /BASE_LINE_HEIGHT/)
  assert.match(stylesSource, /baseLineHeight:\s*BASE_LINE_HEIGHT/)

  const baseLayoutSource = readRepoFile('src-astro/layouts/BaseLayout.astro')
  assert.match(
    baseLayoutSource,
    /import\s+typography\s+from\s+['"]\.\.\/\.\.\/src\/utils\/typographyStyles['"]/
  )
  assert.doesNotMatch(
    baseLayoutSource,
    /import\s+typography\s+from\s+['"]\.\.\/\.\.\/src\/utils\/typography['"]/
  )
})
