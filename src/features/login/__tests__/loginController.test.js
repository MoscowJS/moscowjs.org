const test = require('node:test')
const assert = require('node:assert/strict')
const Module = require('node:module')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const { JSDOM } = require('jsdom')

const repoRoot = path.resolve(__dirname, '../../../..')

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (mod, filename) => {
    const source = fs.readFileSync(filename, 'utf8')
    const { outputText } = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    })
    mod._compile(outputText, filename)
  }
}

const registerMockModule = (modulePath, exportsObj) => {
  const mod = new Module(modulePath)
  mod.filename = modulePath
  mod.loaded = true
  mod.exports = exportsObj
  require.cache[modulePath] = mod
}

// Mock firebase/database and src/features/firebase/database.ts so we can test
// mergeAnonymousUserData without touching production Firebase.
const dbState = {
  dataByPath: {},
  getCalls: [],
  setCalls: [],
}

registerMockModule(require.resolve('firebase/database'), {
  ref: (_db, dbPath) => ({ path: dbPath }),
  get: async refObj => {
    dbState.getCalls.push(refObj.path)
    const val = Object.prototype.hasOwnProperty.call(
      dbState.dataByPath,
      refObj.path
    )
      ? dbState.dataByPath[refObj.path]
      : null
    return { val: () => val }
  },
  set: async (refObj, value) => {
    dbState.setCalls.push({ path: refObj.path, value })
    dbState.dataByPath[refObj.path] = value
  },
})

registerMockModule(
  path.resolve(repoRoot, 'src/features/firebase/database.ts'),
  {
    database: () => ({ mockDb: true }),
  }
)

const { initLoginPage } = require(
  path.resolve(repoRoot, 'src/features/login/loginController.ts')
)
const { mergeAnonymousUserData } = require(
  path.resolve(repoRoot, 'src/features/login/mergeAnonymousUserData.ts')
)

const extractLoginMarkup = () => {
  const source = fs.readFileSync(
    path.resolve(repoRoot, 'src-astro/pages/login.astro'),
    'utf8'
  )
  return source
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<BaseLayout[^>]*>/, '<main>')
    .replace(/<\/BaseLayout>/, '</main>')
}

const flush = () => new Promise(resolve => setTimeout(resolve, 0))

const setupHarness = (overrides = {}) => {
  const dom = new JSDOM(
    `<!doctype html><html lang="ru"><body>${extractLoginMarkup()}</body></html>`,
    { url: 'http://localhost/login/' }
  )
  const { document, Event } = dom.window

  const authInstance = {
    languageCode: null,
    currentUser: null,
  }
  let authCallback = null
  let unsubscribed = false
  const calls = {
    signInWithEmailAndPassword: [],
    createUserWithEmailAndPassword: [],
    sendPasswordResetEmail: [],
    signInAnonymously: [],
    linkWithCredential: [],
    signInWithCredential: [],
    deleteUser: [],
    navigate: [],
    loadMergeHelper: 0,
  }

  const cleanup = initLoginPage(document, {
    getAuth: () => authInstance,
    onAuthStateChanged: (_auth, cb) => {
      authCallback = cb
      return () => {
        unsubscribed = true
      }
    },
    signInWithEmailAndPassword: async (authArg, email, password) => {
      calls.signInWithEmailAndPassword.push({ authArg, email, password })
      return { user: { uid: 'email-uid', email, isAnonymous: false } }
    },
    createUserWithEmailAndPassword: async (authArg, email, password) => {
      calls.createUserWithEmailAndPassword.push({ authArg, email, password })
      return { user: { uid: 'new-uid', email, isAnonymous: false } }
    },
    sendPasswordResetEmail: async (authArg, email) => {
      calls.sendPasswordResetEmail.push({
        languageCode: authArg.languageCode,
        email,
      })
    },
    signInAnonymously: async authArg => {
      calls.signInAnonymously.push({ authArg })
      return { user: { uid: 'anon-uid', isAnonymous: true } }
    },
    linkWithCredential: async (user, credential) => {
      calls.linkWithCredential.push({ user, credential })
      return { user: { uid: user.uid, isAnonymous: false } }
    },
    signInWithCredential: async (authArg, credential) => {
      calls.signInWithCredential.push({ authArg, credential })
      return { user: { uid: 'target-uid', isAnonymous: false } }
    },
    deleteUser: async user => {
      calls.deleteUser.push(user)
    },
    createEmailCredential: (email, password) => ({
      providerId: 'password',
      email,
      password,
    }),
    loadMergeHelper: async () => {
      calls.loadMergeHelper += 1
      return mergeAnonymousUserData
    },
    navigate: url => {
      calls.navigate.push(url)
    },
    ...overrides,
  })

  const triggerAuthState = user => {
    authInstance.currentUser = user
    authCallback(user)
  }

  const submitForm = form => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  }

  const teardown = () => {
    cleanup()
    dom.window.close()
  }

  return {
    document,
    authInstance,
    calls,
    triggerAuthState,
    submitForm,
    teardown,
    isUnsubscribed: () => unsubscribed,
  }
}

