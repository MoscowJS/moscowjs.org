import { useContext } from 'react'
import { ref, remove as removeRef, set } from 'firebase/database'

import { SessionContext } from '../sessionContext'
import { QnaContext } from '../qnaContext'
import { database } from '../../firebase/database'

export const useAdminActions = (questionId: string) => {
  const sessionId = useContext(SessionContext)
  const sessionPath = 'questions/' + sessionId

  const { user, isAdmin } = useContext(QnaContext)

  const publish = async () => {
    if (!user || !isAdmin) {
      return Promise.resolve()
    }

    return set(ref(database(), `${sessionPath}/${questionId}/published`), true)
  }

  const remove = async () => {
    if (!user || !isAdmin) {
      return Promise.resolve()
    }

    return removeRef(ref(database(), `${sessionPath}/${questionId}`))
  }

  const setAnswered = async () => {
    if (!user || !isAdmin) {
      return Promise.resolve()
    }

    return set(ref(database(), `${sessionPath}/${questionId}/answered`), true)
  }

  return { publish, remove, setAnswered }
}
