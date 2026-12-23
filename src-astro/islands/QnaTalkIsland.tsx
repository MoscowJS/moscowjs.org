import { SessionContext } from '../../src/features/qna/sessionContext'
import TalkContactsList from '../../src/features/qna/talkContactsList'

export default function QnaTalkIsland({
  sessionId,
  talkKey,
}: {
  sessionId: string
  talkKey: string
}) {
  return (
    <SessionContext.Provider value={sessionId}>
      <TalkContactsList talkKey={talkKey} />
    </SessionContext.Provider>
  )
}
