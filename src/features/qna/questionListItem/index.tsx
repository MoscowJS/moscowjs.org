import React, { FunctionComponent, useEffect, useRef } from 'react'
import { User, ThumbsUp } from 'react-feather'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import styled from 'styled-components'

import { BadgeButton } from '../../../components/elements'
import { Panel } from '../../../components/layout/panel'
import { Meta } from '../../../components/layout/meta'
import { QuestionData } from '../../../models'
import { rhythm } from '../../../utils/typography'
import { useIsAdmin } from '../hooks/useIsAdmin'
import { useUpvote } from '../hooks/useUpvote'
import { QuestionAdmin } from '../questionAdmin'

const QuestionContainer = styled.li`
  ${Panel} {
    position: relative;
  }
`

const UnpublishedNotice = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1;

  display: flex;
  justify-content: center;
  align-content: center;
  align-items: center;

  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
`

const QuestionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`

type QuestionListItemProps = QuestionData & {
  flippedProps?: Record<string, any>
}

export const QuestionListItem: FunctionComponent<
  QuestionListItemProps
> = props => {
  const {
    id,
    userCanVote,
    userHasVoted,
    votes = 0,
    question,
    created,
    author,
    answered,
    published,
    talk,
    flippedProps,
  } = props
  const upvote = useUpvote()
  const isAdmin = useIsAdmin()
  const isObscured = !published && !isAdmin
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = contentRef.current
    if (!node) {
      return
    }
    if (isObscured) {
      node.setAttribute('inert', '')
    } else {
      node.removeAttribute('inert')
    }
  }, [isObscured])

  const voteAriaLabel = userHasVoted
    ? `Вы проголосовали за вопрос, голосов: ${votes}`
    : `Проголосовать за вопрос, голосов: ${votes}`

  return (
    <QuestionContainer {...flippedProps}>
      <Panel>
        {isObscured && (
          <UnpublishedNotice>
            <div>Твой вопрос на модерации</div>
          </UnpublishedNotice>
        )}

        <div ref={contentRef} aria-hidden={isObscured || undefined}>
          {!published && isAdmin && (
            <p>
              <strong>Не опубликовано!</strong>
            </p>
          )}
          <QuestionHeader>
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
              <QuestionAdmin
                id={id}
                published={published}
                answered={answered}
              />
              <BadgeButton
                size="xxxs"
                active={Boolean(userHasVoted)}
                disabled={!userCanVote || isObscured}
                tabIndex={isObscured ? -1 : undefined}
                aria-pressed={Boolean(userHasVoted)}
                aria-label={voteAriaLabel}
                onClick={() => upvote(id!)}
              >
                {userHasVoted && <span aria-hidden="true">✓ </span>}
                {votes}{' '}
                <ThumbsUp
                  size={rhythm(0.6)}
                  aria-hidden="true"
                  focusable="false"
                  fill={userHasVoted ? 'currentColor' : 'none'}
                />
              </BadgeButton>
            </div>
          </QuestionHeader>

          <p className="question">{question}</p>
        </div>
      </Panel>
    </QuestionContainer>
  )
}
