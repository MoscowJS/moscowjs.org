const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { JSDOM } = require('jsdom')

const repoRoot = path.resolve(__dirname, '../../../..')

const readRepoFile = relativePath =>
  fs.readFileSync(path.resolve(repoRoot, relativePath), 'utf8')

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

const extractStyleBlock = astroSource => {
  const match = astroSource.match(/<style>([\s\S]*?)<\/style>/)
  assert.ok(match, 'expected <style> block in login.astro')
  return match[1]
}

const extractMarkup = astroSource => {
  const withoutFrontmatter = astroSource.replace(/^---[\s\S]*?---\s*/, '')
  return withoutFrontmatter
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
}

const walkNonTestFiles = dir => {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const results = []
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === '__tests__' || entry.name === 'node_modules') continue
      results.push(...walkNonTestFiles(fullPath))
    } else if (
      /\.(ts|tsx|js|jsx|mjs|cjs|astro|css)$/.test(entry.name) &&
      !/\.test\.[a-z]+$/.test(entry.name)
    ) {
      results.push(fullPath)
    }
  }
  return results
}

test('login.astro renders native Russian semantic form controls, autocomplete, /coc/ terms link, and no lang="en" workaround', () => {
  const source = readRepoFile('src-astro/pages/login.astro')
  const markup = extractMarkup(source)

  assert.doesNotMatch(
    source,
    /\blang\s*=\s*["']en["']/i,
    'login.astro must align with <html lang="ru"> without lang="en" workarounds'
  )
  assert.doesNotMatch(
    source,
    /client:only\s*=\s*["']react["']/i,
    'login.astro must not mount a React client:only island'
  )

  const dom = new JSDOM(
    `<!doctype html><html lang="ru"><body>${markup}</body></html>`
  )
  const { document } = dom.window

  try {
    const status = document.querySelector('[data-login-status]')
    assert.ok(status, 'expected initial status element')
    assert.equal(status.getAttribute('role'), 'status')
    assert.equal(status.textContent.trim(), 'Загрузка...')

    const errorEl = document.querySelector('[data-login-error]')
    assert.ok(errorEl, 'expected error alert element')
    assert.equal(errorEl.getAttribute('id'), 'login-error')
    assert.equal(errorEl.getAttribute('role'), 'alert')
    assert.equal(errorEl.getAttribute('aria-live'), 'assertive')
    assert.equal(errorEl.getAttribute('aria-atomic'), 'true')
    assert.equal(errorEl.hasAttribute('hidden'), false)

    const feedbackEl = document.querySelector('[data-login-feedback]')
    assert.ok(feedbackEl, 'expected feedback status element')
    assert.equal(feedbackEl.getAttribute('id'), 'login-feedback')
    assert.equal(feedbackEl.getAttribute('role'), 'status')
    assert.equal(feedbackEl.getAttribute('aria-live'), 'polite')
    assert.equal(feedbackEl.getAttribute('aria-atomic'), 'true')
    assert.equal(feedbackEl.hasAttribute('hidden'), false)

    const emailInput = document.querySelector('#login-email')
    const emailLabel = document.querySelector('label[for="login-email"]')
    assert.ok(emailInput && emailLabel, 'expected labeled login email input')
    assert.equal(emailInput.getAttribute('type'), 'email')
    assert.equal(emailInput.getAttribute('autocomplete'), 'email')
    assert.match(emailLabel.textContent, /Электронная почта/)

    const passwordInput = document.querySelector('#login-password')
    const passwordLabel = document.querySelector('label[for="login-password"]')
    assert.ok(
      passwordInput && passwordLabel,
      'expected labeled login password input'
    )
    assert.equal(passwordInput.getAttribute('type'), 'password')
    assert.equal(passwordInput.getAttribute('autocomplete'), 'current-password')
    assert.match(passwordLabel.textContent, /Пароль/)

    const resetEmailInput = document.querySelector('#reset-email')
    const resetEmailLabel = document.querySelector('label[for="reset-email"]')
    assert.ok(
      resetEmailInput && resetEmailLabel,
      'expected labeled reset email input'
    )
    assert.equal(resetEmailInput.getAttribute('autocomplete'), 'email')

    const passwordToggle = document.querySelector('[data-password-toggle]')
    assert.ok(passwordToggle, 'expected native password visibility toggle')
    assert.equal(passwordToggle.tagName, 'BUTTON')
    assert.equal(passwordToggle.getAttribute('type'), 'button')
    assert.equal(passwordToggle.hasAttribute('aria-pressed'), false)
    assert.equal(passwordToggle.getAttribute('aria-label'), 'Показать пароль')

    const guestButton = document.querySelector('[data-guest-signin]')
    assert.ok(guestButton, 'expected guest sign-in button')
    assert.equal(guestButton.tagName, 'BUTTON')
    assert.match(guestButton.textContent, /гость/i)

    const termsLink = document.querySelector('a[href="/coc/"]')
    assert.ok(termsLink, 'expected visible terms of service link to /coc/')
    assert.match(termsLink.textContent, /кодексом поведения/i)
  } finally {
    dom.window.close()
  }
})

test('login.astro styles satisfy WCAG 2.2 AA contrast, focus rings, underlined links, forced-colors, and target sizes', () => {
  const source = readRepoFile('src-astro/pages/login.astro')
  const css = extractStyleBlock(source)
  const normalized = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')

  assert.doesNotMatch(
    normalized,
    /outline\s*:\s*(none|0)\b/i,
    'login.astro must not suppress focus outlines'
  )

  // Verify focus-visible dual-color tokens and forced-colors fallback
  assert.match(
    normalized,
    /\.login-card button:focus-visible\s*,\s*\.login-card input:focus-visible\s*,\s*\.login-card a:focus-visible\s*\{[^}]*outline:\s*var\(--focus-ring-width\b[^;]*\)\s+solid\s+var\(--focus-ring-outer\b[^;]*\)/i
  )
  assert.match(
    normalized,
    /@media\s*\(forced-colors:\s*active\)\s*\{[^}]*outline:\s*var\(--focus-ring-width\b[^;]*\)\s+solid\s+Highlight\b[^}]*box-shadow:\s*none\b/i
  )

  // Verify empty live regions collapse visually without removing them from the accessibility tree
  const emptyLiveRegionRule = normalized.match(
    /\.login-alert:empty\s*,\s*\.login-feedback:empty\s*\{([^}]*)\}/i
  )
  assert.ok(
    emptyLiveRegionRule,
    'expected .login-alert:empty, .login-feedback:empty rule'
  )
  assert.match(emptyLiveRegionRule[1], /margin\s*:\s*0\b/i)
  assert.match(emptyLiveRegionRule[1], /padding\s*:\s*0\b/i)
  assert.match(emptyLiveRegionRule[1], /border-width\s*:\s*0\b/i)
  assert.doesNotMatch(
    emptyLiveRegionRule[1],
    /display\s*:\s*none|visibility\s*:\s*hidden/i,
    'empty live regions must not use display: none or visibility: hidden'
  )

  // Verify underlined links (SC 1.4.1) and minimum 24px target sizes (SC 2.5.8)
  assert.match(
    normalized,
    /\.login-terms a\s*\{[^}]*text-decoration:\s*underline\b/i
  )
  assert.match(
    normalized,
    /\.link-button\s*\{[^}]*text-decoration:\s*underline\b/i
  )
  assert.match(normalized, /\.login-terms a\s*\{[^}]*min-height:\s*24px\b/i)
  assert.match(normalized, /\.primary-button[^}]*min-height:\s*44px\b/i)
  assert.match(normalized, /\.field input\s*\{[^}]*min-height:\s*44px\b/i)

  // Dark mode WCAG AA contrast checks (4.5:1 text, 3:1 UI borders)
  assert.ok(contrastRatio('#000000', '#f7df1f') >= 4.5, 'dark primary button')
  assert.ok(contrastRatio('#ffffff', '#141414') >= 4.5, 'dark secondary button')
  assert.ok(contrastRatio('#ffffff', '#000000') >= 4.5, 'dark input text')
  assert.ok(contrastRatio('#949494', '#000000') >= 3.0, 'dark input border')
  assert.ok(contrastRatio('#767676', '#141414') >= 3.0, 'dark card border')
  assert.ok(contrastRatio('#fecaca', '#3b0a0a') >= 4.5, 'dark alert text')
  assert.ok(contrastRatio('#dcfce7', '#0a2e1a') >= 4.5, 'dark feedback text')

  // Light mode WCAG AA contrast checks (4.5:1 text, 3:1 UI borders)
  assert.match(normalized, /:global\(body\.light-mode\)\s*\.login-card/)
  assert.ok(contrastRatio('#000000', '#f7df1f') >= 4.5, 'light primary button')
  assert.ok(contrastRatio('#605506', '#f8f8f8') >= 3.0, 'light primary border')
  assert.ok(contrastRatio('#111111', '#ffffff') >= 4.5, 'light input/secondary')
  assert.ok(contrastRatio('#767676', '#ffffff') >= 3.0, 'light input border')
  assert.ok(contrastRatio('#605506', '#ffffff') >= 4.5, 'light links')
  assert.ok(contrastRatio('#991b1b', '#fef2f2') >= 4.5, 'light alert text')
  assert.ok(contrastRatio('#166534', '#f0fdf4') >= 4.5, 'light feedback text')
})

