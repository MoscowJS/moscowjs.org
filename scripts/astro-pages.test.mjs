import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const repo = fileURLToPath(new URL('..', import.meta.url))
const token = 'secret-directus-token'

const page = (id, slug, template, content = '') => ({
  id,
  slug,
  template,
  title: `Title ${slug}`,
  content,
  status: 'published',
})

const items = {
  pages: [
    page('1', 'cfp', 'cfp', '1. first\n2. second\n\n<b>raw html</b>'),
    page('2', 'qna', 'qna', '# Questions'),
    page('3', 'coc', 'page'),
    page('4', 'events', 'events', '# Мероприятия MoscowJS'),
    page('5', 'speakers', 'speakers', '# Докладчики MoscowJS'),
  ],
  persons: [
    {
      id: 's1',
      status: 'published',
      name: 'Иван Петров',
      role: 'speaker',
      telegram: 'ivan_js',
      email: 'ivan@example.com',
      github: 'ivanjs',
      link: 'https://ivan.dev',
      about: 'Ведущий **фронтенд-разработчик**',
      photo: null,
      talks: [
        {
          talks_id: {
            id: 't0',
            company: 'Яндекс',
            paper: {
              id: 'paper-0',
              title: 'Ранний доклад',
              theses: 'Старые тезисы',
            },
            meetup_id: {
              id: '60',
              slug: 'moscowjs-60',
              title: 'MoscowJS 60',
              date_start: '2024-05-21T19:00:00',
            },
          },
        },
        {
          talks_id: {
            id: 't1',
            company: 'Яндекс',
            paper: {
              id: 'paper-1',
              title: 'Переезд на Astro',
              theses: 'Тезисы про Astro',
            },
            meetup_id: {
              id: '70',
              slug: 'moscowjs-70',
              title: 'MoscowJS 70',
              date_start: '2026-05-21T19:00:00',
            },
          },
        },
      ],
    },
    {
      id: 's2',
      status: 'published',
      name: 'Мария Сидорова',
      role: 'speaker',
      telegram: 'no-tg_999',
      email: '',
      github: '',
      link: '',
      about: '',
      photo: null,
      talks: [],
    },
  ],
  meetups: [
    {
      id: '70',
      slug: 'moscowjs-70',
      title: 'MoscowJS 70',
      title_formatted: 'MoscowJS **70**',
      type: 'offline',
      status: 'подготовка',
      address: 'ул. Льва Толстого, 16',
      date_start: '2026-05-21T19:00:00',
      date_end: '2026-05-21T22:00:00',
      registration_link: '[Регистрация](https://example.com/reg)',
      announcement_short: 'Короткий анонс митапа',
      announcement_long: 'Подробный анонс митапа',
      timetable: true,
      stream_link: 'https://youtube.com/live/mjs70',
      video_link: '',
      venue: { id: 'v1', name: 'Яндекс', slug: 'yandex' },
      companies: [
        { companies_id: { id: 'c1', name: 'Яндекс', slug: 'yandex' } },
      ],
      partners: [
        {
          partners_id: {
            id: 'p1',
            name: 'JS Channel',
            link: 'https://t.me/moscowjs',
            description: 'Канал сообщества',
          },
        },
      ],
      talks: [
        {
          id: 't1',
          company: 'Яндекс',
          scene: 'Главный зал',
          start_time: '19:30:00',
          slides_url: 'https://slides.example.com/1',
          record: 'https://youtu.be/1',
          paper: {
            id: 'paper-1',
            title: 'Переезд на Astro',
            theses: 'Тезисы про Astro',
          },
          speakers: [
            {
              persons_id: {
                id: 's1',
                name: 'Иван Петров',
                photo: null,
                talks: [],
              },
            },
          ],
        },
      ],
    },
  ],
  navigation: [{ id: '1', title: 'Nav item', slug: ['cfp'], order: 1 }],
  config: [
    { name: 'title', value: 'MoscowJS', type: 'meta' },
    { name: 'session', value: 'mjs-test', type: 'qna' },
  ],
}

async function build(t, status = 200) {
  const server = http.createServer((req, res) => {
    const segments = new URL(req.url, 'http://mock').pathname
      .split('/')
      .filter(Boolean)
    const collection = segments[1]
    const id = segments[2]
    const data = id
      ? items[collection]?.find(item => item.id === id)
      : items[collection]
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ data }))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astro-pages-'))
  t.after(() => {
    server.close()
    fs.rmSync(outDir, { recursive: true })
  })
  await promisify(execFile)(
    process.execPath,
    ['node_modules/.bin/astro', 'build', '--outDir', outDir],
    {
      cwd: repo,
      env: {
        ...process.env,
        ASTRO_TELEMETRY_DISABLED: '1',
        DIRECTUS_URL: `http://127.0.0.1:${server.address().port}`,
        DIRECTUS_TOKEN: token,
        GATSBY_BFF_API_URL: 'https://bff.test',
      },
    }
  )
  return outDir
}

