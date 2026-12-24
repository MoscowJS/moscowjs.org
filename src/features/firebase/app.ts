import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app'

import { firebaseConfig } from './config'

export const getFirebaseApp = (): FirebaseApp =>
  getApps().length ? getApp() : initializeApp(firebaseConfig)
