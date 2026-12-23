import React, {
  FormEventHandler,
  FunctionComponent,
  useRef,
  useState,
} from 'react'
import { Textarea, Input, Button, Select } from '../../../components/forms'
import { Modal } from '../../../components/layout/modal'
import styled from 'styled-components'
import { rhythm } from '../../../utils/typography'
import { useDialogState, DialogDisclosure } from 'reakit/Dialog'
import { useAdd } from '../../../features/qna'
import { allTalks } from '../talks'

const TriggerButton = styled.button`
  cursor: pointer;
  background: none;
  border: none;
  padding: ${rhythm(0.25)} 0;

  color: var(--color-text);
  border-bottom: 1px solid var(--color-primary);
  width: 100%;
  margin-bottom: ${rhythm(1)};
  text-align: left;

  &:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }
`

const DialogTitle = styled.h2`
  font-size: ${rhythm(0.9)};
  margin-top: 0;
  margin-bottom: ${rhythm(0.75)};
  padding-right: 2.25rem;
`

const FieldLabel = styled.label`
  display: block;
  margin-bottom: ${rhythm(0.25)};
`

const ErrorAlert = styled.div`
  color: #b00020;
  margin-bottom: ${rhythm(0.75)};
  font-weight: 600;

  body:not(.light-mode) & {
    color: #ff8a80;
  }
`

const FullWidthInput = styled(Input)`
  width: 100%;
`

const FullWidthTextarea = styled(Textarea)`
  width: 100%;
`
export type QuestionFormData = {
  question: string
  author: string
  contacts: string
  talk: string
}

export type QuestionFormProps = {
  onSubmitted?: () => void
}

export const QuestionForm: FunctionComponent<QuestionFormProps> = ({
  onSubmitted,
}) => {
  const [disabled, setDisabled] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const add = useAdd()
  const form = useRef<HTMLFormElement>(null)
  const dialog = useDialogState({ animated: 250 })
  const talks = allTalks.filter(talk => talk.timeEnd > +new Date())

  const handleSubmit: FormEventHandler<HTMLFormElement> = event => {
    event.preventDefault()
    if (!add) {
      return
    }

    const formElement = event.currentTarget
    setDisabled(true)
    setError(null)

    const formData = new FormData(formElement)
    const result: any = {}

    formData.forEach((value, name) => (result[name] = value || ''))

    Promise.resolve(add(result))
      .then(() => {
        if (form.current) {
          formElement.reset()
          setDisabled(false)
          setError(null)
          dialog.hide()
          onSubmitted?.()
        }
      })
      .catch(() => {
        if (form.current) {
          setDisabled(false)
          setError('Не удалось отправить вопрос. Попробуйте ещё раз.')
        }
      })
  }

  if (!add) {
    return null
  }

  return (
    <>
      <DialogDisclosure {...dialog} as={TriggerButton} type="button">
        Добавь свой вопрос
      </DialogDisclosure>

      <Modal dialog={dialog} aria-labelledby="question-form-title">
        <DialogTitle id="question-form-title">Задать вопрос</DialogTitle>
        <form ref={form} action="/" onSubmit={handleSubmit}>
          <p>
            <FieldLabel htmlFor="question-form-question">
              Твой вопрос
            </FieldLabel>
            <FullWidthTextarea
              id="question-form-question"
              rows={3}
              required={true}
              placeholder="Твой вопрос"
              name="question"
              disabled={disabled}
            />
          </p>

          <p>
            <FieldLabel htmlFor="question-form-talk">Выбери доклад:</FieldLabel>
            <Select
              id="question-form-talk"
              name="talk"
              required
              disabled={disabled}
            >
              {talks.map(talk => (
                <option
                  key={talk.title}
                  value={`${talk.title}, ${talk.speaker}`}
                >
                  {talk.title}, {talk.speaker}
                </option>
              ))}
            </Select>
          </p>

          <p>
            <FieldLabel htmlFor="question-form-author">
              Имя (необязательно)
            </FieldLabel>
            <FullWidthInput
              id="question-form-author"
              name="author"
              autoComplete="name"
              placeholder="Имя (необязательно)"
              disabled={disabled}
            />
          </p>

          <p>
            <FieldLabel htmlFor="question-form-contacts">
              Контакты (необязательно)
            </FieldLabel>
            <FullWidthInput
              id="question-form-contacts"
              name="contacts"
              aria-describedby="question-form-contacts-hint"
              placeholder="Контакты (необязательно)"
              disabled={disabled}
            />
          </p>

          <p>
            <small id="question-form-contacts-hint">
              Контактные данные не публикуются и используются для связи с
              авторами лучших вопросов
            </small>
          </p>

          <ErrorAlert role="alert">{error}</ErrorAlert>

          <p>
            <Button type="submit" disabled={disabled}>
              Отправить
            </Button>
          </p>
        </form>
      </Modal>
    </>
  )
}
