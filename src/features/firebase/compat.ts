import firebase from 'firebase/compat/app'
import 'firebase/compat/auth'
import 'firebase/compat/database'

import { firebaseConfig } from './config'

const getCompatApp = (): firebase.app.App =>
  firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig)

export const auth = (): firebase.auth.Auth => getCompatApp().auth()

export const database = (): firebase.database.Database =>
  getCompatApp().database()

export { firebase }
