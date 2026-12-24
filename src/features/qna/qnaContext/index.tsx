import React, {
  createContext,
  FunctionComponent,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { onAuthStateChanged, signInAnonymously, User } from 'firebase/auth'
import { get, onValue, ref } from 'firebase/database'

import { auth } from '../../firebase/auth'
import { database } from '../../firebase/database'

export type QnaContextValue = {
  user: User | null | undefined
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
  const [user, setUser] = useState<User | null>(null)
  const [userLoading, setUserLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [userVotes, setVotes] = useState<Record<string, string>>()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth(),
      nextUser => {
        setUser(nextUser)
        setUserLoading(false)
      },
      () => {
        setUserLoading(false)
      }
    )

    return unsubscribe
  }, [])

  useEffect(() => {
    if (userLoading || user) return
    signInAnonymously(auth()).catch(err => {
      console.error('[qna] anonymous sign-in failed', err)
    })
  }, [user, userLoading])

  useEffect(() => {
    setIsAdmin(false)
    if (!user) {
      return
    }

    let active = true
    get(ref(database(), `admins/${user.uid}`))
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

    const votesRef = ref(database(), `users/${user.uid}/votes`)
    const unsubscribe = onValue(votesRef, snapshot => {
      setVotes(snapshot.val() || {})
    })

    return unsubscribe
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
