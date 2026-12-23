import QnaAsyncContainer from '../../src/features/qna/qnaAsyncContainer'
import { SessionContext } from '../../src/features/qna/sessionContext'

export default function QnaIsland({ sessionId }: { sessionId?: string }) {
  return (
    <SessionContext.Provider value={sessionId ?? null}>
      <QnaAsyncContainer />
    </SessionContext.Provider>
  )
}
