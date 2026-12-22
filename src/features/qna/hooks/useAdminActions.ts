import { useContext } from 'react'

import { SessionContext } from '../sessionContext'
import { QnaContext } from '../qnaContext'
import { database } from '../../firebase'

export const useAdminActions = (questionId: string) => {
  const sessionId = useContext(SessionContext)
  const sessionRef = 'questions/' + sessionId

  const { user, isAdmin } = useContext(QnaContext)

  const publish = async () => {
    if (!user || !isAdmin) {
      return Promise.resolve()
    }

    return database().ref(`${sessionRef}/${questionId}/published`).set(true)
  }

  const remove = async () => {
    if (!user || !isAdmin) {
      return Promise.resolve()
    }

    return database().ref(`${sessionRef}/${questionId}`).remove()
  }

  const setAnswered = async () => {
    if (!user || !isAdmin) {
      return Promise.resolve()
    }

    return database().ref(`${sessionRef}/${questionId}/answered`).set(true)
  }

  return { publish, remove, setAnswered }
}
