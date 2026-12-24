import { useContext } from 'react'
import { ref, runTransaction, update } from 'firebase/database'

import { SessionContext } from '../sessionContext'
import { QnaContext } from '../qnaContext'
import { database } from '../../firebase/database'

export const useUpvote = () => {
  const sessionId = useContext(SessionContext)
  const sessionPath = 'questions/' + sessionId

  const { user, userVotes } = useContext(QnaContext)

  const upvote = async (questionId: string) => {
    if (!user || !userVotes || userVotes[questionId] === questionId) {
      return
    }

    const db = database()

    // TODO: добавить проверку, что автор вопроса не голосует сам за себя
    // (на беке чекается, и кнопка не должна быть доступна, но всё же)
    update(ref(db, `users/${user.uid}/votes`), { [questionId]: questionId })

    return runTransaction(
      ref(db, `${sessionPath}/${questionId}/votes`),
      votes => {
        return (votes || 0) + 1
      }
    )
  }

  return upvote
}