test('shows loading state until auth resolves, then shows form for signed-out or anonymous users and greeting for signed-in users', () => {
  const h = setupHarness()
  try {
    assert.equal(h.authInstance.languageCode, 'ru')

    const status = h.document.querySelector('[data-login-status]')
    const panel = h.document.querySelector('[data-login-panel]')
    assert.equal(status.hidden, false)
    assert.equal(status.textContent, 'Загрузка...')
    assert.equal(panel.hidden, true)

    // Signed-out user -> form visible, status hidden
    h.triggerAuthState(null)
    assert.equal(status.hidden, true)
    assert.equal(panel.hidden, false)

    // Anonymous user -> form stays visible
    h.triggerAuthState({ uid: 'anon-1', isAnonymous: true })
    assert.equal(status.hidden, true)
    assert.equal(panel.hidden, false)

    // Authenticated non-anonymous user -> greeting in role="status", form hidden
    h.triggerAuthState({
      uid: 'user-1',
      email: 'organizer@moscowjs.org',
      isAnonymous: false,
    })
    assert.equal(panel.hidden, true)
    assert.equal(status.hidden, false)
    assert.equal(status.textContent, 'Привет, organizer@moscowjs.org')
  } finally {
    h.teardown()
    assert.equal(h.isUnsubscribed(), true)
  }
})

test('supports email sign-in, account creation, and redirects to /', async () => {
  const h = setupHarness()
  try {
    h.triggerAuthState(null)

    const form = h.document.querySelector('[data-login-form]')
    const emailInput = h.document.querySelector('[data-login-email]')
    const passwordInput = h.document.querySelector('[data-login-password]')

    emailInput.value = '  user@moscowjs.org  '
    passwordInput.value = 'secret123'
    h.submitForm(form)
    await flush()

    assert.equal(h.calls.signInWithEmailAndPassword.length, 1)
    assert.equal(
      h.calls.signInWithEmailAndPassword[0].email,
      'user@moscowjs.org'
    )
    assert.equal(h.calls.signInWithEmailAndPassword[0].password, 'secret123')
    assert.deepEqual(h.calls.navigate, ['/'])

    // Switch to register mode (focus must remain on the mode button, not move to emailInput)
    const registerBtn = h.document.querySelector('[data-mode-btn="register"]')
    registerBtn.focus()
    registerBtn.click()
    assert.equal(registerBtn.getAttribute('aria-pressed'), 'true')
    assert.equal(passwordInput.getAttribute('autocomplete'), 'new-password')
    assert.equal(h.document.activeElement, registerBtn)

    emailInput.value = 'new@moscowjs.org'
    passwordInput.value = 'newpass123'
    h.submitForm(form)
    await flush()

    assert.equal(h.calls.createUserWithEmailAndPassword.length, 1)
    assert.equal(
      h.calls.createUserWithEmailAndPassword[0].email,
      'new@moscowjs.org'
    )
    assert.deepEqual(h.calls.navigate, ['/', '/'])
  } finally {
    h.teardown()
  }
})

