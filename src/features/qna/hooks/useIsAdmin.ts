import { useContext } from 'react'

import { QnaContext } from '../qnaContext'

export const useIsAdmin = () => {
  const { isAdmin } = useContext(QnaContext)

  return isAdmin
}
