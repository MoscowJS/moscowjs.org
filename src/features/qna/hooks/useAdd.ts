import { useContext } from 'react'
import { push, ref, set, update } from 'firebase/database'

import type { QuestionData } from '../../../models'
import { database } from '../../firebase/database'
import { QuestionFormData } from '../questionForm'
import { SessionContext } from '../sessionContext'
import { QnaContext } from '../qnaContext'

export const useAdd = () => {
  const sessionId = useContext(SessionContext)
  const sessionPath = 'questions/' + sessionId

  const { user } = useContext(QnaContext)

  const add = async (question: QuestionFormData) => {
    if (!user) {
      return
    }

    const db = database()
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
      set(push(ref(db, sessionPath)), data),
      update(ref(db, `users/${user.uid}`), {
        name: question.author,
        contacts: question.contacts,
      }),
    ])
  }

  return !user ? null : add
}
