import { useContext } from 'react'

import { QuestionData } from '../../../models'
import { SessionContext } from '../sessionContext'
import { useDatabaseList } from './useDatabaseList'

const sorter = (a: QuestionData, b: QuestionData) => {
  const byVotes = (b.votes || 0) - (a.votes || 0)
  if (byVotes !== 0) return byVotes
  return (b.created || 0) - (a.created || 0)
}

export const useTalkContactQuestions = (
  talkKey: string
): [QuestionData[], boolean] => {
  const sessionId = useContext(SessionContext)
  const [snapshots, loading] = useDatabaseList(
    sessionId ? `questions/${sessionId}` : null
  )

  if (!sessionId) {
    return [[], false]
  }

  const questions = (snapshots || [])
    .map(snapshot => {
      const val = snapshot.val() as QuestionData
      return { ...val, id: snapshot.key ?? undefined }
    })
    .filter(q => q.talk === talkKey && q.hasContacts && q.published)
    .sort(sorter)

  return [questions, loading]
}
