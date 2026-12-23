import React, { FunctionComponent, useContext, useState } from 'react'
import { useTabState, Tab, TabList, TabPanel } from 'reakit/Tab'
import styled from 'styled-components'

import { rhythm } from '../../../utils/typography'
import { Select } from '../../../components/forms'
import { SessionContext } from '../sessionContext'
import { QnaProvider } from '../qnaContext'
import { QuestionForm } from '../questionForm'
import { QuestionsList } from '../questionsList'
import { useIsAdmin } from '../hooks/useIsAdmin'
import { useQnaList } from '../hooks/useQnaList'

const QnaTabList = styled(TabList)`
  border-bottom: 5px solid var(--color-primary);
  margin-bottom: ${rhythm(1)};
`

const QnaTab = styled(Tab)`
  color: var(--color-text);
  background: none;
  border: none;
  padding: 0 ${rhythm(0.5)};
  line-height: ${rhythm(2)};

  &[aria-selected='true'] {
    background-color: var(--color-primary);
    color: #000;
  }
`

const FilterLabel = styled.label`
  display: block;
  margin-bottom: ${rhythm(0.25)};
`

const StatusMessage = styled.p`
  margin-bottom: ${rhythm(0.75)};
`

const SubmissionStatus = styled.p`
  margin-bottom: ${rhythm(0.75)};

  &:empty {
    margin-bottom: 0;
  }
`

const ModerationHeading = styled.h2`
  font-size: 1rem;
`

const QnaAsyncContainerContent: FunctionComponent = () => {
  const [list, allTalks, loading] = useQnaList()
  const tab = useTabState()
  const isAdmin = useIsAdmin()
  const sessionId = useContext(SessionContext)
  const [selectedTalk, selectTalk] = useState('Все вопросы')
  const [submissionCount, setSubmissionCount] = useState(0)
  const handleTalkChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    selectTalk(event.target.value)
  }

  if (!sessionId) {
    return <p>В настоящий момент вопросы не принимаются.</p>
  }

  if (selectedTalk !== 'Все вопросы') {
    list.answered = list.answered.filter(
      question => question.talk === selectedTalk
    )
    list.published = list.published.filter(
      question => question.talk === selectedTalk
    )
  }

  const statusParts = [`Найдено вопросов: ${list.published.length}`]
  if (list.unpublished.length) {
    statusParts.push(`на модерации: ${list.unpublished.length}`)
  }
  if (list.answered.length) {
    statusParts.push(`отвеченных: ${list.answered.length}`)
  }
  const statusText = loading ? 'Загрузка...' : statusParts.join(', ')

  const submissionStatus =
    submissionCount > 0
      ? submissionCount === 1
        ? 'Вопрос отправлен и ожидает модерации.'
        : `Вопрос отправлен и ожидает модерации (${submissionCount}).`
      : ''

  return (
    <>
      <QuestionForm
        onSubmitted={() => setSubmissionCount(count => count + 1)}
      />
      <StatusMessage role="status" aria-live="polite" aria-atomic="true">
        {statusText}
      </StatusMessage>
      <SubmissionStatus role="status" aria-live="polite" aria-atomic="true">
        {submissionStatus}
      </SubmissionStatus>
      {!loading && (
        <>
          <p>
            <FilterLabel htmlFor="qna-talk-filter">
              Фильтр по докладу
            </FilterLabel>
            <Select
              id="qna-talk-filter"
              value={selectedTalk}
              onChange={handleTalkChange}
            >
              <option value="Все вопросы">Все вопросы</option>
              {allTalks.map(talk => (
                <option
                  key={talk.title}
                  value={`${talk.title}, ${talk.speaker}`}
                >
                  {talk.title}, {talk.speaker}
                </option>
              ))}
            </Select>
          </p>
          <QnaTabList {...tab} aria-label="Вкладки с вопросами">
            <QnaTab {...tab}>Вопросы</QnaTab>
            {list.answered.length ? <QnaTab {...tab}>Отвеченные</QnaTab> : null}
          </QnaTabList>
          <TabPanel {...tab}>
            {list.unpublished.length ? (
              <>
                <ModerationHeading>На модерации</ModerationHeading>
                <QuestionsList questions={list.unpublished} />
                <hr />
              </>
            ) : null}
            <QuestionsList questions={list.published} />
          </TabPanel>
          {list.answered.length ? (
            <TabPanel {...tab}>
              <QuestionsList questions={list.answered} />
            </TabPanel>
          ) : null}
        </>
      )}
      {isAdmin && (
        <p>
          <strong>Ура, ты админ!</strong>
        </p>
      )}
    </>
  )
}

const QnaAsyncContainer: FunctionComponent = () => (
  <QnaProvider>
    <QnaAsyncContainerContent />
  </QnaProvider>
)

export default QnaAsyncContainer
