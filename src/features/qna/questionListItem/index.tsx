import React, { FunctionComponent } from 'react'
import { User, ThumbsUp } from 'react-feather'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

import { BadgeButton } from '../../../components/elements'
import { Panel, Meta } from '../../../components/layout'
import { QuestionData } from '../../../models'
import { rhythm } from '../../../utils/typography'
import { useIsAdmin } from '../hooks/useIsAdmin'
import { useUpvote } from '../hooks/useUpvote'
import { QuestionAdmin } from '../questionAdmin'
import * as styles from './styles.module.css'

export const QuestionListItem: FunctionComponent<QuestionData> = props => {
  const {
    id,
    userCanVote,
    votes = 0,
    question,
    created,
    author,
    answered,
    published,
    talk,
  } = props
  const upvote = useUpvote()
  const isAdmin = useIsAdmin()

  return (
    <li>
      <Panel className={styles.panel}>
        {!published && !isAdmin && (
          <div className={styles.unpublishedNotice}>
            <div>Твой вопрос на модерации</div>
          </div>
        )}

        {!published && isAdmin && (
          <p>
            <strong>Не опубликовано!</strong>
          </p>
        )}
        <div className={styles.header}>
          <Meta title={author || 'Анонимно'} Icon={User}>
            <p>
              {format(new Date(created || 0), 'd MMMM y, HH:mm', {
                locale: ru,
              })}
              <br />
              <small>
                <em>Доклад: {talk}</em>
              </small>
            </p>
          </Meta>
          <div>
            <QuestionAdmin id={id} published={published} answered={answered} />
            <BadgeButton
              size="xxxs"
              active={!userCanVote}
              disabled={!userCanVote}
              onClick={() => upvote(id!)}
            >
              {votes} <ThumbsUp size={rhythm(0.6)} />
            </BadgeButton>
          </div>
        </div>

        <p className="question">{question}</p>
      </Panel>
    </li>
  )
}
