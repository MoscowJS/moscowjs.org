import {
  Auth,
  AuthCredential,
  EmailAuthProvider,
  User,
  UserCredential,
  createUserWithEmailAndPassword,
  deleteUser,
  linkWithCredential,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithCredential,
  signInWithEmailAndPassword,
} from 'firebase/auth'

import { auth } from '../firebase/auth'
import type { MergeAnonymousUserDataParams } from './mergeAnonymousUserData'

export type AuthMode = 'signin' | 'register' | 'reset'

export type MergeHelper = (
  params: MergeAnonymousUserDataParams
) => Promise<void>

export interface LoginControllerDeps {
  getAuth?: () => Auth
  onAuthStateChanged?: typeof onAuthStateChanged
  signInWithEmailAndPassword?: typeof signInWithEmailAndPassword
  createUserWithEmailAndPassword?: typeof createUserWithEmailAndPassword
  sendPasswordResetEmail?: typeof sendPasswordResetEmail
  signInAnonymously?: typeof signInAnonymously
  linkWithCredential?: typeof linkWithCredential
  signInWithCredential?: typeof signInWithCredential
  deleteUser?: typeof deleteUser
  createEmailCredential?: (email: string, password: string) => AuthCredential
  loadMergeHelper?: () => Promise<MergeHelper>
  navigate?: (url: string) => void
}

const MERGE_CONFLICT_CODES = new Set([
  'auth/credential-already-in-use',
  'auth/email-already-in-use',
])

const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'Введите корректный адрес электронной почты.',
  'auth/user-disabled': 'Эта учётная запись отключена.',
  'auth/user-not-found': 'Пользователь с таким адресом не найден.',
  'auth/wrong-password': 'Неверный пароль.',
  'auth/invalid-credential': 'Неверный адрес электронной почты или пароль.',
  'auth/email-already-in-use':
    'Этот адрес электронной почты уже используется. Попробуйте войти.',
  'auth/weak-password': 'Пароль должен содержать не менее 6 символов.',
  'auth/too-many-requests':
    'Слишком много попыток. Попробуйте ещё раз чуть позже.',
  'auth/network-request-failed':
    'Ошибка сети. Проверьте подключение и попробуйте снова.',
  'auth/operation-not-allowed': 'Этот способ входа сейчас недоступен.',
  'auth/requires-recent-login':
    'Для завершения операции требуется повторный вход.',
}

const getErrorCode = (error: unknown): string | undefined => {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code
    if (typeof code === 'string') return code
  }
  return undefined
}

export const formatAuthError = (error: unknown): string => {
  const code = getErrorCode(error)
  if (code && code in FIREBASE_ERROR_MESSAGES) {
    return FIREBASE_ERROR_MESSAGES[code]
  }
  return 'Не удалось выполнить операцию. Попробуйте ещё раз.'
}

const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const defaultLoadMergeHelper = async (): Promise<MergeHelper> => {
  const mod = await import('./mergeAnonymousUserData')
  return mod.mergeAnonymousUserData
}

const defaultNavigate = (url: string): void => {
  window.location.assign(url)
}

