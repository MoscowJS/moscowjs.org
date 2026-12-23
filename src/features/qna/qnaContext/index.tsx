import React, {
  createContext,
  FunctionComponent,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useAuthState } from 'react-firebase-hooks/auth'
import type firebase from 'firebase/compat/app'

import { auth, database } from '../../firebase'

export type QnaContextValue = {
  user: firebase.User | null | undefined
  userLoading: boolean
  isAdmin: boolean
  userVotes: Record<string, string> | undefined
}

export const QnaContext = createContext<QnaContextValue>({
  user: null,
  userLoading: true,
  isAdmin: false,
  userVotes: undefined,
})

export const QnaProvider: FunctionComponent<{ children?: ReactNode }> = ({
  children,
}) => {
  const [user, userLoading] = useAuthState(auth())
  const [isAdmin, setIsAdmin] = useState(false)
  const [userVotes, setVotes] = useState<Record<string, string>>()

  useEffect(() => {
    if (userLoading || user) return
    auth()
      .signInAnonymously()
      .catch(err => {
        console.error('[qna] anonymous sign-in failed', err)
      })
  }, [user, userLoading])

  useEffect(() => {
    setIsAdmin(false)
    if (!user) {
      return
    }

    let active = true
    database()
      .ref(`admins/${user.uid}`)
      .once('value')
      .then(snapshot => {
        if (active && snapshot.val()) {
          setIsAdmin(true)
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    setVotes(undefined)
    if (!user) {
      return
    }

    const votesRef = database().ref(`users/${user.uid}/votes`)
    const onUpdate = (result: any) => {
      setVotes(result.val() || {})
    }
    votesRef.on('value', onUpdate)

    return () => {
      votesRef.off('value', onUpdate)
    }
  }, [user])

  const value = useMemo(
    () => ({
      user,
      userLoading,
      isAdmin,
      userVotes,
    }),
    [user, userLoading, isAdmin, userVotes]
  )

  return <QnaContext.Provider value={value}>{children}</QnaContext.Provider>
}
