const test = require('node:test')
const assert = require('node:assert/strict')
const Module = require('node:module')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const { JSDOM } = require('jsdom')

const dom = new JSDOM(
  '<!doctype html><html lang="ru"><body><div id="root"></div></body></html>',
  { url: 'http://localhost/login/' }
)
global.window = dom.window
global.document = dom.window.document
global.navigator = dom.window.navigator
global.HTMLElement = dom.window.HTMLElement
global.Node = dom.window.Node
global.Element = dom.window.Element
global.SVGElement = dom.window.SVGElement
global.getComputedStyle = dom.window.getComputedStyle
global.requestAnimationFrame = cb => {
  const id = setTimeout(cb, 0)
  if (typeof id.unref === 'function') id.unref()
  return id
}
global.cancelAnimationFrame = id => clearTimeout(id)
dom.window.requestAnimationFrame = global.requestAnimationFrame
dom.window.cancelAnimationFrame = global.cancelAnimationFrame
global.MutationObserver = dom.window.MutationObserver

require.extensions['.css'] = () => {}
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (mod, filename) => {
    const source = fs.readFileSync(filename, 'utf8')
    const { outputText } = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2019,
        jsx: ts.JsxEmit.React,
        esModuleInterop: true,
      },
    })
    mod._compile(outputText, filename)
  }
}

const repoRoot = path.resolve(__dirname, '../../../..')

const mockAuthInstance = { languageCode: null }
let authStateResult = [null, false, undefined]
const startCalls = []
let resetCount = 0

function registerMockModule(modulePath, exportsObj) {
  const mod = new Module(modulePath)
  mod.filename = modulePath
  mod.loaded = true
  mod.exports = exportsObj
  require.cache[modulePath] = mod
}

registerMockModule(path.resolve(repoRoot, 'src/features/firebase/compat.ts'), {
  auth: () => mockAuthInstance,
  firebase: {
    auth: {
      EmailAuthProvider: { PROVIDER_ID: 'password' },
    },
  },
})

registerMockModule(require.resolve('react-firebase-hooks/auth'), {
  useAuthState: () => authStateResult,
})

class MockAuthUI {
  constructor() {}
  start(selector, config) {
    startCalls.push({ selector, config })
  }
  reset() {
    resetCount += 1
  }
  static getInstance() {
    return null
  }
}

registerMockModule(require.resolve('firebaseui'), {
  auth: {
    AuthUI: MockAuthUI,
    AnonymousAuthProvider: { PROVIDER_ID: 'anonymous' },
  },
})

const React = require('react')
const ReactDOM = require('react-dom')
const { act } = require('react-dom/test-utils')
const LoginContainer = require(
  path.resolve(repoRoot, 'src/features/login/loginContainer.tsx')
).default

test.after(() => {
  dom.window.close()
})

test('LoginContainer renders lang="en" on #firebase-auth and preserves auth languageCode', async () => {
  assert.equal(mockAuthInstance.languageCode, 'ru')

  const container = document.createElement('div')
  document.body.appendChild(container)
  startCalls.length = 0
  resetCount = 0

  try {
    authStateResult = [null, false, undefined]
    await act(async () => {
      ReactDOM.render(React.createElement(LoginContainer), container)
    })

    const authDiv = container.querySelector('#firebase-auth')
    assert.ok(authDiv, 'expected #firebase-auth mount container')
    assert.equal(authDiv.getAttribute('lang'), 'en')
    assert.equal(startCalls.length, 1)
    assert.equal(startCalls[0].selector, '#firebase-auth')

    authStateResult = [{ isAnonymous: true }, false, undefined]
    await act(async () => {
      ReactDOM.render(React.createElement(LoginContainer), container)
    })
    assert.equal(
      container.querySelector('#firebase-auth')?.getAttribute('lang'),
      'en'
    )

    authStateResult = [null, true, undefined]
    await act(async () => {
      ReactDOM.render(React.createElement(LoginContainer), container)
    })
    const loadingEl = container.querySelector('p[role="status"]')
    assert.ok(loadingEl)
    assert.equal(loadingEl.textContent, 'Загрузка...')
    assert.equal(loadingEl.getAttribute('lang'), null)

    authStateResult = [
      { isAnonymous: false, email: 'user@example.com' },
      false,
      undefined,
    ]
    await act(async () => {
      ReactDOM.render(React.createElement(LoginContainer), container)
    })
    const signedInEl = container.querySelector('p[role="status"]')
    assert.ok(signedInEl)
    assert.equal(signedInEl.textContent, 'Привет, user@example.com')
    assert.equal(signedInEl.getAttribute('lang'), null)
    assert.ok(resetCount >= 1)
  } finally {
    await act(async () => {
      ReactDOM.unmountComponentAtNode(container)
    })
    container.remove()
  }
})

