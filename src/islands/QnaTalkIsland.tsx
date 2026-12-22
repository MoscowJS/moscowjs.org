import React, { type FunctionComponent } from 'react'

import { SessionContext } from '../features/qna/sessionContext'
import TalkContactsList from '../features/qna/talkContactsList'

type QnaTalkIslandProps = {
  sessionId?: string
  talkKey: string
}

const QnaTalkIsland: FunctionComponent<QnaTalkIslandProps> = ({
  sessionId,
  talkKey,
}) => {
  return (
    <SessionContext.Provider value={sessionId ?? null}>
      <TalkContactsList talkKey={talkKey} />
    </SessionContext.Provider>
  )
}

export default QnaTalkIsland
