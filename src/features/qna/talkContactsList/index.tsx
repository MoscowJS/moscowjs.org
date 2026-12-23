import React, { FunctionComponent } from 'react'
import { User, ThumbsUp } from 'react-feather'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

import { Panel, Meta } from '../../../components/layout'
import { rhythm } from '../../../utils/typography'
import { useTalkContactQuestions } from '../hooks/useTalkContactQuestions'
import * as styles from './styles.module.css'

const TalkContactsList: FunctionComponent<{ talkKey: string }> = ({
  talkKey,
}) => {
  const [questions, loading] = useTalkContactQuestions(talkKey)

  if (loading) {
    return <p>Загрузка...</p>
  }

  if (!questions.length) {
    return <p>Пока нет вопросов с контактами.</p>
  }

  return (
    <ul className={styles.list}>
      {questions.map(q => (
        <li key={q.id}>
          <Panel>
            <div className={styles.header}>
              <Meta title={q.author || 'Анонимно'} Icon={User}>
                <p>
                  {format(new Date(q.created || 0), 'd MMMM y, HH:mm', {
                    locale: ru,
                  })}
                </p>
              </Meta>
              <span className={styles.votes}>
                {q.votes || 0} <ThumbsUp size={rhythm(0.6)} />
              </span>
            </div>
            <p>{q.question}</p>
          </Panel>
        </li>
      ))}
    </ul>
  )
}

export default TalkContactsList
