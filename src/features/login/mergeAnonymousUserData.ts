import { get, ref, set } from 'firebase/database'

import { database } from '../firebase/database'

export interface MergeAnonymousUserDataParams {
  anonymousUid: string
  signInTarget: () => Promise<string | null | undefined>
  deleteAnonymousUser: () => Promise<void>
}

export const mergeAnonymousUserData = async ({
  anonymousUid,
  signInTarget,
  deleteAnonymousUser,
}: MergeAnonymousUserDataParams): Promise<void> => {
  const db = database()
  const snapshot = await get(ref(db, `users/${anonymousUid}`))
  const anonymousData = snapshot.val()

  const targetUid = await signInTarget()

  if (anonymousData !== null && anonymousData !== undefined && targetUid) {
    await set(ref(db, `users/${targetUid}`), anonymousData)
  }

  await deleteAnonymousUser()
}
