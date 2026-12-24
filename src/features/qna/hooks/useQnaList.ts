import { QuestionData } from '../../../models'
import { useContext } from 'react'
import type { User } from 'firebase/auth'
import type { DataSnapshot } from 'firebase/database'
import { SessionContext } from '../sessionContext'
import { QnaContext } from '../qnaContext'
import { allTalks } from '../talks'
import { useDatabaseList } from './useDatabaseList'

const sorter = (questionA: QuestionData, questionB: QuestionData) => {
  const n = (questionB.votes || 0) - (questionA.votes || 0)

  if (n !== 0) {
    return n
  }

  return (questionB.created || 0) - (questionA.created || 0)
}

const splitter = (questions: QuestionData[]) => {
  const unpublished: QuestionData[] = []
  const published: QuestionData[] = []
  const answered: QuestionData[] = []

  questions.forEach(question => {
    if (!question.published) {
      unpublished.push(question)
      return
    }

    if (question.answered) {
      answered.push(question)
      return
    }

    published.push(question)
  })

  return {
    unpublished,
    published,
    answered,
  }
}

// TODO: неплохо бы всё-таки заменить эту лапшу на рамду
const transformList = (
  isAdmin: boolean,
  user?: User | null,
  snapshots?: DataSnapshot[],
  userVotes?: Record<string, string>
): ReturnType<typeof splitter> => {
  if (!user || !snapshots || !userVotes) {
    return splitter([])
  }

  const result = splitter(
    snapshots
      .map(snapshot => {
        const {
          created,
          question,
          author,
          authorId,
          votes,
          published,
          answered,
          talk,
        } = snapshot.val()
        const id = snapshot.key || ''
        const userHasVoted = userVotes[id] === id

        return {
          id,
          created,
          question,
          author,
          authorId,
          votes,
          talk,
          answered,
          published,
          userHasVoted,
          userCanVote:
            published && !answered && !userHasVoted && user.uid !== authorId,
        }
      })
      .sort(sorter)
  )

  if (!isAdmin) {
    result.unpublished = result.unpublished.filter(
      question => question.authorId === user.uid
    )
  }

  return result
}

type QnaData = [
  list: ReturnType<typeof splitter>,
  talks: typeof allTalks,
  initialLoading: boolean,
]

export const useQnaList = (): QnaData => {
  const sessionId = useContext(SessionContext)
  const sessionPath = sessionId ? `questions/${sessionId}` : null

  const { user, userLoading, isAdmin, userVotes } = useContext(QnaContext)
  const [snapshots, snapshotsLoading] = useDatabaseList(sessionPath)

  const isLoading = snapshotsLoading || userLoading

  return [
    transformList(isAdmin, user, snapshots, userVotes),
    allTalks,
    isLoading,
  ]
}