test('Astro builds migrated routes from Directus data', async t => {
  const outDir = await build(t)
  const files = fs.readdirSync(outDir, { recursive: true })
  const read = file => fs.readFileSync(path.join(outDir, file), 'utf8')

  const routes = files.filter(
    file => file.endsWith('.html') && !file.startsWith('qna/talk/')
  )
  assert.deepEqual(routes.sort(), [
    'cfp/index.html',
    'events/index.html',
    'events/moscowjs-70/index.html',
    'login/index.html',
    'qna/index.html',
    'speakers/index.html',
    'speakers/ivan-petrov/index.html',
    'speakers/mariya-sidorova/index.html',
  ])

  const cfp = read('cfp/index.html')
  assert.match(cfp, /<title>MoscowJS — Title cfp<\/title>/)
  assert.match(cfp, /<a href="\/cfp\/" aria-current="page"[^>]*>\s*Nav item/)
  assert.match(cfp, /<ol>\s*<li>first<\/li>/)
  assert.match(cfp, /<b>raw html<\/b>/)
  assert.match(cfp, /<astro-island/)

  const events = read('events/index.html')
  assert.match(events, /<title>MoscowJS — Title events<\/title>/)
  assert.match(events, /21 мая 2026, 19:00/)
  assert.match(events, /href="\/events\/moscowjs-70\/"/)
  assert.match(events, /Яндекс/)
  assert.doesNotMatch(events, /<astro-island/)

  const eventDetail = read('events/moscowjs-70/index.html')
  assert.match(eventDetail, /<title>MoscowJS — MoscowJS 70<\/title>/)
  assert.match(eventDetail, /ул\. Льва Толстого, 16/)
  assert.match(eventDetail, /Трансляция/)
  assert.match(eventDetail, /youtube\.com\/live\/mjs70/)
  assert.match(eventDetail, /Регистрация, кофе, открытие/)
  assert.match(eventDetail, /Афтепати/)
  assert.match(eventDetail, /О чём будем говорить/)
  assert.match(eventDetail, /href="\/talks\/pereezd-na-astro\/"/)
  assert.match(eventDetail, /href="\/speakers\/ivan-petrov\/"/)
  assert.match(eventDetail, /Партнеры мероприятия/)
  assert.match(eventDetail, /JS Channel/)
  assert.doesNotMatch(eventDetail, /<astro-island/)

  const speakers = read('speakers/index.html')
  assert.match(speakers, /<title>MoscowJS — Title speakers<\/title>/)
  assert.match(speakers, /Докладчики MoscowJS/)
  assert.match(speakers, /href="\/speakers\/ivan-petrov\/"/)
  assert.match(speakers, /Яндекс/)
  assert.doesNotMatch(speakers, /<astro-island/)
  assert.doesNotMatch(speakers, /<script/)

  const speakerDetail = read('speakers/ivan-petrov/index.html')
  assert.match(speakerDetail, /<title>MoscowJS — Иван Петров<\/title>/)
  assert.match(speakerDetail, /<strong>фронтенд-разработчик<\/strong>/)
  assert.match(speakerDetail, /href="https:\/\/t\.me\/ivan_js"/)
  assert.match(speakerDetail, /href="mailto:ivan@example\.com"/)
  assert.match(speakerDetail, /href="https:\/\/github\.com\/ivanjs"/)
  assert.match(speakerDetail, /href="https:\/\/ivan\.dev"/)
  assert.match(speakerDetail, /Доклады/)
  assert.match(speakerDetail, /href="\/events\/moscowjs-70\/"/)
  assert.match(speakerDetail, /href="\/talks\/pereezd-na-astro\/"/)
  assert.ok(
    speakerDetail.indexOf('Переезд на Astro') <
      speakerDetail.indexOf('Ранний доклад')
  )
  assert.doesNotMatch(speakerDetail, /<astro-island/)
  assert.doesNotMatch(speakerDetail, /<script/)

  const speakerNoTg = read('speakers/mariya-sidorova/index.html')
  assert.match(speakerNoTg, /<title>MoscowJS — Мария Сидорова<\/title>/)
  assert.doesNotMatch(speakerNoTg, /no-tg_/)
  assert.doesNotMatch(speakerNoTg, /telegram:/)
  assert.doesNotMatch(speakerNoTg, /<astro-island/)
  assert.doesNotMatch(speakerNoTg, /<script/)

  assert.match(read('qna/index.html'), /mjs-test/)
  assert.match(read('qna/talk/0/index.html'), /content="noindex, nofollow"/)

  const code = files
    .filter(file => /\.(html|js)$/.test(file))
    .map(read)
    .join('\n')
  assert.ok(code.includes('https://bff.test'))
  assert.ok(!code.includes('process.env.GATSBY_BFF_API_URL'))
  assert.ok(!code.includes(token))
})

test('the build fails when Directus is not available', async t => {
  await assert.rejects(build(t, 503), /status 503/)
})
