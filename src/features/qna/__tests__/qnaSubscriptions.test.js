const test = require('node:test')
const assert = require('node:assert/strict')
const Module = require('node:module')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const { JSDOM } = require('jsdom')

// Set up JSDOM globals before importing React / Reakit / styled-components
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
global.confirm = () => true
global.FormData = dom.window.FormData

// Stub CSS imports and transpile TypeScript/TSX modules on the fly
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
const { act } = require('react-dom/test-utils')
const { SessionContext } = require(path.resolve(
  repoRoot,
  'src/features/qna/sessionContext/index.ts'
))
const { QnaProvider } = require(path.resolve(
  repoRoot,
  'src/features/qna/qnaContext/index.tsx'
))
const QnaAsyncContainer = require(path.resolve(
  repoRoot,
  'src/features/qna/qnaAsyncContainer/index.tsx'
)).default
const { useUpvote } = require(path.resolve(
  repoRoot,
  'src/features/qna/hooks/useUpvote.ts'
))
const { useAdd } = require(path.resolve(
  repoRoot,
  'src/features/qna/hooks/useAdd.ts'
))
const { useAdminActions } = require(path.resolve(
  repoRoot,
  'src/features/qna/hooks/useAdminActions.ts'
))

function createMockFirebase({
  initialUser,
  initialQuestions = {},
  initialVotes = {},
  admins = {},
  signInError = null,
}) {
  let currentUser = initialUser
  const authListeners = new Set()
  const valueListeners = new Map()
  const childListeners = new Map()
  const writes = []
  let voteCallbackInvocations = 0
  let signInAnonymouslyCalls = 0
  let adminReadCalls = 0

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
      signInAnonymouslyCalls++
      if (signInError) {
        return Promise.reject(signInError)
      }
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
          if (normalized.startsWith('admins/')) {
            adminReadCalls++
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
            const wrapped = snap => {
              if (/^users\/[^/]+\/votes$/.test(normalized)) {
                voteCallbackInvocations++
              }
              cb(snap)
            }
            wrapped._orig = cb
            valueListeners.get(normalized).add(wrapped)
            const val = getByPath(normalized)
            const key = normalized.split('/').pop() || null
            wrapped(makeSnapshot(key, val))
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
            if (set) {
              for (const item of set) {
                if (item === cb || item._orig === cb) {
                  set.delete(item)
                }
              }
            }
            return
          }
          const group = childListeners.get(normalized)
          if (group && group[event]) {
            group[event].delete(cb)
          }
        },
        update(payload) {
          writes.push({ op: 'update', path: normalized, payload })
          return Promise.resolve()
        },
        set(payload) {
          writes.push({ op: 'set', path: normalized, payload })
          return Promise.resolve()
        },
        remove() {
          writes.push({ op: 'remove', path: normalized })
          return Promise.resolve()
        },
        push() {
          const pushPath = `${normalized}/pushed-id`
          return {
            set(payload) {
              writes.push({ op: 'push.set', path: pushPath, payload })
              return Promise.resolve()
            },
          }
        },
        transaction(updater) {
          const current = getByPath(normalized)
          const next = updater(current)
          writes.push({
            op: 'transaction',
            path: normalized,
            from: current,
            to: next,
          })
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
    getStats() {
      let activeVoteListeners = 0
      for (const [p, set] of valueListeners.entries()) {
        if (/^users\/[^/]+\/votes$/.test(p)) {
          activeVoteListeners += set.size
        }
      }
      return {
        activeAuthListeners: authListeners.size,
        activeVoteListeners,
        voteCallbackInvocations,
        signInAnonymouslyCalls,
        adminReadCalls,
      }
    },
    emitAuthChange(nextUser, nextVotes = {}) {
      currentUser = nextUser
      if (nextUser && !data.users[nextUser.uid]) {
        data.users[nextUser.uid] = { votes: { ...nextVotes } }
      }
      for (const cb of Array.from(authListeners)) {
        cb(currentUser)
      }
    },
    emitVotesUpdate(uid, nextVotes) {
      const p = `users/${uid}/votes`
      if (!data.users[uid]) data.users[uid] = {}
      data.users[uid].votes = nextVotes
      const before = voteCallbackInvocations
      const set = valueListeners.get(p)
      if (set) {
        const snap = makeSnapshot('votes', nextVotes)
        for (const cb of Array.from(set)) {
          cb(snap)
        }
      }
      return voteCallbackInvocations - before
    },
    writes,
  }
}

function makeQuestions(count) {
  const qs = {}
  for (let i = 1; i <= count; i++) {
    qs[`q-${i}`] = {
      question: `Question ${i}`,
      author: `Author ${i}`,
      authorId: `other-user-${i}`,
      created: 1700000000000 + i * 1000,
      votes: i,
      published: true,
      answered: false,
      talk: 'Практические приёмы documentation as code, Иван Большаков',
    }
  }
  return qs
}

