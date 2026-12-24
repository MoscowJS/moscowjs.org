const questionTimestampFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function formatQuestionTimestamp(created?: number): string {
  const parts = questionTimestampFormatter.formatToParts(new Date(created || 0))
  let day = ''
  let month = ''
  let year = ''
  let hour = ''
  let minute = ''

  for (const part of parts) {
    if (part.type === 'day') day = part.value
    else if (part.type === 'month') month = part.value
    else if (part.type === 'year') year = part.value
    else if (part.type === 'hour') hour = part.value
    else if (part.type === 'minute') minute = part.value
  }

  return `${day} ${month} ${year}, ${hour}:${minute}`
}
