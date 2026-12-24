const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const { format } = require('date-fns')
const { ru } = require('date-fns/locale')

if (!require.extensions['.ts']) {
  require.extensions['.ts'] = (mod, filename) => {
    const source = fs.readFileSync(filename, 'utf8')
    const { outputText } = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2019,
        esModuleInterop: true,
      },
    })
    mod._compile(outputText, filename)
  }
}

const { formatQuestionTimestamp } = require(
  path.resolve(__dirname, '../formatQuestionTimestamp.ts')
)

const EXPECTED_RU_GENITIVE_MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

test('formatQuestionTimestamp formats all 12 Russian genitive months identically to date-fns', () => {
  for (let month = 0; month < 12; month++) {
    const timestamp = new Date(2026, month, 14, 16, 5).getTime()
    const expected = `14 ${EXPECTED_RU_GENITIVE_MONTHS[month]} 2026, 16:05`
    const dateFnsOutput = format(new Date(timestamp), 'd MMMM y, HH:mm', {
      locale: ru,
    })

    assert.equal(formatQuestionTimestamp(timestamp), expected)
    assert.equal(formatQuestionTimestamp(timestamp), dateFnsOutput)
  }
})

test('formatQuestionTimestamp formats midnight 00:05 using h23 (not 24:05)', () => {
  const timestamp = new Date(2026, 4, 1, 0, 5).getTime()
  const expected = '1 мая 2026, 00:05'
  const dateFnsOutput = format(new Date(timestamp), 'd MMMM y, HH:mm', {
    locale: ru,
  })

  assert.equal(formatQuestionTimestamp(timestamp), expected)
  assert.equal(formatQuestionTimestamp(timestamp), dateFnsOutput)
})

test('formatQuestionTimestamp formats end-of-day 23:59 identically to date-fns', () => {
  const timestamp = new Date(2026, 11, 31, 23, 59).getTime()
  const expected = '31 декабря 2026, 23:59'
  const dateFnsOutput = format(new Date(timestamp), 'd MMMM y, HH:mm', {
    locale: ru,
  })

  assert.equal(formatQuestionTimestamp(timestamp), expected)
  assert.equal(formatQuestionTimestamp(timestamp), dateFnsOutput)
})

test('formatQuestionTimestamp handles 0 and undefined identically to new Date(created || 0)', () => {
  const dateFnsEpoch = format(new Date(0), 'd MMMM y, HH:mm', { locale: ru })

  assert.equal(formatQuestionTimestamp(0), dateFnsEpoch)
  assert.equal(formatQuestionTimestamp(undefined), dateFnsEpoch)
  assert.equal(formatQuestionTimestamp(), dateFnsEpoch)
})
