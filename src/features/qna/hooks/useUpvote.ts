import { useContext } from 'react'

import { SessionContext } from '../sessionContext'
import { QnaContext } from '../qnaContext'
import { database } from '../../firebase'

export const useUpvote = () => {
  const sessionId = useContext(SessionContext)
  const sessionRef = 'questions/' + sessionId

  const { user, userVotes } = useContext(QnaContext)

  const upvote = async (questionId: string) => {
    if (!user || !userVotes || userVotes[questionId] === questionId) {
      return
    }

    // TODO: добавить проверку, что автор вопроса не голосует сам за себя
    // (на беке чекается, и кнопка не должна быть доступна, но всё же)
    database()
      .ref(`users/${user.uid}/votes`)
      .update({ [questionId]: questionId })

    return database()
      .ref(`${sessionRef}/${questionId}/votes`)
      .transaction(votes => {
        return (votes || 0) + 1
      })
  }

  return upvote
}
