import React, { useState, type FunctionComponent } from 'react'
import styled from 'styled-components'

import { Button, CheckboxToggle, Input, Textarea } from '../../components/forms'
import { rhythm } from '../../utils/typography'

const YellowStar = styled.sup`
  color: var(--color-links);
`

const FormGroup = styled.div`
  margin-bottom: ${rhythm(0.5)};
`

const FieldHint = styled.div`
  margin-bottom: ${rhythm(0.25)};
`

const FullWidthInput = styled(Input)`
  width: 100%;
`

const FullWidthTextarea = styled(Textarea)`
  width: 100%;
`

const StatusBanner = styled.div<{ $success: boolean }>`
  margin-top: 16px;
  padding: 12px;
  border-radius: 4px;
  background-color: ${({ $success }) => ($success ? '#d4edda' : '#f8d7da')};
  color: ${({ $success }) => ($success ? '#155724' : '#721c24')};
  border: 1px solid ${({ $success }) => ($success ? '#c3e6cb' : '#f5c6cb')};
`

const ACCEPT_ERROR_MESSAGE =
  'Необходимо согласиться с правилами поведения MoscowJS'

const CfpAsyncContainer: FunctionComponent = () => {
  const [isChecked, setIsChecked] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    contacts: '',
    title: '',
    theses: '',
    message: '',
    accept: 'false',
  })
  const [submitStatus, setSubmitStatus] = useState<{
    success?: boolean
    message?: string
    field?: 'accept'
  } | null>(null)

  const handleCheckboxChange = () => {
    const nextChecked = !isChecked
    setIsChecked(nextChecked)
    setFormData(prev => ({ ...prev, accept: nextChecked ? 'true' : 'false' }))
    if (nextChecked && submitStatus?.field === 'accept') {
      setSubmitStatus(null)
    }
  }

  const handleAcceptInvalid = (e: React.InvalidEvent<HTMLInputElement>) => {
    e.preventDefault()
    setSubmitStatus({
      success: false,
      field: 'accept',
      message: ACCEPT_ERROR_MESSAGE,
    })
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleTextareaChange = (
    e: React.SyntheticEvent<HTMLTextAreaElement>
  ) => {
    const { name, value } = e.currentTarget
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isChecked) {
      setSubmitStatus({
        success: false,
        field: 'accept',
        message: ACCEPT_ERROR_MESSAGE,
      })
      return
    }

    setIsSubmitting(true)
    setSubmitStatus(null)

    try {
      const response = await fetch(
        `${process.env.GATSBY_BFF_API_URL}/api/v1/cfp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        }
      )

      if (response.ok) {
        setSubmitStatus({
          success: true,
          message:
            'Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.',
        })
        setFormData({
          name: '',
          contacts: '',
          title: '',
          theses: '',
          message: '',
          accept: 'false',
        })
        setIsChecked(false)
      } else {
        const errorData = await response.json().catch(() => null)
        setSubmitStatus({
          success: false,
          message:
            errorData?.message ||
            'Произошла ошибка при отправке заявки. Пожалуйста, попробуйте еще раз.',
        })
      }
    } catch (error) {
      setSubmitStatus({
        success: false,
        message:
          'Произошла ошибка при отправке заявки. Пожалуйста, попробуйте еще раз.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isAcceptInvalid = submitStatus?.field === 'accept' && !isChecked

  return (
    <>
      <h2>Call for Papers</h2>
      <form role="form" onSubmit={handleSubmit}>
        <p>
          <small>
            Поля, отмеченные <YellowStar aria-hidden="true">*</YellowStar>,
            обязательны для заполнения.
          </small>
        </p>

        <FormGroup>
          <label htmlFor="cfp-name">
            Как к тебе обращаться? <YellowStar aria-hidden="true">*</YellowStar>
          </label>
          <FullWidthInput
            required={true}
            name="name"
            id="cfp-name"
            autoComplete="name"
            placeholder="My Name Is"
            value={formData.name}
            onChange={handleInputChange}
          />
        </FormGroup>

        <FormGroup>
          <label htmlFor="cfp-contacts">
            Как с тобой лучше связаться?{' '}
            <YellowStar aria-hidden="true">*</YellowStar>
          </label>
          <FieldHint>
            <small id="cfp-contacts-hint">
              Укажите удобный для тебя вид связи. Например, @my-telegram-id
            </small>
          </FieldHint>
          <FullWidthInput
            required={true}
            name="contacts"
            id="cfp-contacts"
            aria-describedby="cfp-contacts-hint"
            placeholder="@my-telegram-id"
            value={formData.contacts}
            onChange={handleInputChange}
          />
        </FormGroup>

        <FormGroup>
          <label htmlFor="cfp-title">
            Название доклада <YellowStar aria-hidden="true">*</YellowStar>
          </label>
          <FullWidthInput
            required={true}
            name="title"
            id="cfp-title"
            placeholder="My awesome speech"
            value={formData.title}
            onChange={handleInputChange}
          />
        </FormGroup>

        <FormGroup>
          <label htmlFor="cfp-theses">
            О чем будешь рассказывать?{' '}
            <YellowStar aria-hidden="true">*</YellowStar>
          </label>
          <FieldHint>
            <small id="cfp-theses-hint">
              Напиши основные тезисы или идею твоего доклада. Всего пара-тройка
              предложений, но организаторам будет намного понятней.
            </small>
          </FieldHint>
          <FullWidthTextarea
            id="cfp-theses"
            aria-describedby="cfp-theses-hint"
            required={true}
            rows={3}
            name="theses"
            placeholder="Theses #1 ..."
            value={formData.theses}
            onChange={handleTextareaChange}
          />
        </FormGroup>

        <FormGroup>
          <label htmlFor="cfp-message">Дополнительная информация</label>
          <FieldHint>
            <small id="cfp-message-hint">
              Любая информация, которой ты хотел бы поделиться с организаторами.
            </small>
          </FieldHint>
          <FullWidthTextarea
            id="cfp-message"
            aria-describedby="cfp-message-hint"
            rows={3}
            name="message"
            placeholder="Extra information ..."
            value={formData.message}
            onChange={handleTextareaChange}
          />
        </FormGroup>

        <FormGroup>
          <label htmlFor="cfp-accept">
            Отправляя эту заявку я соглашаюсь с Правилами поведения MoscowJS
            <YellowStar aria-hidden="true"> *</YellowStar>
          </label>
          <br />
          <CheckboxToggle
            checked={isChecked}
            onChange={handleCheckboxChange}
            onInvalid={handleAcceptInvalid}
            required={true}
            name="accept"
            id="cfp-accept"
            aria-invalid={isAcceptInvalid ? 'true' : undefined}
            aria-describedby={isAcceptInvalid ? 'cfp-accept-error' : undefined}
          />
        </FormGroup>

        <FormGroup>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Отправляется...' : 'Отправить'}
          </Button>
        </FormGroup>

        <div
          id={isAcceptInvalid ? 'cfp-accept-error' : undefined}
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
        >
          {submitStatus && !submitStatus.success && (
            <StatusBanner $success={false}>{submitStatus.message}</StatusBanner>
          )}
        </div>

        <div role="status" aria-live="polite" aria-atomic="true">
          {submitStatus && submitStatus.success && (
            <StatusBanner $success={true}>{submitStatus.message}</StatusBanner>
          )}
        </div>
      </form>
    </>
  )
}

export default CfpAsyncContainer