test('supports password reset with languageCode = "ru", displays Russian status confirmation, and restores focus on close', async () => {
  const h = setupHarness()
  try {
    h.triggerAuthState(null)

    const loginForm = h.document.querySelector('[data-login-form]')
    const emailInput = h.document.querySelector('[data-login-email]')
    const openReset = h.document.querySelector('[data-open-reset]')
    const closeReset = h.document.querySelector('[data-close-reset]')
    const resetForm = h.document.querySelector('[data-reset-form]')
    const resetEmail = h.document.querySelector('[data-reset-email]')
    const feedback = h.document.querySelector('[data-login-feedback]')

    assert.equal(feedback.hasAttribute('hidden'), false)

    openReset.click()
    assert.equal(resetForm.hidden, false)
    assert.equal(h.document.activeElement, resetEmail)

    resetEmail.value = 'forgot@moscowjs.org'
    h.submitForm(resetForm)
    await flush()

    assert.equal(h.calls.sendPasswordResetEmail.length, 1)
    assert.deepEqual(h.calls.sendPasswordResetEmail[0], {
      languageCode: 'ru',
      email: 'forgot@moscowjs.org',
    })
    assert.equal(feedback.hasAttribute('hidden'), false)
    assert.equal(feedback.hidden, false)
    assert.match(feedback.textContent, /forgot@moscowjs\.org/)

    closeReset.focus()
    closeReset.click()
    assert.equal(resetForm.hidden, true)
    assert.equal(loginForm.hidden, false)
    assert.equal(h.document.activeElement, emailInput)
    assert.equal(feedback.hasAttribute('hidden'), false)
    assert.equal(feedback.textContent, '')
  } finally {
    h.teardown()
  }
})

test('supports guest sign-in via signInAnonymously and redirects to /', async () => {
  const h = setupHarness()
  try {
    h.triggerAuthState(null)

    const guestBtn = h.document.querySelector('[data-guest-signin]')
    guestBtn.click()
    await flush()

    assert.equal(h.calls.signInAnonymously.length, 1)
    assert.deepEqual(h.calls.navigate, ['/'])
  } finally {
    h.teardown()
  }
})

test('upgrades anonymous user via linkWithCredential without loading merge helper when no conflict occurs', async () => {
  const h = setupHarness()
  try {
    const anonUser = { uid: 'anon-123', isAnonymous: true }
    h.triggerAuthState(anonUser)

    const form = h.document.querySelector('[data-login-form]')
    h.document.querySelector('[data-login-email]').value =
      'upgrade@moscowjs.org'
    h.document.querySelector('[data-login-password]').value = 'password123'
    h.submitForm(form)
    await flush()

    assert.equal(h.calls.linkWithCredential.length, 1)
    assert.equal(h.calls.linkWithCredential[0].user, anonUser)
    assert.equal(h.calls.loadMergeHelper, 0)
    assert.deepEqual(h.calls.navigate, ['/'])
  } finally {
    h.teardown()
  }
})

for (const conflictCode of [
  'auth/credential-already-in-use',
  'auth/email-already-in-use',
]) {
  test(`recovers from anonymous upgrade merge conflict (${conflictCode}) by lazy-loading firebase/database, copying user data, deleting anonymous user, and redirecting`, async () => {
    dbState.dataByPath = {
      'users/anon-conflict-uid': { votes: { q1: true }, role: 'attendee' },
    }
    dbState.getCalls = []
    dbState.setCalls = []

    const h = setupHarness({
      linkWithCredential: async () => {
        const err = new Error('Conflict')
        err.code = conflictCode
        throw err
      },
    })

    try {
      const anonUser = { uid: 'anon-conflict-uid', isAnonymous: true }
      h.triggerAuthState(anonUser)

      const form = h.document.querySelector('[data-login-form]')
      h.document.querySelector('[data-login-email]').value =
        'existing@moscowjs.org'
      h.document.querySelector('[data-login-password]').value = 'password123'
      h.submitForm(form)
      await flush()

      assert.equal(h.calls.loadMergeHelper, 1)
      assert.deepEqual(dbState.getCalls, ['users/anon-conflict-uid'])
      assert.equal(h.calls.signInWithCredential.length, 1)
      assert.deepEqual(dbState.setCalls, [
        {
          path: 'users/target-uid',
          value: { votes: { q1: true }, role: 'attendee' },
        },
      ])
      assert.equal(h.calls.deleteUser.length, 1)
      assert.equal(h.calls.deleteUser[0], anonUser)
      assert.deepEqual(h.calls.navigate, ['/'])
    } finally {
      h.teardown()
    }
  })
}

