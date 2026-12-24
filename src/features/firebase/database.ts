import { Database, getDatabase } from 'firebase/database'

import { getFirebaseApp } from './app'

export const database = (): Database => getDatabase(getFirebaseApp())
