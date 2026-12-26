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
const { CheckboxToggle, Textarea } = require(
  path.resolve(repoRoot, 'src/components/forms/index.ts')
)
const { initCfpForms } = require(
  path.resolve(repoRoot, 'src-astro/components/cfpFormController.ts')
)

function renderAstroCfpForm(apiUrl = 'https://bff.test') {
  const astroSource = fs.readFileSync(
    path.resolve(repoRoot, 'src-astro/components/CfpForm.astro'),
    'utf8'
  )
  const templateMatch = astroSource.match(/^---[\s\S]*?---\s*([\s\S]*?)<style>/)
  assert.ok(templateMatch, 'expected template markup in CfpForm.astro')
  const html = templateMatch[1]
    .replace(/data-api-url=\{apiUrl\}/g, `data-api-url="${apiUrl}"`)
    .replace(/\{' '\}/g, ' ')

  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  initCfpForms(container)
  return container
}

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

test('Astro CFP form binds all labels, hints, autocomplete, legend, live regions, and consent validation', async () => {
  const container = renderAstroCfpForm('https://bff.test')

  let lastFetch = null
  let resolveFetch = null
  const origFetch = global.fetch
  global.fetch = (url, init) => {
    lastFetch = { url, init }
    return new Promise(resolve => {
      resolveFetch = resolve
    })
  }

  try {
    // Heading and form role
    const heading = container.querySelector('h2')
    assert.ok(heading)
    assert.equal(heading.textContent.trim(), 'Call for Papers')
    const form = container.querySelector('form[role="form"]')
    assert.ok(form, 'expected <form role="form">')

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

    // No nested empty label around #cfp-accept and decorative faux toggle
    const acceptCheckbox = container.querySelector('#cfp-accept')
    assert.equal(
      acceptCheckbox.closest('label'),
      null,
      '#cfp-accept must not be wrapped in an empty inner label'
    )
    const fauxToggle = acceptCheckbox.parentElement.querySelector(
      '.checkbox-toggle-faux'
    )
    assert.ok(fauxToggle)
    assert.equal(fauxToggle.getAttribute('aria-hidden'), 'true')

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
    assert.equal(alertRegion.getAttribute('aria-live'), 'assertive')
    assert.equal(alertRegion.getAttribute('aria-atomic'), 'true')
    assert.equal(statusRegion.getAttribute('aria-live'), 'polite')
    assert.equal(statusRegion.getAttribute('aria-atomic'), 'true')
    assert.equal(alertRegion.textContent.trim(), '')
    assert.equal(statusRegion.textContent.trim(), '')

    // Native invalid event on #cfp-accept is prevented and announces error
    const invalidEvent = new dom.window.Event('invalid', { cancelable: true })
    acceptCheckbox.dispatchEvent(invalidEvent)
    assert.equal(invalidEvent.defaultPrevented, true)
    assert.equal(acceptCheckbox.getAttribute('aria-invalid'), 'true')
    assert.equal(
      acceptCheckbox.getAttribute('aria-describedby'),
      'cfp-accept-error'
    )
    assert.equal(alertRegion.id, 'cfp-accept-error')
    assert.match(
      alertRegion.textContent,
      /Необходимо согласиться с правилами поведения MoscowJS/
    )

    // Check consent toggle -> clears aria-invalid, aria-describedby, id, and error
    acceptCheckbox.checked = true
    acceptCheckbox.dispatchEvent(new dom.window.Event('change'))
    assert.equal(acceptCheckbox.hasAttribute('aria-invalid'), false)
    assert.equal(acceptCheckbox.hasAttribute('aria-describedby'), false)
    assert.equal(alertRegion.hasAttribute('id'), false)
    assert.equal(alertRegion.textContent.trim(), '')

    // Uncheck and submit without accepting Code of Conduct -> zero fetch calls
    acceptCheckbox.checked = false
    form.dispatchEvent(new dom.window.Event('submit', { cancelable: true }))
    await flushMicrotasks()

    assert.equal(acceptCheckbox.getAttribute('aria-invalid'), 'true')
    const errorId = acceptCheckbox.getAttribute('aria-describedby')
    assert.equal(errorId, 'cfp-accept-error')
    assert.equal(container.querySelector(`#${errorId}`), alertRegion)
    assert.match(
      alertRegion.textContent,
      /Необходимо согласиться с правилами поведения MoscowJS/
    )
    assert.equal(lastFetch, null, 'must not POST when consent is unchecked')

    // Fill all fields, check consent, and submit
    nameInput.value = 'Иван Иванов'
    container.querySelector('#cfp-contacts').value = '@ivan_js'
    container.querySelector('#cfp-title').value = 'Astro без React'
    container.querySelector('#cfp-theses').value = 'Как ускорить форму CFP'
    container.querySelector('#cfp-message').value = 'Готов в следующем месяце'
    acceptCheckbox.checked = true
    acceptCheckbox.dispatchEvent(new dom.window.Event('change'))

    const submitButton = container.querySelector('button[type="submit"]')
    form.dispatchEvent(new dom.window.Event('submit', { cancelable: true }))

    assert.equal(submitButton.disabled, true)
    assert.equal(submitButton.textContent, 'Отправляется...')
    assert.ok(lastFetch, 'expected POST to /api/v1/cfp')
    assert.equal(lastFetch.url, 'https://bff.test/api/v1/cfp')
    assert.equal(lastFetch.init.method, 'POST')
    assert.equal(lastFetch.init.headers['Content-Type'], 'application/json')
    assert.deepEqual(JSON.parse(lastFetch.init.body), {
      name: 'Иван Иванов',
      contacts: '@ivan_js',
      title: 'Astro без React',
      theses: 'Как ускорить форму CFP',
      message: 'Готов в следующем месяце',
      accept: 'true',
    })

    resolveFetch({ ok: true, json: async () => ({}) })
    await flushMicrotasks()

    assert.equal(submitButton.disabled, false)
    assert.equal(submitButton.textContent, 'Отправить')
    assert.match(statusRegion.textContent, /Заявка успешно отправлена/)
    assert.equal(alertRegion.textContent.trim(), '')
    assert.equal(nameInput.value, '')
    assert.equal(container.querySelector('#cfp-contacts').value, '')
    assert.equal(container.querySelector('#cfp-title').value, '')
    assert.equal(container.querySelector('#cfp-theses').value, '')
    assert.equal(container.querySelector('#cfp-message').value, '')
    assert.equal(acceptCheckbox.checked, false)
  } finally {
    global.fetch = origFetch
    container.remove()
  }
})

