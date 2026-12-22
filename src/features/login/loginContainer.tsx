import React, { useEffect, useRef } from 'react'
import { useAuthState } from 'react-firebase-hooks/auth'
import * as fbui from 'firebaseui'

import 'firebaseui/dist/firebaseui.css'

import { auth, database, firebase } from '../firebase'

const getSiteUrl = () => {
  const configured = import.meta.env.PUBLIC_SITE_URL || '/'
  return configured.endsWith('/') ? configured : `${configured}/`
}

const createUiConfig = (): fbui.auth.Config => {
  const siteUrl = getSiteUrl()

  return {
    signInSuccessUrl: siteUrl, // This URL is used to return to that page when we got success response for authentication.
    signInOptions: [
      firebase.auth.EmailAuthProvider.PROVIDER_ID,
      fbui.auth.AnonymousAuthProvider.PROVIDER_ID,
    ],
    tosUrl: `${siteUrl}coc`,
    autoUpgradeAnonymousUsers: true,
    callbacks: {
      signInFailure: function (error: any) {
        // For merge conflicts, the error.code will be
        // 'firebaseui/anonymous-upgrade-merge-conflict'.
        if (error.code != 'firebaseui/anonymous-upgrade-merge-conflict') {
          return Promise.resolve()
        }

        const cred = error.credential
        let data: any
        const currentUser = auth().currentUser!
        // If using Firebase Realtime Database. The anonymous user data has to be
        // copied to the non-anonymous user.
        const db = database()
        // Save anonymous user data first.
        return db
          .ref('users/' + currentUser.uid)
          .once('value')
          .then(function (snapshot) {
            data = snapshot.val()
            return auth().signInWithCredential(cred)
          })
          .then(function (user) {
            return db.ref('users/' + user.user?.uid).set(data)
          })
          .then(function () {
            // Delete anonymous user.
            return currentUser.delete()
          })
          .then(function () {
            data = null
            window.location.assign(siteUrl)
          })
      },
    },
  }
}

const LoginContainer = () => {
  const [user, userLoading] = useAuthState(auth() as any)
  const authRef = useRef<HTMLDivElement>(null)
  const uiRef = useRef<fbui.auth.AuthUI>()

  useEffect(() => {
    const authInstance = auth()
    authInstance.languageCode = 'ru'

    if (!authRef.current) return

    uiRef.current =
      fbui.auth.AuthUI.getInstance() ?? new fbui.auth.AuthUI(authInstance)
    uiRef.current.start('#firebase-auth', createUiConfig())

    return () => {
      uiRef.current?.reset()
    }
  }, [userLoading, user])

  if (userLoading) {
    return <p>Загрузка...</p>
  }

  if (!user || user.isAnonymous) {
    return <div ref={authRef} id="firebase-auth" />
  }

  if (user) {
    return <p>Привет, {user.email}</p>
  }

  return <p>Что-то пошло не так</p>
}

export default LoginContainer