async function flushMicrotasks() {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

test.after(() => {
  dom.window.close()
})

for (const n of [10, 50]) {
  test(`keeps auth and votes listeners at O(1) for N=${n} questions and detaches on unmount`, async () => {
    activeMock = createMockFirebase({
      initialUser: { uid: 'viewer-1' },
      initialQuestions: makeQuestions(n),
      initialVotes: {},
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

    const rows = container.querySelectorAll('li')
    assert.equal(rows.length, n, `expected ${n} rendered QuestionListItem rows`)

    const mounted = activeMock.getStats()
    assert.equal(
      mounted.activeAuthListeners,
      1,
      `expected 1 onAuthStateChanged listener for N=${n}, got ${mounted.activeAuthListeners}`
    )
    assert.equal(
      mounted.activeVoteListeners,
      1,
      `expected 1 users/{uid}/votes listener for N=${n}, got ${mounted.activeVoteListeners}`
    )
    assert.equal(
      mounted.adminReadCalls,
      1,
      `expected 1 admins/{uid} read for N=${n}, got ${mounted.adminReadCalls}`
    )

    let voteCallbacks = 0
    await act(async () => {
      voteCallbacks = activeMock.emitVotesUpdate('viewer-1', { 'q-1': 'q-1' })
    })
    assert.equal(
      voteCallbacks,
      1,
      `expected 1 vote callback on snapshot update for N=${n}, got ${voteCallbacks}`
    )

    await act(async () => {
      ReactDOM.unmountComponentAtNode(container)
    })
    container.remove()

    const afterUnmount = activeMock.getStats()
    assert.equal(afterUnmount.activeAuthListeners, 0)
    assert.equal(afterUnmount.activeVoteListeners, 0)
  })
}

test('triggers anonymous sign-in once when unauthenticated and logs errors on failure', async () => {
  const err = new Error('auth failed')
  const errorCalls = []
  const origError = console.error
  console.error = (...args) => errorCalls.push(args)

  try {
    activeMock = createMockFirebase({
      initialUser: null,
      signInError: err,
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

    assert.equal(activeMock.getStats().signInAnonymouslyCalls, 1)
    assert.equal(errorCalls.length, 1)
    assert.equal(errorCalls[0][0], '[qna] anonymous sign-in failed')
    assert.equal(errorCalls[0][1], err)

    await act(async () => {
      ReactDOM.unmountComponentAtNode(container)
    })
    container.remove()
  } finally {
    console.error = origError
  }

  // Successful anonymous sign-in unlocks QuestionForm
  activeMock = createMockFirebase({
    initialUser: null,
    initialQuestions: makeQuestions(2),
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

  assert.equal(activeMock.getStats().signInAnonymouslyCalls, 1)
  assert.ok(
    container.textContent.includes('Добавь свой вопрос'),
    'expected QuestionForm to unlock after anonymous sign-in'
  )

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('resets isAdmin and userVotes when user changes and detaches old votes listener', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'admin-1' },
    initialQuestions: makeQuestions(2),
    initialVotes: { 'q-1': 'q-1' },
    admins: { 'admin-1': true },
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

  assert.ok(container.textContent.includes('Ура, ты админ!'))
  assert.equal(activeMock.getStats().activeVoteListeners, 1)

  await act(async () => {
    activeMock.emitAuthChange({ uid: 'viewer-2' }, {})
    await flushMicrotasks()
  })

  assert.ok(!container.textContent.includes('Ура, ты админ!'))
  assert.equal(activeMock.getStats().activeVoteListeners, 1)

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('preserves exact Firebase writes for upvote, duplicate-vote guard, add, and admin actions', async () => {
  activeMock = createMockFirebase({
    initialUser: { uid: 'admin-1' },
    initialQuestions: makeQuestions(1),
    initialVotes: {},
    admins: { 'admin-1': true },
  })

  let captured = {}
  function Harness() {
    captured.upvote = useUpvote()
    captured.add = useAdd()
    captured.admin = useAdminActions('q-1')
    return null
  }

  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        SessionContext.Provider,
        { value: 'mjs_test' },
        React.createElement(QnaProvider, null, React.createElement(Harness))
      ),
      container
    )
    await flushMicrotasks()
  })

  // 1. Upvote write + transaction
  await act(async () => {
    await captured.upvote('q-1')
  })
  assert.deepEqual(activeMock.writes[0], {
    op: 'update',
    path: 'users/admin-1/votes',
    payload: { 'q-1': 'q-1' },
  })
  assert.deepEqual(activeMock.writes[1], {
    op: 'transaction',
    path: 'questions/mjs_test/q-1/votes',
    from: 1,
    to: 2,
  })

  // 2. Duplicate-vote guard blocks second vote once snapshot reflects vote
  await act(async () => {
    activeMock.emitVotesUpdate('admin-1', { 'q-1': 'q-1' })
  })
  const writesBeforeDup = activeMock.writes.length
  await act(async () => {
    await captured.upvote('q-1')
  })
  assert.equal(activeMock.writes.length, writesBeforeDup)

  // 3. Question submission writes
  await act(async () => {
    await captured.add({
      question: 'How does context help?',
      author: 'Alice',
      contacts: '@alice',
      talk: 'Talk 1',
    })
  })
  const pushWrite = activeMock.writes.find(w => w.op === 'push.set')
  assert.equal(pushWrite.path, 'questions/mjs_test/pushed-id')
  assert.equal(pushWrite.payload.question, 'How does context help?')
  assert.equal(pushWrite.payload.author, 'Alice')
  assert.equal(pushWrite.payload.authorId, 'admin-1')
  assert.equal(pushWrite.payload.published, false)
  assert.equal(pushWrite.payload.answered, false)
  assert.equal(pushWrite.payload.talk, 'Talk 1')
  assert.equal(pushWrite.payload.hasContacts, true)
  assert.equal(typeof pushWrite.payload.created, 'number')

  const userUpdate = activeMock.writes.find(
    w => w.op === 'update' && w.path === 'users/admin-1'
  )
  assert.deepEqual(userUpdate.payload, { name: 'Alice', contacts: '@alice' })

  // 4. Admin actions: publish, setAnswered, remove
  await act(async () => {
    await captured.admin.publish()
    await captured.admin.setAnswered()
    await captured.admin.remove()
  })
  assert.deepEqual(activeMock.writes.slice(-3), [
    { op: 'set', path: 'questions/mjs_test/q-1/published', payload: true },
    { op: 'set', path: 'questions/mjs_test/q-1/answered', payload: true },
    { op: 'remove', path: 'questions/mjs_test/q-1' },
  ])

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})
