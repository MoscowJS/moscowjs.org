import { Auth, getAuth } from 'firebase/auth'

import { getFirebaseApp } from './app'

export const auth = (): Auth => getAuth(getFirebaseApp())