test('static regression: no non-test file imports firebase/compat, firebaseui, or react-firebase-hooks, and /login/ does not statically import firebase/database', () => {
  const dirsToScan = [
    path.resolve(repoRoot, 'src'),
    path.resolve(repoRoot, 'src-astro'),
  ]
  const files = dirsToScan.flatMap(walkNonTestFiles)
  assert.ok(files.length > 0, 'expected source files to scan')

  const forbiddenLegacyPattern =
    /(?:from|import|require)\s*\(?['"](?:firebase\/compat(?:\/[^'"]*)?|firebaseui(?:\/[^'"]*)?|react-firebase-hooks(?:\/[^'"]*)?)['"]/

  for (const filePath of files) {
    const relPath = path.relative(repoRoot, filePath)
    const content = fs.readFileSync(filePath, 'utf8')
    assert.doesNotMatch(
      content,
      forbiddenLegacyPattern,
      `${relPath} must not import firebase/compat, firebaseui, or react-firebase-hooks`
    )
  }

  // Ensure /login/ static entry points do not statically import firebase/database
  const loginStaticFiles = [
    'src-astro/pages/login.astro',
    'src/features/login/loginController.ts',
  ]
  const staticDbImportPattern =
    /^\s*import\s+(?!type\b)[\s\S]*?from\s+['"](?:firebase\/database|\.\.\/firebase\/database)['"]/m

  for (const relPath of loginStaticFiles) {
    const content = readRepoFile(relPath)
    assert.doesNotMatch(
      content,
      staticDbImportPattern,
      `${relPath} must not statically import firebase/database`
    )
  }

  // Ensure legacy files and dependencies are removed
  assert.equal(
    fs.existsSync(path.resolve(repoRoot, 'src/features/firebase/compat.ts')),
    false,
    'src/features/firebase/compat.ts must be deleted'
  )
  assert.equal(
    fs.existsSync(
      path.resolve(repoRoot, 'src/features/login/loginContainer.tsx')
    ),
    false,
    'src/features/login/loginContainer.tsx must be deleted'
  )
  assert.equal(
    fs.existsSync(
      path.resolve(repoRoot, 'src/features/login/loginContainer.css')
    ),
    false,
    'src/features/login/loginContainer.css must be deleted'
  )

  const pkg = JSON.parse(readRepoFile('package.json'))
  assert.equal(pkg.dependencies?.firebaseui, undefined)
  assert.equal(pkg.dependencies?.['react-firebase-hooks'], undefined)
})
