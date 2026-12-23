import React, { FunctionComponent } from 'react'
import { Flipped, Flipper } from 'react-flip-toolkit'

import { QuestionData } from '../../../models'
import { QuestionListItem } from '../questionListItem'
import * as styles from './styles.module.css'

export const QuestionsList: FunctionComponent<{
  questions: QuestionData[]
}> = ({ questions }) => {
  if (!questions.length) {
    return <p>Вопросов пока нет. Добавь свой!</p>
  }

  // TODO: выделить вопрос в отдельный компонент
  // тогда можно будет убрать userCanVote, и всю логику с голосами вынести в хук useUpvote
  return (
    <ul className={styles.list}>
      <Flipper flipKey={questions.map(({ id }) => id).join(', ')}>
        {questions.map(question => (
          <Flipped key={question.id} flipId={question.id}>
            <QuestionListItem {...question} />
          </Flipped>
        ))}
      </Flipper>
    </ul>
  )
}
