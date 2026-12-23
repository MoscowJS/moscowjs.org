const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const { JSDOM } = require('jsdom')

const dom = new JSDOM(
  '<!doctype html><html><body><div id="root"></div></body></html>',
  { url: 'http://localhost/cfp/' }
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
const React = require('react')
const ReactDOM = require('react-dom')
const { act, Simulate } = require('react-dom/test-utils')
const { CheckboxToggle, Textarea } = require(path.resolve(
  repoRoot,
  'src/components/forms/index.ts'
))
const CfpAsyncContainer = require(path.resolve(
  repoRoot,
  'src/features/cfp/index.tsx'
)).default

async function flushMicrotasks() {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve()
  }
}

test.after(() => {
  dom.window.close()
})

test('Textarea forwards id, aria-describedby, and aria-invalid to underlying textarea', async () => {
  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(Textarea, {
        id: 'test-textarea',
        name: 'notes',
        'aria-describedby': 'test-hint',
        'aria-invalid': 'true',
        rows: 4,
      }),
      container
    )
  })

  const textarea = container.querySelector('textarea#test-textarea')
  assert.ok(textarea, 'expected textarea with forwarded id')
  assert.equal(textarea.getAttribute('aria-describedby'), 'test-hint')
  assert.equal(textarea.getAttribute('aria-invalid'), 'true')
  assert.equal(textarea.getAttribute('name'), 'notes')

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('CheckboxToggle omits empty label wrapper without children and renders label wrapper with children', async () => {
  const container = document.createElement('div')
  document.body.appendChild(container)

  await act(async () => {
    ReactDOM.render(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(CheckboxToggle, {
          id: 'toggle-external',
          'aria-invalid': 'true',
          'aria-describedby': 'toggle-err',
        }),
        React.createElement(
          CheckboxToggle,
          { id: 'toggle-inline' },
          'Inline toggle label'
        )
      ),
      container
    )
  })

  const externalInput = container.querySelector('#toggle-external')
  assert.ok(externalInput)
  assert.equal(
    externalInput.closest('label'),
    null,
    'CheckboxToggle without children must not render an empty label wrapper'
  )
  assert.equal(externalInput.getAttribute('aria-invalid'), 'true')
  assert.equal(externalInput.getAttribute('aria-describedby'), 'toggle-err')
  const externalFaux = externalInput.parentElement.querySelector(
    '.checkbox-toggle-faux'
  )
  assert.ok(externalFaux)
  assert.equal(externalFaux.getAttribute('aria-hidden'), 'true')

  const inlineInput = container.querySelector('#toggle-inline')
  assert.ok(inlineInput)
  const inlineLabel = inlineInput.closest('label')
  assert.ok(
    inlineLabel,
    'CheckboxToggle with children should render a label wrapper'
  )
  assert.equal(inlineLabel.textContent.trim(), 'Inline toggle label')
  const inlineFaux = inlineLabel.querySelector('.checkbox-toggle-faux')
  assert.equal(inlineFaux.getAttribute('aria-hidden'), 'true')

  await act(async () => {
    ReactDOM.unmountComponentAtNode(container)
  })
  container.remove()
})

