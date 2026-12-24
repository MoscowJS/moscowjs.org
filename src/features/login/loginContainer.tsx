import React, { useEffect, useRef } from 'react'
import { useAuthState } from 'react-firebase-hooks/auth'
import * as fbui from 'firebaseui'
import firebase from 'firebase/compat/app'

import 'firebaseui/dist/firebaseui.css'
import './loginContainer.css'

import { auth } from '../firebase'

auth().languageCode = 'ru'

const uiConfig = {
  signInSuccessUrl: '/', //This URL is used to return to that page when we got success response for phone authentication.
  signInOptions: [
    firebase.auth.EmailAuthProvider.PROVIDER_ID,
    fbui.auth.AnonymousAuthProvider.PROVIDER_ID,
  ],
  tosUrl: '/coc/',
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
      let currentUser = auth().currentUser!
      // If using Firebase Realtime Database. The anonymous user data has to be
      // copied to the non-anonymous user.
      const app = firebase.app()
      // Save anonymous user data first.
      return app
        .database()
        .ref('users/' + currentUser.uid)
        .once('value')
        .then(function (snapshot) {
          data = snapshot.val()
          return firebase.auth().signInWithCredential(cred)
        })
        .then(function (user) {
          return app
            .database()
            .ref('users/' + user.user?.uid)
            .set(data)
        })
        .then(function () {
          // Delete anonymnous user.
          return currentUser.delete()
        })
        .then(function () {
          data = null
          window.location.assign('/')
        })
    },
  },
}

const LoginContainer = () => {
  const [user, userLoading] = useAuthState(auth())
  const authRef = useRef(null)
  const uiRef = useRef<fbui.auth.AuthUI>()

  useEffect(() => {
    if (!authRef.current) return

    uiRef.current =
      fbui.auth.AuthUI.getInstance() ?? new fbui.auth.AuthUI(auth())
    uiRef.current.start('#firebase-auth', uiConfig)

    return () => {
      uiRef.current?.reset()
    }
  }, [userLoading, user])

  if (userLoading) {
    return <p role="status">Загрузка...</p>
  }

  if (!user || user.isAnonymous) {
    return <div ref={authRef} id="firebase-auth" lang="en" />
  }

  if (user) {
    return <p role="status">Привет, {user.email}</p>
  }

  return <p role="alert">Что-то пошло не так</p>
}

export default LoginContainer
