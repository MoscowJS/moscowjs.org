import React, { FunctionComponent } from 'react'
import styled from 'styled-components'
import { User, ThumbsUp } from 'react-feather'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

import { Panel } from '../../../components/layout/panel'
import { Meta } from '../../../components/layout/meta'
import { rhythm } from '../../../utils/typography'
import { useTalkContactQuestions } from '../hooks/useTalkContactQuestions'

const ListContainer = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: block;
    margin-bottom: ${rhythm(1)};

    &:last-child {
      margin: 0;
    }
  }
`

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`

const Votes = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${rhythm(0.25)};
`

const SrOnly = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`

const TalkContactsList: FunctionComponent<{ talkKey: string }> = ({
  talkKey,
}) => {
  const [questions, loading] = useTalkContactQuestions(talkKey)

  if (loading) {
    return <p role="status">Загрузка...</p>
  }

  if (!questions.length) {
    return <p role="status">Пока нет вопросов с контактами.</p>
  }

  return (
    <ListContainer>
      {questions.map(q => (
        <li key={q.id}>
          <Panel>
            <Header>
              <Meta title={q.author || 'Анонимно'} Icon={User}>
                <p>
                  {format(new Date(q.created || 0), 'd MMMM y, HH:mm', {
                    locale: ru,
                  })}
                </p>
              </Meta>
              <Votes>
                <SrOnly>Голосов: </SrOnly>
                {q.votes || 0}{' '}
                <ThumbsUp
                  size={rhythm(0.6)}
                  aria-hidden="true"
                  focusable="false"
                />
              </Votes>
            </Header>
            <p>{q.question}</p>
          </Panel>
        </li>
      ))}
    </ListContainer>
  )
}

export default TalkContactsList
