import { useContext } from 'react'

import type { QuestionData } from '../../../models'
import { database } from '../../firebase'
import { QuestionFormData } from '../questionForm'
import { SessionContext } from '../sessionContext'
import { QnaContext } from '../qnaContext'

export const useAdd = () => {
  const sessionId = useContext(SessionContext)
  const ref = 'questions/' + sessionId
  const questions = database().ref(ref)

  const { user } = useContext(QnaContext)

  const add = async (question: QuestionFormData) => {
    if (!user) {
      return
    }

    const data: QuestionData = {
      question: question.question,
      author: question.author,
      authorId: user.uid,
      created: Date.now(),
      published: false,
      answered: false,
      talk: question.talk,
      hasContacts: Boolean(question.contacts?.trim()),
    }

    return Promise.all([
      questions.push().set(data),
      database().ref(`users/${user.uid}`).update({
        name: question.author,
        contacts: question.contacts,
      }),
    ])
  }

  return !user ? null : add
}