test('CFP form binds all labels, hints, autocomplete, legend, live regions, and consent validation', async () => {
  const container = document.createElement('div')
  document.body.appendChild(container)

  let lastFetch = null
  const origFetch = global.fetch
  global.fetch = async (url, init) => {
    lastFetch = { url, init }
    return { ok: true, json: async () => ({}) }
  }

  try {
    await act(async () => {
      ReactDOM.render(React.createElement(CfpAsyncContainer), container)
    })

    // No nested <p> tags
    assert.equal(
      container.querySelectorAll('p p').length,
      0,
      'form must not contain invalid nested <p> elements'
    )

    // Required-field legend and aria-hidden asterisks
    assert.match(container.textContent, /обязательны для заполнения/i)
    const asterisks = Array.from(container.querySelectorAll('sup'))
    assert.ok(asterisks.length >= 6)
    for (const star of asterisks) {
      assert.equal(star.getAttribute('aria-hidden'), 'true')
    }

    // All inputs/textareas/checkboxes bound to explicit labels
    for (const id of [
      'cfp-name',
      'cfp-contacts',
      'cfp-title',
      'cfp-theses',
      'cfp-message',
      'cfp-accept',
    ]) {
      const control = container.querySelector(`#${id}`)
      assert.ok(control, `expected control #${id}`)
      const label = container.querySelector(`label[for="${id}"]`)
      assert.ok(label, `expected explicit label[for="${id}"]`)
    }

    // No nested empty label around #cfp-accept
    const acceptCheckbox = container.querySelector('#cfp-accept')
    assert.equal(
      acceptCheckbox.closest('label'),
      null,
      '#cfp-accept must not be wrapped in an empty inner label'
    )

    // autocomplete="name" on #cfp-name
    const nameInput = container.querySelector('#cfp-name')
    assert.equal(nameInput.getAttribute('autocomplete'), 'name')

    // aria-describedby links to helper <small> text
    for (const [id, hintId] of [
      ['cfp-contacts', 'cfp-contacts-hint'],
      ['cfp-theses', 'cfp-theses-hint'],
      ['cfp-message', 'cfp-message-hint'],
    ]) {
      const el = container.querySelector(`#${id}`)
      assert.equal(el.getAttribute('aria-describedby'), hintId)
      const hint = container.querySelector(`small#${hintId}`)
      assert.ok(hint && hint.textContent.trim().length > 0)
    }

    // Persistent live regions mounted before submission
    const alertRegion = container.querySelector('[role="alert"]')
    const statusRegion = container.querySelector('[role="status"]')
    assert.ok(alertRegion, 'expected persistent role="alert" live region')
    assert.ok(statusRegion, 'expected persistent role="status" live region')
    assert.equal(alertRegion.textContent.trim(), '')
    assert.equal(statusRegion.textContent.trim(), '')

    // Submit without accepting Code of Conduct
    const form = container.querySelector('form')
    await act(async () => {
      Simulate.submit(form)
      await flushMicrotasks()
    })

    assert.equal(acceptCheckbox.getAttribute('aria-invalid'), 'true')
    const errorId = acceptCheckbox.getAttribute('aria-describedby')
    assert.ok(errorId, 'expected aria-describedby pointing to consent error')
    const errorEl = container.querySelector(`#${errorId}`)
    assert.ok(errorEl)
    assert.match(
      alertRegion.textContent,
      /Необходимо согласиться с правилами поведения MoscowJS/
    )
    assert.equal(lastFetch, null, 'must not POST when consent is unchecked')

    // Check consent toggle -> clears aria-invalid and error
    await act(async () => {
      Simulate.change(acceptCheckbox, { target: { checked: true } })
      await flushMicrotasks()
    })
    assert.equal(acceptCheckbox.hasAttribute('aria-invalid'), false)
    assert.equal(acceptCheckbox.hasAttribute('aria-describedby'), false)

    // Submit with consent checked -> POST and announce via role="status"
    await act(async () => {
      Simulate.submit(form)
      await flushMicrotasks()
    })

    assert.ok(lastFetch, 'expected POST to /api/v1/cfp')
    assert.match(lastFetch.url, /\/api\/v1\/cfp$/)
    assert.equal(lastFetch.init.method, 'POST')
    assert.equal(JSON.parse(lastFetch.init.body).accept, 'true')
    assert.match(statusRegion.textContent, /Заявка успешно отправлена/)
    assert.equal(alertRegion.textContent.trim(), '')
  } finally {
    global.fetch = origFetch
    await act(async () => {
      ReactDOM.unmountComponentAtNode(container)
    })
    container.remove()
  }
})