test('loginContainer.css defines accessible link contrast, underline, focus ring, and non-invalid input border overrides', () => {
  const css = fs.readFileSync(
    path.resolve(repoRoot, 'src/features/login/loginContainer.css'),
    'utf8'
  )
  const normalized = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')

  const linkRuleMatch = normalized.match(
    /#firebase-auth \.firebaseui-link\s*\{([^}]+)\}/
  )
  assert.ok(linkRuleMatch, 'expected #firebase-auth .firebaseui-link rule')
  assert.match(linkRuleMatch[1], /color:\s*#1a56db\b/i)
  assert.match(linkRuleMatch[1], /text-decoration:\s*underline\b/i)
  assert.match(linkRuleMatch[1], /text-underline-offset:\s*2px\b/i)
  assert.doesNotMatch(linkRuleMatch[1], /!important/i)

  assert.match(
    normalized,
    /#firebase-auth \.firebaseui-link:hover\s*,\s*#firebase-auth \.firebaseui-link:focus-visible\s*\{[^}]*color:\s*#1246ab\b/i
  )
  const focusVisibleMatch = normalized.match(
    /(?:^|\})\s*#firebase-auth \.firebaseui-link:focus-visible\s*\{([^}]+)\}/
  )
  assert.ok(
    focusVisibleMatch,
    'expected #firebase-auth .firebaseui-link:focus-visible rule'
  )
  assert.match(focusVisibleMatch[1], /outline:\s*2px solid #1246ab\b/i)
  assert.doesNotMatch(focusVisibleMatch[1], /!important/i)

  const inputRuleMatch = normalized.match(
    /#firebase-auth\s+\.firebaseui-textfield\.mdl-textfield:not\(\.firebaseui-textfield-invalid\):not\(\s*\.is-invalid\s*\):not\(\.is-disabled\)\s+\.firebaseui-input\s*,\s*#firebase-auth\s+\.mdl-textfield:not\(\.firebaseui-textfield-invalid\):not\(\.is-invalid\):not\(\s*\.is-disabled\s*\)\s+\.mdl-textfield__input\s*\{([^}]+)\}/
  )
  assert.ok(
    inputRuleMatch,
    'expected scoped non-invalid, non-disabled input border rule'
  )
  assert.match(inputRuleMatch[1], /border-bottom-color:\s*#767676\b/i)
  assert.doesNotMatch(inputRuleMatch[1], /!important/i)
})

test('loginContainer.css restores dual-color :focus-visible rings on FirebaseUI buttons and removes --color-outline', () => {
  const css = fs.readFileSync(
    path.resolve(repoRoot, 'src/features/login/loginContainer.css'),
    'utf8'
  )
  const normalized = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ')

  assert.doesNotMatch(
    normalized,
    /--color-outline/,
    'expected undefined --color-outline token to be removed'
  )
  assert.doesNotMatch(
    normalized,
    /#firebase-auth \.firebaseui-idp-button:focus\b/,
    'expected broken .firebaseui-idp-button:focus rule to be removed'
  )

  const buttonFocusMatch = normalized.match(
    /(?:^|\})\s*#firebase-auth \.mdl-button:focus-visible\s*\{([^}]+)\}/
  )
  assert.ok(
    buttonFocusMatch,
    'expected #firebase-auth .mdl-button:focus-visible rule'
  )
  assert.match(
    buttonFocusMatch[1],
    /outline:\s*var\(--focus-ring-width\b[^;]*\)\s+solid\s+var\(--focus-ring-outer\b[^;]*\)/i
  )
  assert.match(
    buttonFocusMatch[1],
    /outline-offset:\s*var\(--focus-ring-offset\b[^;]*\)/i
  )
  assert.match(
    buttonFocusMatch[1],
    /box-shadow:\s*0 0 0 var\(--focus-ring-offset\b[^;]*\)\s+var\(--focus-ring-inner\b[^;]*\)/i
  )
  assert.doesNotMatch(buttonFocusMatch[1], /!important/i)

  const forcedColorsMatch = normalized.match(
    /@media\s*\(forced-colors:\s*active\)\s*\{\s*#firebase-auth \.mdl-button:focus-visible\s*\{([^}]+)\}\s*\}/i
  )
  assert.ok(
    forcedColorsMatch,
    'expected @media (forced-colors: active) rule for #firebase-auth .mdl-button:focus-visible'
  )
  assert.match(
    forcedColorsMatch[1],
    /outline:\s*var\(--focus-ring-width\b[^;]*\)\s+solid\s+Highlight\b/i
  )
  assert.match(
    forcedColorsMatch[1],
    /outline-offset:\s*var\(--focus-ring-offset\b[^;]*\)/i
  )
  assert.match(forcedColorsMatch[1], /box-shadow:\s*none\b/i)
})

test('LoginContainer exposes accessible role, label, aria-pressed state, Space activation, and cleanup on password toggle', async () => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  startCalls.length = 0
  resetCount = 0

  const flushMutations = () => new Promise(resolve => setTimeout(resolve, 0))

  try {
    authStateResult = [null, false, undefined]
    await act(async () => {
      ReactDOM.render(React.createElement(LoginContainer), container)
    })

    const authDiv = container.querySelector('#firebase-auth')
    assert.ok(authDiv, 'expected #firebase-auth mount container')

    const toggle = document.createElement('a')
    toggle.setAttribute('href', 'javascript:void(0)')
    toggle.className =
      'firebaseui-input-toggle-button firebaseui-id-password-toggle firebaseui-input-toggle-on'
    authDiv.appendChild(toggle)

    await flushMutations()

    assert.equal(toggle.getAttribute('role'), 'button')
    assert.equal(toggle.getAttribute('aria-label'), 'Show password')
    assert.equal(toggle.getAttribute('aria-pressed'), 'false')

    toggle.classList.remove('firebaseui-input-toggle-on')
    toggle.classList.add('firebaseui-input-toggle-off')
    await flushMutations()

    assert.equal(toggle.getAttribute('aria-pressed'), 'true')

    toggle.classList.remove('firebaseui-input-toggle-off')
    toggle.classList.add('firebaseui-input-toggle-on')
    await flushMutations()

    assert.equal(toggle.getAttribute('aria-pressed'), 'false')

    let clickCount = 0
    toggle.addEventListener('click', () => {
      clickCount += 1
    })

    const spaceEvent = new dom.window.KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    })
    toggle.dispatchEvent(spaceEvent)
    assert.equal(spaceEvent.defaultPrevented, true)
    assert.equal(clickCount, 1)

    const tabEvent = new dom.window.KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    })
    toggle.dispatchEvent(tabEvent)
    assert.equal(tabEvent.defaultPrevented, false)
    assert.equal(clickCount, 1)

    // Unmount and verify observer and keydown listener are cleaned up.
    await act(async () => {
      ReactDOM.unmountComponentAtNode(container)
    })

    const postUnmountToggle = document.createElement('a')
    postUnmountToggle.setAttribute('href', 'javascript:void(0)')
    postUnmountToggle.className =
      'firebaseui-input-toggle-button firebaseui-id-password-toggle firebaseui-input-toggle-on'
    authDiv.appendChild(postUnmountToggle)
    await flushMutations()

    assert.equal(postUnmountToggle.getAttribute('role'), null)
    assert.equal(postUnmountToggle.getAttribute('aria-label'), null)
    assert.equal(postUnmountToggle.getAttribute('aria-pressed'), null)

    let postUnmountClicks = 0
    postUnmountToggle.addEventListener('click', () => {
      postUnmountClicks += 1
    })
    const postUnmountSpace = new dom.window.KeyboardEvent('keydown', {
      key: ' ',
      bubbles: true,
      cancelable: true,
    })
    postUnmountToggle.dispatchEvent(postUnmountSpace)
    assert.equal(postUnmountSpace.defaultPrevented, false)
    assert.equal(postUnmountClicks, 0)
  } finally {
    await act(async () => {
      ReactDOM.unmountComponentAtNode(container)
    })
    container.remove()
  }
})