export const initLoginPage = (
  root: ParentNode = document,
  deps: LoginControllerDeps = {}
): (() => void) => {
  const statusEl = root.querySelector<HTMLElement>('[data-login-status]')
  const panelEl = root.querySelector<HTMLElement>('[data-login-panel]')
  const errorEl = root.querySelector<HTMLElement>('[data-login-error]')
  const feedbackEl = root.querySelector<HTMLElement>('[data-login-feedback]')
  const loginForm = root.querySelector<HTMLFormElement>('[data-login-form]')
  const resetForm = root.querySelector<HTMLFormElement>('[data-reset-form]')
  const emailInput = root.querySelector<HTMLInputElement>('[data-login-email]')
  const passwordInput = root.querySelector<HTMLInputElement>(
    '[data-login-password]'
  )
  const resetEmailInput =
    root.querySelector<HTMLInputElement>('[data-reset-email]')
  const passwordToggle = root.querySelector<HTMLButtonElement>(
    '[data-password-toggle]'
  )
  const submitButton = root.querySelector<HTMLButtonElement>(
    '[data-submit-button]'
  )
  const resetSubmitButton = root.querySelector<HTMLButtonElement>(
    '[data-reset-submit]'
  )
  const openResetButton =
    root.querySelector<HTMLButtonElement>('[data-open-reset]')
  const closeResetButton =
    root.querySelector<HTMLButtonElement>('[data-close-reset]')
  const guestButton = root.querySelector<HTMLButtonElement>(
    '[data-guest-signin]'
  )
  const modeButtons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-mode-btn]')
  )
  const modeSwitcher = root.querySelector<HTMLElement>('[data-mode-switcher]')

  if (
    !statusEl ||
    !panelEl ||
    !errorEl ||
    !feedbackEl ||
    !loginForm ||
    !resetForm ||
    !emailInput ||
    !passwordInput ||
    !resetEmailInput ||
    !submitButton ||
    !resetSubmitButton ||
    !guestButton
  ) {
    return () => {}
  }

  const getAuthInstance = deps.getAuth ?? auth
  const subscribeAuthState = deps.onAuthStateChanged ?? onAuthStateChanged
  const signInEmail =
    deps.signInWithEmailAndPassword ?? signInWithEmailAndPassword
  const createAccount =
    deps.createUserWithEmailAndPassword ?? createUserWithEmailAndPassword
  const sendReset = deps.sendPasswordResetEmail ?? sendPasswordResetEmail
  const signInGuest = deps.signInAnonymously ?? signInAnonymously
  const linkCredential = deps.linkWithCredential ?? linkWithCredential
  const signInCredential = deps.signInWithCredential ?? signInWithCredential
  const removeUser = deps.deleteUser ?? deleteUser
  const createEmailCredential =
    deps.createEmailCredential ??
    ((email: string, password: string) =>
      EmailAuthProvider.credential(email, password))
  const loadMergeHelper = deps.loadMergeHelper ?? defaultLoadMergeHelper
  const navigate = deps.navigate ?? defaultNavigate

  const authInstance = getAuthInstance()
  authInstance.languageCode = 'ru'

  let mode: AuthMode = 'signin'
  let busy = false

  const clearMessages = () => {
    errorEl.textContent = ''
    feedbackEl.textContent = ''
    emailInput.removeAttribute('aria-invalid')
    emailInput.removeAttribute('aria-describedby')
    passwordInput.removeAttribute('aria-invalid')
    passwordInput.removeAttribute('aria-describedby')
    resetEmailInput.removeAttribute('aria-invalid')
    resetEmailInput.removeAttribute('aria-describedby')
  }

  const showError = (message: string, invalidField?: HTMLInputElement) => {
    feedbackEl.textContent = ''
    errorEl.textContent = message
    if (invalidField) {
      invalidField.setAttribute('aria-invalid', 'true')
      if (errorEl.id) {
        invalidField.setAttribute('aria-describedby', errorEl.id)
      }
      invalidField.focus()
    }
  }

  const showFeedback = (message: string) => {
    errorEl.textContent = ''
    feedbackEl.textContent = message
  }

  const setBusy = (nextBusy: boolean) => {
    busy = nextBusy
    const controls: Array<HTMLButtonElement | HTMLInputElement | null> = [
      emailInput,
      passwordInput,
      resetEmailInput,
      submitButton,
      resetSubmitButton,
      guestButton,
      passwordToggle,
      openResetButton,
      closeResetButton,
      ...modeButtons,
    ]
    controls.forEach(control => {
      if (control) control.disabled = nextBusy
    })
  }

  const setMode = (nextMode: AuthMode) => {
    const wasReset = mode === 'reset'
    mode = nextMode
    clearMessages()

    const isReset = nextMode === 'reset'
    loginForm.hidden = isReset
    resetForm.hidden = !isReset
    if (modeSwitcher) {
      modeSwitcher.hidden = isReset
    }

    if (isReset) {
      if (!resetEmailInput.value && emailInput.value) {
        resetEmailInput.value = emailInput.value
      }
      resetEmailInput.focus()
      return
    }

    const isRegister = nextMode === 'register'
    passwordInput.setAttribute(
      'autocomplete',
      isRegister ? 'new-password' : 'current-password'
    )
    submitButton.textContent = isRegister ? 'Зарегистрироваться' : 'Войти'
    if (openResetButton) {
      openResetButton.hidden = isRegister
    }

    modeButtons.forEach(btn => {
      const btnMode = btn.getAttribute('data-mode-btn')
      btn.setAttribute('aria-pressed', btnMode === nextMode ? 'true' : 'false')
    })

    if (wasReset) {
      emailInput.focus()
    }
  }

  const handlePasswordToggle = () => {
    if (!passwordToggle) return
    const nextVisible = passwordInput.type === 'password'
    passwordInput.type = nextVisible ? 'text' : 'password'
    passwordToggle.setAttribute(
      'aria-label',
      nextVisible ? 'Скрыть пароль' : 'Показать пароль'
    )
    passwordToggle.textContent = nextVisible ? 'Скрыть' : 'Показать'
  }

  const upgradeAnonymousUser = async (
    anonymousUser: User,
    email: string,
    password: string
  ): Promise<void> => {
    const credential = createEmailCredential(email, password)
    try {
      await linkCredential(anonymousUser, credential)
      navigate('/')
    } catch (error) {
      const code = getErrorCode(error)
      if (!code || !MERGE_CONFLICT_CODES.has(code)) {
        throw error
      }

      const mergeAnonymousUserData = await loadMergeHelper()
      await mergeAnonymousUserData({
        anonymousUid: anonymousUser.uid,
        signInTarget: async () => {
          const targetCredential: UserCredential = await signInCredential(
            authInstance,
            credential
          )
          return targetCredential.user?.uid
        },
        deleteAnonymousUser: () => removeUser(anonymousUser),
      })
      navigate('/')
    }
  }

  const handleLoginSubmit = async (event: Event) => {
    event.preventDefault()
    if (busy) return
    clearMessages()

    const email = emailInput.value.trim()
    const password = passwordInput.value

    if (!email || !isValidEmail(email)) {
      showError('Введите корректный адрес электронной почты.', emailInput)
      return
    }

    if (!password) {
      showError('Введите пароль.', passwordInput)
      return
    }

    if (mode === 'register' && password.length < 6) {
      showError('Пароль должен содержать не менее 6 символов.', passwordInput)
      return
    }

    setBusy(true)
    try {
      const currentUser = authInstance.currentUser
      if (currentUser?.isAnonymous) {
        await upgradeAnonymousUser(currentUser, email, password)
      } else if (mode === 'register') {
        await createAccount(authInstance, email, password)
        navigate('/')
      } else {
        await signInEmail(authInstance, email, password)
        navigate('/')
      }
    } catch (error) {
      showError(formatAuthError(error))
    } finally {
      setBusy(false)
    }
  }

  const handleResetSubmit = async (event: Event) => {
    event.preventDefault()
    if (busy) return
    clearMessages()

    const email = resetEmailInput.value.trim()
    if (!email || !isValidEmail(email)) {
      showError('Введите корректный адрес электронной почты.', resetEmailInput)
      return
    }

    setBusy(true)
    try {
      authInstance.languageCode = 'ru'
      await sendReset(authInstance, email)
      showFeedback(
        `Письмо для сброса пароля отправлено на ${email}. Проверьте почту.`
      )
    } catch (error) {
      showError(formatAuthError(error))
    } finally {
      setBusy(false)
    }
  }

  const handleGuestSignIn = async () => {
    if (busy) return
    clearMessages()
    setBusy(true)
    try {
      await signInGuest(authInstance)
      navigate('/')
    } catch (error) {
      showError(formatAuthError(error))
    } finally {
      setBusy(false)
    }
  }

  const modeHandlers = modeButtons.map(button => {
    const handler = () => {
      const targetMode = button.getAttribute('data-mode-btn')
      if (targetMode === 'signin' || targetMode === 'register') {
        setMode(targetMode)
      }
    }
    button.addEventListener('click', handler)
    return { button, handler }
  })

  const handleOpenReset = () => setMode('reset')
  const handleCloseReset = () => setMode('signin')

  loginForm.addEventListener('submit', handleLoginSubmit)
  resetForm.addEventListener('submit', handleResetSubmit)
  guestButton.addEventListener('click', handleGuestSignIn)
  passwordToggle?.addEventListener('click', handlePasswordToggle)
  openResetButton?.addEventListener('click', handleOpenReset)
  closeResetButton?.addEventListener('click', handleCloseReset)

  statusEl.textContent = 'Загрузка...'
  statusEl.hidden = false
  panelEl.hidden = true

  const unsubscribe = subscribeAuthState(
    authInstance,
    user => {
      if (!user || user.isAnonymous) {
        statusEl.textContent = ''
        statusEl.hidden = true
        panelEl.hidden = false
        return
      }

      panelEl.hidden = true
      statusEl.textContent = `Привет, ${user.email ?? ''}`.trim()
      statusEl.hidden = false
    },
    error => {
      statusEl.textContent = ''
      statusEl.hidden = true
      panelEl.hidden = false
      showError(formatAuthError(error))
    }
  )

  return () => {
    unsubscribe()
    loginForm.removeEventListener('submit', handleLoginSubmit)
    resetForm.removeEventListener('submit', handleResetSubmit)
    guestButton.removeEventListener('click', handleGuestSignIn)
    passwordToggle?.removeEventListener('click', handlePasswordToggle)
    openResetButton?.removeEventListener('click', handleOpenReset)
    closeResetButton?.removeEventListener('click', handleCloseReset)
    modeHandlers.forEach(({ button, handler }) => {
      button.removeEventListener('click', handler)
    })
  }
}
