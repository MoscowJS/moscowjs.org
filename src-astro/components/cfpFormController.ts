const ACCEPT_ERROR_MESSAGE =
  'Необходимо согласиться с правилами поведения MoscowJS'
const SUCCESS_MESSAGE =
  'Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.'
const DEFAULT_ERROR_MESSAGE =
  'Произошла ошибка при отправке заявки. Пожалуйста, попробуйте еще раз.'
const SUBMIT_LABEL = 'Отправить'
const SUBMITTING_LABEL = 'Отправляется...'

function createStatusBanner(message: string, success: boolean): HTMLDivElement {
  const banner = document.createElement('div')
  banner.className = success
    ? 'status-banner status-banner--success'
    : 'status-banner status-banner--error'
  banner.textContent = message
  return banner
}

export function initCfpForm(form: HTMLFormElement): void {
  if (form.dataset.cfpInitialized === 'true') return
  form.dataset.cfpInitialized = 'true'

  const nameInput = form.querySelector<HTMLInputElement>('#cfp-name')
  const contactsInput = form.querySelector<HTMLInputElement>('#cfp-contacts')
  const titleInput = form.querySelector<HTMLInputElement>('#cfp-title')
  const thesesInput = form.querySelector<HTMLTextAreaElement>('#cfp-theses')
  const messageInput = form.querySelector<HTMLTextAreaElement>('#cfp-message')
  const acceptCheckbox = form.querySelector<HTMLInputElement>('#cfp-accept')
  const submitButton = form.querySelector<HTMLButtonElement>(
    'button[type="submit"]'
  )
  const alertRegion = form.querySelector<HTMLElement>('[role="alert"]')
  const statusRegion = form.querySelector<HTMLElement>('[role="status"]')

  if (
    !nameInput ||
    !contactsInput ||
    !titleInput ||
    !thesesInput ||
    !messageInput ||
    !acceptCheckbox ||
    !submitButton ||
    !alertRegion ||
    !statusRegion
  ) {
    return
  }

  let isSubmitting = false
  let errorField: 'accept' | null = null

  const clearAcceptInvalid = () => {
    acceptCheckbox.removeAttribute('aria-invalid')
    acceptCheckbox.removeAttribute('aria-describedby')
    alertRegion.removeAttribute('id')
  }

  const clearStatus = () => {
    alertRegion.replaceChildren()
    statusRegion.replaceChildren()
    clearAcceptInvalid()
    errorField = null
  }

  const showError = (message: string, field: 'accept' | null = null) => {
    statusRegion.replaceChildren()
    alertRegion.replaceChildren(createStatusBanner(message, false))
    errorField = field

    if (field === 'accept') {
      alertRegion.id = 'cfp-accept-error'
      acceptCheckbox.setAttribute('aria-invalid', 'true')
      acceptCheckbox.setAttribute('aria-describedby', 'cfp-accept-error')
    } else {
      clearAcceptInvalid()
    }
  }

  const showSuccess = (message: string) => {
    alertRegion.replaceChildren()
    clearAcceptInvalid()
    errorField = null
    statusRegion.replaceChildren(createStatusBanner(message, true))
  }

  acceptCheckbox.addEventListener('invalid', event => {
    event.preventDefault()
    showError(ACCEPT_ERROR_MESSAGE, 'accept')
  })

  acceptCheckbox.addEventListener('change', () => {
    if (acceptCheckbox.checked && errorField === 'accept') {
      clearStatus()
    }
  })

  form.addEventListener('submit', async event => {
    event.preventDefault()

    if (isSubmitting) return

    if (!acceptCheckbox.checked) {
      showError(ACCEPT_ERROR_MESSAGE, 'accept')
      return
    }

    isSubmitting = true
    submitButton.disabled = true
    submitButton.textContent = SUBMITTING_LABEL
    clearStatus()

    const payload = {
      name: nameInput.value,
      contacts: contactsInput.value,
      title: titleInput.value,
      theses: thesesInput.value,
      message: messageInput.value,
      accept: acceptCheckbox.checked ? 'true' : 'false',
    }

    const apiUrl = form.dataset.apiUrl ?? ''

    try {
      const response = await fetch(`${apiUrl}/api/v1/cfp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        showSuccess(SUCCESS_MESSAGE)
        form.reset()
      } else {
        const errorData = (await response.json().catch(() => null)) as {
          message?: string
        } | null
        showError(errorData?.message || DEFAULT_ERROR_MESSAGE)
      }
    } catch {
      showError(DEFAULT_ERROR_MESSAGE)
    } finally {
      isSubmitting = false
      submitButton.disabled = false
      submitButton.textContent = SUBMIT_LABEL
    }
  })
}

export function initCfpForms(root: ParentNode = document): void {
  const forms = root.querySelectorAll<HTMLFormElement>('form[data-cfp-form]')
  for (const form of forms) {
    initCfpForm(form)
  }
}