test('Astro CFP form displays server error message and network fallback without clearing inputs', async () => {
  const container = renderAstroCfpForm('https://bff.test')
  const origFetch = global.fetch

  try {
    const form = container.querySelector('form')
    const nameInput = container.querySelector('#cfp-name')
    const contactsInput = container.querySelector('#cfp-contacts')
    const titleInput = container.querySelector('#cfp-title')
    const thesesInput = container.querySelector('#cfp-theses')
    const messageInput = container.querySelector('#cfp-message')
    const acceptCheckbox = container.querySelector('#cfp-accept')
    const submitButton = container.querySelector('button[type="submit"]')
    const alertRegion = container.querySelector('[role="alert"]')
    const statusRegion = container.querySelector('[role="status"]')

    nameInput.value = 'Мария'
    contactsInput.value = '@maria'
    titleInput.value = 'Тестовый доклад'
    thesesInput.value = 'Основные тезисы'
    messageInput.value = 'Комментарий'
    acceptCheckbox.checked = true

    // 1. Non-OK HTTP response with JSON error message
    global.fetch = async () => ({
      ok: false,
      json: async () => ({ message: 'Сервер отклонил заявку' }),
    })

    form.dispatchEvent(new dom.window.Event('submit', { cancelable: true }))
    await flushMicrotasks()

    assert.match(alertRegion.textContent, /Сервер отклонил заявку/)
    assert.equal(statusRegion.textContent.trim(), '')
    assert.equal(submitButton.disabled, false)
    assert.equal(submitButton.textContent, 'Отправить')
    assert.equal(nameInput.value, 'Мария')
    assert.equal(contactsInput.value, '@maria')
    assert.equal(titleInput.value, 'Тестовый доклад')
    assert.equal(thesesInput.value, 'Основные тезисы')
    assert.equal(messageInput.value, 'Комментарий')
    assert.equal(acceptCheckbox.checked, true)

    // 2. Network failure displays fallback Russian error text
    global.fetch = async () => {
      throw new Error('Network down')
    }

    form.dispatchEvent(new dom.window.Event('submit', { cancelable: true }))
    await flushMicrotasks()

    assert.match(
      alertRegion.textContent,
      /Произошла ошибка при отправке заявки\. Пожалуйста, попробуйте еще раз\./
    )
    assert.equal(submitButton.disabled, false)
    assert.equal(submitButton.textContent, 'Отправить')
    assert.equal(nameInput.value, 'Мария')
    assert.equal(acceptCheckbox.checked, true)
  } finally {
    global.fetch = origFetch
    container.remove()
  }
})
