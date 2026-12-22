import React, { type FunctionComponent } from 'react'

import { SessionContext } from '../features/qna/sessionContext'
import QnaAsyncContainer from '../features/qna/qnaAsyncContainer'

type QnaIslandProps = {
  sessionId?: string
}

const QnaIsland: FunctionComponent<QnaIslandProps> = ({ sessionId }) => {
  return (
    <SessionContext.Provider value={sessionId ?? null}>
      <QnaAsyncContainer />
    </SessionContext.Provider>
  )
}

export default QnaIsland
