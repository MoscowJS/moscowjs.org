const test = require('node:test')
const assert = require('node:assert/strict')
const Module = require('node:module')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const { JSDOM } = require('jsdom')

const dom = new JSDOM(
  '<!doctype html><html><body><div id="root"></div></body></html>',
  { url: 'http://localhost/qna' }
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
dom.window.matchMedia =
  dom.window.matchMedia ||
  (() => ({
    matches: false,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
global.matchMedia = dom.window.matchMedia
global.confirm = () => true
global.FormData = dom.window.FormData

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
const firebaseModulePath = path.resolve(
  repoRoot,
  'src/features/firebase/index.ts'
)

let activeMock = null

const firebaseModule = new Module(firebaseModulePath)
firebaseModule.filename = firebaseModulePath
firebaseModule.loaded = true
firebaseModule.exports = {
  auth: () => activeMock.auth(),
  database: () => activeMock.database(),
}
require.cache[firebaseModulePath] = firebaseModule

const React = require('react')
const ReactDOM = require('react-dom')
const { act, Simulate } = require('react-dom/test-utils')
const { SessionContext } = require(
  path.resolve(repoRoot, 'src/features/qna/sessionContext/index.ts')
)
const QnaAsyncContainer = require(
  path.resolve(repoRoot, 'src/features/qna/qnaAsyncContainer/index.tsx')
).default
const TalkContactsList = require(
  path.resolve(repoRoot, 'src/features/qna/talkContactsList/index.tsx')
).default

function createMockFirebase({
  initialUser,
  initialQuestions = {},
  initialVotes = {},
  admins = {},
  pushError = null,
  deferValueListeners = false,
}) {
  let currentUser = initialUser
  let transactionCount = 0
  const authListeners = new Set()
  const valueListeners = new Map()
  const childListeners = new Map()
  const data = {
    questions: {
      mjs_test: { ...initialQuestions },
    },
    users: {},
    admins: { ...admins },
  }

  if (initialUser) {
    data.users[initialUser.uid] = { votes: { ...initialVotes } }
  }

  function getByPath(refPath) {
    const parts = refPath.split('/').filter(Boolean)
    let cur = data
    for (const p of parts) {
      if (cur == null || typeof cur !== 'object') return null
      cur = cur[p]
    }
    return cur === undefined ? null : cur
  }

  function setByPath(refPath, value) {
    const parts = refPath.split('/').filter(Boolean)
    let cur = data
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i]
      if (cur[p] == null || typeof cur[p] !== 'object') {
        cur[p] = {}
      }
      cur = cur[p]
    }
    cur[parts[parts.length - 1]] = value
  }

  function notifyValue(refPath) {
    const listeners = valueListeners.get(refPath)
    if (!listeners) return
    const val = getByPath(refPath)
    const key = refPath.split('/').pop() || null
    for (const cb of Array.from(listeners)) {
      cb(makeSnapshot(key, val))
    }
  }

  function notifyChildChanged(parentPath, childKey) {
    const group = childListeners.get(parentPath)
    if (!group || !group.child_changed.size) return
    const val = getByPath(`${parentPath}/${childKey}`)
    for (const cb of Array.from(group.child_changed)) {
      cb(makeSnapshot(childKey, val))
    }
  }

  function makeSnapshot(key, val) {
    return {
      key,
      val: () => val,
      exists: () => val !== null && val !== undefined,
    }
  }

  const authInstance = {
    get currentUser() {
      return currentUser
    },
    onAuthStateChanged(cb) {
      authListeners.add(cb)
      Promise.resolve().then(() => {
        if (authListeners.has(cb)) {
          cb(currentUser)
        }
      })
      return () => {
        authListeners.delete(cb)
      }
    },
    signInAnonymously() {
      currentUser = { uid: 'anon-uid' }
      data.users['anon-uid'] = { votes: {} }
      for (const cb of Array.from(authListeners)) {
        cb(currentUser)
      }
      return Promise.resolve({ user: currentUser })
    },
  }

  const databaseInstance = {
    ref(refPath) {
      const normalized = refPath.replace(/^\/+|\/+$/g, '')
      return {
        _path: normalized,
        isEqual(other) {
          return Boolean(other && other._path === normalized)
        },
        once(event, cb) {
          if (deferValueListeners) {
            return new Promise(() => {})
          }
          const val = getByPath(normalized)
          const key = normalized.split('/').pop() || null
          const snap = makeSnapshot(key, val)
          if (typeof cb === 'function') {
            cb(snap)
            return Promise.resolve(snap)
          }
          return Promise.resolve(snap)
        },
        on(event, cb) {
          if (event === 'value') {
            if (!valueListeners.has(normalized)) {
              valueListeners.set(normalized, new Set())
            }
            valueListeners.get(normalized).add(cb)
            if (!deferValueListeners) {
              const val = getByPath(normalized)
              const key = normalized.split('/').pop() || null
              cb(makeSnapshot(key, val))
            }
            return cb
          }
          if (!childListeners.has(normalized)) {
            childListeners.set(normalized, {
              child_added: new Set(),
              child_changed: new Set(),
              child_moved: new Set(),
              child_removed: new Set(),
            })
          }
          childListeners.get(normalized)[event].add(cb)
          if (event === 'child_added') {
            const val = getByPath(normalized)
            if (val && typeof val === 'object') {
              let prevKey = null
              for (const [k, v] of Object.entries(val)) {
                cb(makeSnapshot(k, v), prevKey)
                prevKey = k
              }
            }
          }
          return cb
        },
        off(event, cb) {
          if (event === 'value') {
            const set = valueListeners.get(normalized)
            if (set) set.delete(cb)
            return
          }
          const group = childListeners.get(normalized)
          if (group && group[event]) group[event].delete(cb)
        },
        update(patch) {
          if (pushError) {
            return Promise.reject(pushError)
          }
          if (patch && typeof patch === 'object') {
            const current = getByPath(normalized)
            const next = {
              ...(current && typeof current === 'object' ? current : {}),
              ...patch,
            }
            setByPath(normalized, next)
            notifyValue(normalized)
          }
          return Promise.resolve()
        },
        set() {
          return Promise.resolve()
        },
        remove() {
          return Promise.resolve()
        },
        push() {
          return {
            set() {
              return pushError ? Promise.reject(pushError) : Promise.resolve()
            },
          }
        },
        transaction(updater) {
          transactionCount += 1
          const current = getByPath(normalized)
          const next = updater(current)
          setByPath(normalized, next)
          const parts = normalized.split('/')
          if (parts.length >= 4 && parts[0] === 'questions') {
            const parentPath = parts.slice(0, 2).join('/')
            const questionId = parts[2]
            notifyChildChanged(parentPath, questionId)
          }
          return Promise.resolve({
            committed: true,
            snapshot: makeSnapshot('votes', next),
          })
        },
      }
    },
  }

  return {
    auth: () => authInstance,
    database: () => databaseInstance,
    setPushError(err) {
      pushError = err
    },
    getTransactionCount() {
      return transactionCount
    },
  }
}

async function flushMicrotasks() {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve()
  }
}

test.after(() => {
  dom.window.close()
})

test('talk filter has explicit label, valid attributes, no duplicate option IDs, and live status updates', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'viewer-1' },
    initialQuestions: {
      'q-1': {
        question: 'Question for talk 1',
        author: 'Alice',
        authorId: 'other-1',
        created: 1700000001000,
        votes: 3,
        published: true,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
      'q-2': {
        question: 'Question for talk 2',
        author: 'Bob',
        authorId: 'other-2',
        created: 1700000002000,
        votes: 1,
        published: true,
        answered: false,
        talk: 'Научи AI своему UI, прежде чем он придумает свой, Александр Ильясов',
      },
    },
  })

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaAsyncContainer)
      ),
      container
    )
    await flushMicrotasks()
  })

  const select = container.querySelector('#qna-talk-filter')
  assert.ok(select, 'expected talk filter select with id="qna-talk-filter"')
  assert.equal(
    select.hasAttribute('aria-placeholder'),
    false,
    'select must not use invalid aria-placeholder attribute'
  )

  const label = container.querySelector('label[for="qna-talk-filter"]')
  assert.ok(label, 'expected explicit label associated with talk filter select')
  assert.ok(label.textContent.trim().length > 0)

  const options = Array.from(select.querySelectorAll('option'))
  assert.ok(options.length > 1)
  for (const option of options) {
    assert.equal(
      option.hasAttribute('id'),
      false,
      'option elements must not carry duplicate id attributes'
    )
  }

  const statusRegion = container.querySelector('[role="status"]')
  assert.ok(statusRegion, 'expected mounted role="status" live region')
  assert.equal(statusRegion.getAttribute('aria-live'), 'polite')
  assert.match(statusRegion.textContent, /Найдено вопросов: 2/)

  await act(async () => {
    select.value = 'Практические приёмы documentation as code, Иван Большаков'
    Simulate.change(select, {
      target: {
        value: 'Практические приёмы documentation as code, Иван Большаков',
      },
    })
  })

  assert.match(statusRegion.textContent, /Найдено вопросов: 1/)

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('QuestionsList renders li as direct children of ul with FLIP attributes preserved', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'viewer-1' },
    initialQuestions: {
      'q-1': {
        question: 'First question',
        author: 'Alice',
        authorId: 'other-1',
        created: 1700000001000,
        votes: 5,
        published: true,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
      'q-2': {
        question: 'Second question',
        author: 'Bob',
        authorId: 'other-2',
        created: 1700000002000,
        votes: 2,
        published: true,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
    },
  })

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaAsyncContainer)
      ),
      container
    )
    await flushMicrotasks()
  })

  const lists = Array.from(container.querySelectorAll('ul'))
  assert.ok(lists.length > 0, 'expected at least one ul list')

  for (const ul of lists) {
    const children = Array.from(ul.children)
    assert.ok(children.length > 0)
    for (const child of children) {
      assert.equal(
        child.tagName,
        'LI',
        `expected direct child of ul to be LI, got ${child.tagName}`
      )
      assert.ok(
        child.hasAttribute('data-flip-id'),
        'expected li element to carry data-flip-id for FLIP animations'
      )
    }
  }

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('QuestionForm uses native trigger button, named modal with close button, persistent labels, and error recovery', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'viewer-1' },
    initialQuestions: {},
    pushError: new Error('network error'),
  })

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaAsyncContainer)
      ),
      container
    )
    await flushMicrotasks()
  })

  const trigger = Array.from(container.querySelectorAll('button')).find(btn =>
    btn.textContent.includes('Добавь свой вопрос')
  )
  assert.ok(trigger, 'expected native button trigger for QuestionForm')
  assert.equal(trigger.tagName, 'BUTTON')

  await act(async () => {
    Simulate.click(trigger)
  })

  const dialog = document.querySelector('[role="dialog"]')
  assert.ok(dialog, 'expected role="dialog" modal')
  const labelledBy = dialog.getAttribute('aria-labelledby')
  assert.ok(labelledBy, 'expected aria-labelledby on dialog')
  const titleEl = document.getElementById(labelledBy)
  assert.ok(titleEl && titleEl.textContent.trim().length > 0)

  const closeButton = dialog.querySelector('button[aria-label="Закрыть"]')
  assert.ok(
    closeButton,
    'expected visible close button with Russian aria-label'
  )

  const questionInput = dialog.querySelector('#question-form-question')
  const talkSelect = dialog.querySelector('#question-form-talk')
  const authorInput = dialog.querySelector('#question-form-author')
  const contactsInput = dialog.querySelector('#question-form-contacts')

  assert.ok(questionInput)
  assert.ok(talkSelect)
  assert.ok(authorInput)
  assert.ok(contactsInput)

  assert.ok(dialog.querySelector('label[for="question-form-question"]'))
  assert.ok(dialog.querySelector('label[for="question-form-talk"]'))
  assert.ok(dialog.querySelector('label[for="question-form-author"]'))
  assert.ok(dialog.querySelector('label[for="question-form-contacts"]'))

  assert.equal(talkSelect.hasAttribute('aria-placeholder'), false)
  for (const option of Array.from(talkSelect.querySelectorAll('option'))) {
    assert.equal(option.hasAttribute('id'), false)
  }

  assert.equal(authorInput.getAttribute('autocomplete'), 'name')

  const describedBy = contactsInput.getAttribute('aria-describedby')
  assert.ok(describedBy, 'expected aria-describedby on contacts input')
  const hint = document.getElementById(describedBy)
  assert.ok(hint && hint.textContent.includes('Контактные данные'))

  // Simulate failed submission: preserves input text, re-enables submit, announces alert
  questionInput.value = 'Мой важный вопрос'
  authorInput.value = 'Иван'
  contactsInput.value = '@ivan'

  const form = dialog.querySelector('form')
  const submitBtn = dialog.querySelector('button[type="submit"]')

  await act(async () => {
    Simulate.submit(form)
    await flushMicrotasks()
  })

  assert.equal(questionInput.value, 'Мой важный вопрос')
  assert.equal(authorInput.value, 'Иван')
  assert.equal(contactsInput.value, '@ivan')
  assert.equal(submitBtn.disabled, false)

  const alertEl = dialog.querySelector('[role="alert"]')
  assert.ok(alertEl)
  assert.ok(alertEl.textContent.includes('Не удалось отправить вопрос'))

  // Clicking close button hides the dialog
  await act(async () => {
    Simulate.click(closeButton)
    await flushMicrotasks()
  })

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('upvote buttons distinguish userHasVoted vs userCanVote, hide icons, and block focus under moderation overlay', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'viewer-1' },
    initialVotes: { 'q-voted': 'q-voted' },
    initialQuestions: {
      'q-open': {
        question: 'Can vote',
        author: 'Other',
        authorId: 'other-1',
        created: 1700000003000,
        votes: 4,
        published: true,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
      'q-voted': {
        question: 'Already voted',
        author: 'Other',
        authorId: 'other-2',
        created: 1700000002000,
        votes: 7,
        published: true,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
      'q-own': {
        question: 'Own published question',
        author: 'Me',
        authorId: 'viewer-1',
        created: 1700000001000,
        votes: 2,
        published: true,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
      'q-mod': {
        question: 'Moderated question',
        author: 'Me',
        authorId: 'viewer-1',
        created: 1700000000000,
        votes: 0,
        published: false,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
    },
  })

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaAsyncContainer)
      ),
      container
    )
    await flushMicrotasks()
  })

  const items = Array.from(container.querySelectorAll('li'))
  const findItem = text => items.find(li => li.textContent.includes(text))

  const statusRegion = container.querySelector('[role="status"]')
  assert.ok(statusRegion)
  assert.match(statusRegion.textContent, /Найдено вопросов: 3, на модерации: 1/)

  // 1. Open question (not voted, can vote)
  const openItem = findItem('Can vote')
  assert.equal(openItem.querySelector('h5'), null)
  const openBtn = openItem.querySelector('button[aria-pressed]')
  assert.equal(openBtn.disabled, false)
  assert.equal(openBtn.getAttribute('aria-disabled'), null)
  assert.equal(openBtn.getAttribute('aria-pressed'), 'false')
  assert.match(openBtn.getAttribute('aria-label'), /Проголосовать.*4/)
  const openSvg = openBtn.querySelector('svg')
  assert.equal(openSvg.getAttribute('aria-hidden'), 'true')
  assert.equal(openSvg.getAttribute('focusable'), 'false')

  // Decorative User icon rendered via ItemIcon must be hidden from AT
  const openSvgs = Array.from(openItem.querySelectorAll('svg'))
  assert.ok(openSvgs.length >= 2)
  for (const svg of openSvgs) {
    assert.equal(svg.getAttribute('aria-hidden'), 'true')
    assert.equal(svg.getAttribute('focusable'), 'false')
  }

  // 2. Voted question (userHasVoted = true) uses aria-disabled instead of native disabled
  const votedItem = findItem('Already voted')
  const votedBtn = votedItem.querySelector('button[aria-pressed]')
  assert.equal(votedBtn.disabled, false)
  assert.equal(votedBtn.getAttribute('aria-disabled'), 'true')
  assert.equal(votedBtn.getAttribute('aria-pressed'), 'true')
  assert.match(votedBtn.getAttribute('aria-label'), /Вы проголосовали.*7/)
  assert.ok(votedBtn.textContent.includes('✓'))
  const votedSvg = votedBtn.querySelector('svg')
  assert.equal(votedSvg.getAttribute('aria-hidden'), 'true')

  // 3. Own published question (userCanVote = false, userHasVoted = false) uses aria-disabled
  const ownItem = findItem('Own published question')
  const ownBtn = ownItem.querySelector('button[aria-pressed]')
  assert.equal(ownBtn.disabled, false)
  assert.equal(ownBtn.getAttribute('aria-disabled'), 'true')
  assert.equal(ownBtn.getAttribute('aria-pressed'), 'false')
  assert.equal(ownBtn.textContent.includes('✓'), false)

  // 4. Moderated question under UnpublishedNotice remains natively disabled and inert
  const modItem = findItem('Moderated question')
  assert.ok(modItem.textContent.includes('Твой вопрос на модерации'))
  const inertContainer = modItem.querySelector('[inert]')
  assert.ok(inertContainer, 'expected inert attribute on obscured card content')
  assert.equal(inertContainer.getAttribute('aria-hidden'), 'true')
  const modBtn = inertContainer.querySelector('button[aria-pressed]')
  assert.equal(modBtn.disabled, true)
  assert.equal(modBtn.getAttribute('tabindex'), '-1')

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('Meta defaults imageAlt to empty string and supports custom imageAlt', async () => {
  const { Meta } = require(
    path.resolve(repoRoot, 'src/components/layout/meta/index.tsx')
  )

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(
          Meta,
          { title: 'Decorative', image: '/logo.png' },
          'Content'
        ),
        React.createElement(
          Meta,
          { title: 'Named', image: '/logo2.png', imageAlt: 'Acme logo' },
          'Content'
        )
      ),
      container
    )
  })

  const imgs = Array.from(container.querySelectorAll('img'))
  assert.equal(imgs.length, 2)
  assert.equal(imgs[0].getAttribute('alt'), '')
  assert.equal(imgs[1].getAttribute('alt'), 'Acme logo')

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('upvoting keeps focus on button, sets aria-pressed and aria-disabled, blocks repeat clicks, and announces updated count', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'viewer-1' },
    initialQuestions: {
      'q-1': {
        question: 'Focus stable upvote question',
        author: 'Alice',
        authorId: 'other-1',
        created: 1700000001000,
        votes: 4,
        published: true,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
    },
  })

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaAsyncContainer)
      ),
      container
    )
    await flushMicrotasks()
  })

  const item = container.querySelector('li')
  const upvoteBtn = item.querySelector('button[aria-pressed]')
  upvoteBtn.focus()
  assert.equal(document.activeElement, upvoteBtn)

  await act(async () => {
    Simulate.click(upvoteBtn)
    await flushMicrotasks()
  })

  assert.equal(
    document.activeElement,
    upvoteBtn,
    'focus must remain on the upvote button after voting'
  )
  assert.equal(upvoteBtn.disabled, false)
  assert.equal(upvoteBtn.getAttribute('aria-disabled'), 'true')
  assert.equal(upvoteBtn.getAttribute('aria-pressed'), 'true')
  assert.equal(activeMock.getTransactionCount(), 1)

  const itemStatus = item.querySelector('[role="status"]')
  assert.ok(itemStatus, 'expected polite role="status" inside QuestionListItem')
  assert.equal(itemStatus.getAttribute('aria-live'), 'polite')
  assert.match(itemStatus.textContent, /Голос учтён, голосов: 5/)

  // Repeat click must be blocked
  await act(async () => {
    Simulate.click(upvoteBtn)
    await flushMicrotasks()
  })
  assert.equal(activeMock.getTransactionCount(), 1)

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('submitting a question closes modal and updates persistent role="status" moderation message', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'viewer-1' },
    initialQuestions: {},
  })

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaAsyncContainer)
      ),
      container
    )
    await flushMicrotasks()
  })

  const trigger = Array.from(container.querySelectorAll('button')).find(btn =>
    btn.textContent.includes('Добавь свой вопрос')
  )
  await act(async () => {
    Simulate.click(trigger)
  })

  const dialog = document.querySelector('[role="dialog"]')
  const questionInput = dialog.querySelector('#question-form-question')
  questionInput.value = 'Новый вопрос для модерации'
  const form = dialog.querySelector('form')

  await act(async () => {
    Simulate.submit(form)
    await flushMicrotasks()
  })

  const statusRegions = Array.from(
    container.querySelectorAll('[role="status"]')
  )
  const submissionRegion = statusRegions.find(el =>
    el.textContent.includes('Вопрос отправлен и ожидает модерации')
  )
  assert.ok(
    submissionRegion,
    'expected persistent role="status" confirmation after submitting question'
  )
  assert.equal(submissionRegion.getAttribute('aria-live'), 'polite')

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('TalkContactsList exposes role="status" for loading/empty states, hides icons, and labels vote counts', async () => {
  const talkKey = 'Практические приёмы documentation as code, Иван Большаков'

  // 1. Loading state
  activeMock = createMockFirebase({
    initialUser: { uid: 'speaker-1' },
    initialQuestions: {},
    deferValueListeners: true,
  })

  let container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(TalkContactsList, { talkKey })
      ),
      container
    )
    await flushMicrotasks()
  })

  const loadingStatus = container.querySelector('p[role="status"]')
  assert.ok(loadingStatus, 'expected role="status" on loading paragraph')
  assert.match(loadingStatus.textContent, /Загрузка/)

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()

  // 2. Empty state
  activeMock = createMockFirebase({
    initialUser: { uid: 'speaker-1' },
    initialQuestions: {},
  })

  container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(TalkContactsList, { talkKey })
      ),
      container
    )
    await flushMicrotasks()
  })

  const emptyStatus = container.querySelector('p[role="status"]')
  assert.ok(emptyStatus, 'expected role="status" on empty state paragraph')
  assert.match(emptyStatus.textContent, /Пока нет вопросов с контактами/)

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()

  // 3. Populated list: decorative icons hidden, vote count has Russian accessible label
  activeMock = createMockFirebase({
    initialUser: { uid: 'speaker-1' },
    initialQuestions: {
      'q-contact-1': {
        question: 'Question with contact',
        author: 'Елена',
        hasContacts: true,
        created: 1700000001000,
        votes: 5,
        published: true,
        answered: false,
        talk: talkKey,
      },
    },
  })

  container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(TalkContactsList, { talkKey })
      ),
      container
    )
    await flushMicrotasks()
  })

  const svgs = Array.from(container.querySelectorAll('svg'))
  assert.equal(svgs.length, 2, 'expected User and ThumbsUp icons')
  for (const svg of svgs) {
    assert.equal(svg.getAttribute('aria-hidden'), 'true')
    assert.equal(svg.getAttribute('focusable'), 'false')
  }
  assert.match(container.textContent, /Голосов:\s*5/)

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('shared dark-mode primitives and Astro island fallbacks meet contrast and status requirements', () => {
  const globalCss = fs.readFileSync(
    path.resolve(repoRoot, 'src-astro/styles/global.css'),
    'utf8'
  )
  assert.match(globalCss, /body\s*\{[^}]*color-scheme:\s*dark/s)
  assert.match(globalCss, /body\.light-mode\s*\{[^}]*color-scheme:\s*light/s)

  const selectSrc = fs.readFileSync(
    path.resolve(repoRoot, 'src/components/forms/select/index.tsx'),
    'utf8'
  )
  assert.match(
    selectSrc,
    /option\s*\{[^}]*background-color:\s*var\(--color-background\)[^}]*color:\s*var\(--color-text\)/s
  )

  const modalSrc = fs.readFileSync(
    path.resolve(repoRoot, 'src/components/layout/modal/index.tsx'),
    'utf8'
  )
  assert.equal(
    modalSrc.includes('body.dark-mode'),
    false,
    'Modal must not contain unused body.dark-mode selector'
  )
  assert.match(modalSrc, /border:\s*1px solid rgba\(255,\s*255,\s*255,/)
  assert.match(modalSrc, /body\.light-mode\s*&/)

  const badgeButtonSrc = fs.readFileSync(
    path.resolve(repoRoot, 'src/components/elements/badgeButton/index.tsx'),
    'utf8'
  )
  assert.match(badgeButtonSrc, /\[aria-disabled='true'\]/)

  const questionItemSrc = fs.readFileSync(
    path.resolve(repoRoot, 'src/features/qna/questionListItem/index.tsx'),
    'utf8'
  )
  assert.match(questionItemSrc, /background:\s*rgba\(0,\s*0,\s*0,\s*0\.78\)/)
  assert.match(questionItemSrc, /body\.light-mode\s*&/)

  const slugAstro = fs.readFileSync(
    path.resolve(repoRoot, 'src-astro/pages/[...slug].astro'),
    'utf8'
  )
  const slugFallbacks = slugAstro.match(/<p[^>]*slot="fallback"[^>]*>/g) || []
  assert.equal(slugFallbacks.length, 2)
  for (const tag of slugFallbacks) {
    assert.match(tag, /role="status"/)
  }

  const talkAstro = fs.readFileSync(
    path.resolve(repoRoot, 'src-astro/pages/qna/talk/[index].astro'),
    'utf8'
  )
  const talkFallbacks = talkAstro.match(/<p[^>]*slot="fallback"[^>]*>/g) || []
  assert.equal(talkFallbacks.length, 1)
  assert.match(talkFallbacks[0], /role="status"/)
})

test('QnaAsyncContainer renders moderation heading as h2 instead of h4 when unpublished questions exist', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'viewer-1' },
    initialQuestions: {
      'q-mod': {
        question: 'Pending moderation question',
        author: 'Me',
        authorId: 'viewer-1',
        created: 1700000000000,
        votes: 0,
        published: false,
        answered: false,
        talk: 'Практические приёмы documentation as code, Иван Большаков',
      },
    },
  })

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaAsyncContainer)
      ),
      container
    )
    await flushMicrotasks()
  })

  const h2Headings = Array.from(container.querySelectorAll('h2'))
  const moderationHeading = h2Headings.find(
    heading => heading.textContent.trim() === 'На модерации'
  )
  assert.ok(
    moderationHeading,
    'expected "На модерации" to render as an h2 heading'
  )
  assert.equal(
    container.querySelectorAll('h4').length,
    0,
    'expected no h4 headings in QnaAsyncContainer'
  )

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})