test('skips writing null RTDB data during merge conflict when anonymous user has no saved data', async () => {
  dbState.dataByPath = {}
  dbState.getCalls = []
  dbState.setCalls = []

  const h = setupHarness({
    linkWithCredential: async () => {
      const err = new Error('Conflict')
      err.code = 'auth/credential-already-in-use'
      throw err
    },
  })

  try {
    const anonUser = { uid: 'anon-empty-uid', isAnonymous: true }
    h.triggerAuthState(anonUser)

    const form = h.document.querySelector('[data-login-form]')
    h.document.querySelector('[data-login-email]').value =
      'existing@moscowjs.org'
    h.document.querySelector('[data-login-password]').value = 'password123'
    h.submitForm(form)
    await flush()

    assert.deepEqual(dbState.getCalls, ['users/anon-empty-uid'])
    assert.deepEqual(dbState.setCalls, [])
    assert.equal(h.calls.deleteUser.length, 1)
    assert.deepEqual(h.calls.navigate, ['/'])
  } finally {
    h.teardown()
  }
})

test('announces validation and Firebase errors in role="alert" and toggles password visibility accessibly', async () => {
  const h = setupHarness({
    signInWithEmailAndPassword: async () => {
      const err = new Error('Wrong password')
      err.code = 'auth/wrong-password'
      throw err
    },
  })

  try {
    h.triggerAuthState(null)

    const form = h.document.querySelector('[data-login-form]')
    const emailInput = h.document.querySelector('[data-login-email]')
    const passwordInput = h.document.querySelector('[data-login-password]')
    const toggleBtn = h.document.querySelector('[data-password-toggle]')
    const errorEl = h.document.querySelector('[data-login-error]')

    // Password toggle
    assert.equal(passwordInput.type, 'password')
    assert.equal(toggleBtn.hasAttribute('aria-pressed'), false)
    assert.equal(toggleBtn.getAttribute('aria-label'), 'Показать пароль')
    assert.equal(toggleBtn.textContent.trim(), 'Показать')
    toggleBtn.click()
    assert.equal(passwordInput.type, 'text')
    assert.equal(toggleBtn.hasAttribute('aria-pressed'), false)
    assert.equal(toggleBtn.getAttribute('aria-label'), 'Скрыть пароль')
    assert.equal(toggleBtn.textContent.trim(), 'Скрыть')
    toggleBtn.click()
    assert.equal(passwordInput.type, 'password')
    assert.equal(toggleBtn.hasAttribute('aria-pressed'), false)
    assert.equal(toggleBtn.getAttribute('aria-label'), 'Показать пароль')
    assert.equal(toggleBtn.textContent.trim(), 'Показать')

    // Validation error on invalid email
    assert.equal(errorEl.hasAttribute('hidden'), false)
    emailInput.value = 'not-an-email'
    passwordInput.value = '123456'
    h.submitForm(form)
    await flush()
    assert.equal(errorEl.hasAttribute('hidden'), false)
    assert.equal(errorEl.hidden, false)
    assert.equal(errorEl.getAttribute('role'), 'alert')
    assert.match(errorEl.textContent, /корректный адрес электронной почты/i)
    assert.equal(emailInput.getAttribute('aria-invalid'), 'true')
    assert.equal(emailInput.getAttribute('aria-describedby'), 'login-error')
    assert.equal(h.document.activeElement, emailInput)

    // Firebase error announced in role="alert" and prior field error cleared
    emailInput.value = 'user@moscowjs.org'
    passwordInput.value = 'wrongpass'
    h.submitForm(form)
    await flush()
    assert.equal(errorEl.hasAttribute('hidden'), false)
    assert.equal(errorEl.hidden, false)
    assert.equal(errorEl.textContent, 'Неверный пароль.')
    assert.equal(emailInput.hasAttribute('aria-invalid'), false)
    assert.equal(emailInput.hasAttribute('aria-describedby'), false)
    assert.deepEqual(h.calls.navigate, [])
  } finally {
    h.teardown()
  }
})
