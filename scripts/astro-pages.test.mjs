import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import sharp from 'sharp'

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

const meetup = (num, overrides = {}) => ({
  id: `meetup-${num}`,
  title: `MoscowJS ${num}`,
  type: 'offline',
  address: 'Москва, ул. Тверская, 1',
  status: num === 73 ? 'анонсирован' : 'завершен',
  date_start: `2026-0${Math.min(num - 67, 9)}-15T19:00:00`,
  date_end: `2026-0${Math.min(num - 67, 9)}-15T22:00:00`,
  title_formatted: null,
  registration_link: null,
  announcement_short: `Анонс митапа **MoscowJS ${num}**`,
  announcement_long: null,
  slug: `moscowjs-${num}`,
  stream_link: 'https://youtube.com/watch?v=test',
  video_link: null,
  talks: [],
  venue: null,
  companies: [{ companies_id: { id: 'c1', name: 'TestCo', slug: 'testco' } }],
  partners: [],
  ...overrides,
})

const items = {
  pages: [
    page('1', 'cfp', 'cfp', '1. first\n2. second\n\n<b>raw html</b>'),
    page('2', 'qna', 'qna', '# Questions'),
    page(
      '3',
      'coc',
      'page',
      '# Code of Conduct\n\nЧитайте [правила](https://moscowjs.org/coc/).'
    ),
    page('4', 'events', 'events', '# Мероприятия MoscowJS'),
    page('5', 'contacts', 'contacts', '# Контакты\n\nПишите нам.'),
    page('6', 'speakers', 'speakers', '# Докладчики MoscowJS'),
  ],
  persons: [
    {
      id: 'p-org-1',
      status: 'published',
      name: 'Анна Организатор',
      role: 'organizer',
      about: 'Ведет **митапы** и [сообщество](https://moscowjs.org).',
      email: 'anna@moscowjs.org',
      telegram: 'anna_js',
      github: null,
      link: null,
      photo: { id: 'photo-org-1', width: 200, height: 200, filesize: 1024 },
      talks: [],
    },
    {
      id: 'p-org-2',
      status: 'published',
      name: 'Борис Безфото',
      role: 'organizer',
      about: '',
      email: null,
      telegram: 'no-tg_999',
      github: null,
      link: null,
      photo: null,
      talks: [],
    },
    {
      id: 'p-alumni-1',
      status: 'published',
      name: 'Виктор Бывший',
      role: 'alumni_organizer',
      about: null,
      email: null,
      telegram: null,
      github: null,
      link: null,
      photo: { id: 'photo-alumni-1', width: 200, height: 200, filesize: 1024 },
      talks: [],
    },
    {
      id: 'p-alumni-2',
      status: 'published',
      name: 'Галина Бывшая',
      role: 'alumni_organizer',
      about: null,
      email: null,
      telegram: null,
      github: null,
      link: null,
      photo: null,
      talks: [],
    },
    {
      id: 'p-vol-1',
      status: 'published',
      name: 'Дмитрий Волонтер',
      role: 'volunteer',
      about: null,
      email: null,
      telegram: null,
      github: null,
      link: null,
      photo: null,
      talks: [],
    },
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
            slides_url: 'https://slides.example.com/1',
            record: 'https://youtu.be/1',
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
    meetup(73, {
      title_formatted:
        'MoscowJS *73* `live` [nested](https://example.com/nested)',
    }),
    meetup(72),
    meetup(71),
    meetup(70, {
      id: '70',
      title_formatted: 'MoscowJS **70** `astro` <a href="/bad">inner</a>',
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
        {
          partners_id: {
            id: 'p2',
            name: 'Logo Partner',
            link: 'logo',
            description: 'Партнер без ссылки',
          },
        },
        {
          partners_id: {
            id: 'p3',
            name: 'Invalid Link Partner',
            link: 'javascript:alert(1)',
            description: 'Партнер с невалидной ссылкой',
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
        {
          id: 't3',
          company: '',
          scene: 'Главный зал',
          start_time: '20:30:00',
          slides_url: '',
          record: '',
          paper: {
            id: 'paper-3',
            title: 'Доклад без спикеров',
            theses: 'Описание доклада без спикеров',
          },
          speakers: [],
        },
      ],
    }),
    meetup(69),
    meetup(68),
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
        theses: 'Тезисы про **Astro**',
      },
      speakers: [
        {
          persons_id: {
            id: 's1',
            name: 'Иван Петров',
            photo: null,
            talks: [{ talks_id: { company: 'Яндекс' } }],
          },
        },
      ],
      meetup_id: {
        id: '70',
        slug: 'moscowjs-70',
        title: 'MoscowJS 70',
        date_start: '2026-05-21T19:00:00',
      },
    },
    {
      id: 't2',
      company: 'Ignored',
      scene: 'Главный зал',
      start_time: '20:00:00',
      slides_url: '',
      record: 'https://youtu.be/2',
      paper: {
        id: 'paper-2',
        title: 'Парный доклад',
        theses: 'Два спикера на сцене',
      },
      speakers: [
        {
          persons_id: {
            id: 's1',
            name: 'Иван Петров',
            photo: null,
            talks: [
              { talks_id: { company: 'Яндекс' } },
              { talks_id: { company: ' Яндекс ' } },
              { talks_id: null },
            ],
          },
        },
        {
          persons_id: {
            id: 's2',
            name: 'Мария Сидорова',
            photo: null,
            talks: [
              { talks_id: { company: '' } },
              { talks_id: { company: 'Авито' } },
            ],
          },
        },
      ],
      meetup_id: null,
    },
    {
      id: 't3',
      company: '',
      scene: 'Главный зал',
      start_time: '20:30:00',
      slides_url: '',
      record: '',
      paper: {
        id: 'paper-3',
        title: 'Доклад без спикеров',
        theses: 'Описание доклада без спикеров',
      },
      speakers: [],
      meetup_id: {
        id: '70',
        slug: 'moscowjs-70',
        title: 'MoscowJS 70',
        date_start: '2026-05-21T19:00:00',
      },
    },
    {
      id: 't4',
      company: '',
      scene: '',
      start_time: '',
      slides_url: '',
      record: '',
      paper: null,
      speakers: [],
      meetup_id: null,
    },
    {
      id: 't5',
      company: '',
      scene: '',
      start_time: '',
      slides_url: '',
      record: '',
      paper: {
        id: 'paper-5',
        title: '',
        theses: 'Доклад с пустым заголовком',
      },
      speakers: [],
      meetup_id: null,
    },
  ],
  navigation: [{ id: '1', title: 'Nav item', slug: ['cfp'], order: 1 }],
  config: [
    { name: 'title', value: 'MoscowJS', type: 'meta' },
    { name: 'session', value: 'mjs-test', type: 'qna' },
  ],
}

async function build(t, status = 200, customItems = items) {
  const image = await sharp({
    create: { width: 400, height: 300, channels: 3, background: '#222222' },
  })
    .png()
    .toBuffer()

  const requests = []
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://mock')
    requests.push({
      method: req.method,
      pathname: url.pathname,
      search: url.search,
    })
    const [kind, target, id] = url.pathname.split('/').filter(Boolean)

    if (status !== 200) {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ data: undefined }))
      return
    }

    if (kind === 'assets') {
      res.writeHead(200, { 'Content-Type': 'image/png' })
      res.end(image)
      return
    }

    if (kind === 'files') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(
        JSON.stringify({
          data: {
            id: target,
            width: 2560,
            height: 800,
            filesize: image.length,
          },
        })
      )
      return
    }

    if (
      kind === 'items' &&
      target === 'meetups' &&
      url.searchParams.has('aggregate[count]')
    ) {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ data: [{ count: { id: 73 } }] }))
      return
    }

    let data = id
      ? customItems[target]?.find(item => item.id === id)
      : customItems[target]
    if (!id && target === 'persons') {
      const filter = url.searchParams.get('filter') ?? ''
      if (filter.includes('organizer')) {
        data = customItems.persons.filter(person =>
          ['organizer', 'alumni_organizer', 'volunteer'].includes(person.role)
        )
      } else if (filter.includes('talks')) {
        data = customItems.persons.filter(person => person.role === 'speaker')
      }
    }
    if (!id && Array.isArray(data)) {
      const limitParam = url.searchParams.get('limit')
      const offsetParam = url.searchParams.get('offset')
      const limit = limitParam !== null ? Number(limitParam) : -1
      const offset = offsetParam !== null ? Number(offsetParam) : 0
      if (limit > 0) {
        data = data.slice(offset, offset + limit)
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json' })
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
  return { outDir, requests }
}

test('Astro builds the migrated routes including home page and events from Directus data', async t => {
  const { outDir, requests } = await build(t)
  const perItemDetailRequests = requests.filter(
    request =>
      request.method === 'GET' &&
      /^\/items\/(meetups|persons|talks)\/[^/]+$/.test(request.pathname)
  )
  assert.deepEqual(
    perItemDetailRequests,
    [],
    `Expected zero per-item detail requests during astro build, got: ${perItemDetailRequests
      .map(request => `${request.method} ${request.pathname}`)
      .join(', ')}`
  )
  const files = fs.readdirSync(outDir, { recursive: true })
  const read = file => fs.readFileSync(path.join(outDir, file), 'utf8')

  const routes = files.filter(
    file => file.endsWith('.html') && !file.startsWith('qna/talk/')
  )
  assert.deepEqual(routes.sort(), [
    'cfp/index.html',
    'coc/index.html',
    'contacts/index.html',
    'events/index.html',
    'events/moscowjs-68/index.html',
    'events/moscowjs-69/index.html',
    'events/moscowjs-70/index.html',
    'events/moscowjs-71/index.html',
    'events/moscowjs-72/index.html',
    'events/moscowjs-73/index.html',
    'index.html',
    'login/index.html',
    'qna/index.html',
    'speakers/anna-organizator/index.html',
    'speakers/boris-bezfoto/index.html',
    'speakers/dmitrij-volonter/index.html',
    'speakers/galina-byvshaya/index.html',
    'speakers/index.html',
    'speakers/ivan-petrov/index.html',
    'speakers/mariya-sidorova/index.html',
    'speakers/viktor-byvshij/index.html',
    'talks/doklad-bez-spikerov/index.html',
    'talks/parnyj-doklad/index.html',
    'talks/pereezd-na-astro/index.html',
  ])

  const home = read('index.html')
  assert.match(home, /<title>MoscowJS — Главная<\/title>/)
  assert.match(
    home,
    /<body[^>]*>\s*<a class="skip-link" href="#main-content"[^>]*>Перейти к основному содержимому<\/a>/
  )
  assert.match(home, /<header class="header header--over-hero"/)
  assert.match(home, /<nav aria-label="Основная навигация"/)
  assert.match(home, /<main id="main-content" tabindex="-1"/)
  assert.match(home, /<div class="hero-background"/)
  assert.doesNotMatch(home, /<article class="hero-background"/)
  const homeHeaderIdx = home.indexOf('<header')
  const homeMainIdx = home.indexOf('<main id="main-content"')
  const homeHeroIdx = home.indexOf('class="hero-background"')
  const homeMainEndIdx = home.indexOf('</main>')
  const homeFeaturedIdx = home.indexOf('MoscowJS 73')
  assert.ok(homeHeaderIdx !== -1 && homeHeaderIdx < homeMainIdx)
  assert.ok(homeMainIdx < homeHeroIdx && homeHeroIdx < homeMainEndIdx)
  assert.ok(homeMainIdx < homeFeaturedIdx && homeFeaturedIdx < homeMainEndIdx)
  assert.match(home, /<h1[^>]*class="logo-text"[^>]*>MoscowJS<\/h1>/)
  const homeEventTitle = home.match(
    /<h2[^>]*class="event-title"[^>]*>[\s\S]*?<\/h2>/
  )?.[0]
  assert.ok(homeEventTitle)
  assert.match(
    homeEventTitle,
    /<a href="\/events\/moscowjs-73\/"[^>]*>MoscowJS <em>73<\/em> <code>live<\/code> nested<\/a>/
  )
  assert.doesNotMatch(homeEventTitle, /<p\b/)
  assert.doesNotMatch(home, /<h5\b/)
  assert.match(
    home,
    /<h2[^>]*class="section-heading"[^>]*>Для докладчиков<\/h2>/
  )
  assert.match(
    home,
    /<a href="\/cfp\/"[^>]*>\s*Подать заявку и ознакомиться с информацией для спикеров\s*<\/a>/
  )
  assert.doesNotMatch(home, /<a href="\/cfp\/"[^>]*>тут<\/a>/)
  assert.match(
    home,
    /<a href="https:\/\/youtube\.com\/watch\?v=test"[^>]*>Смотреть трансляцию на YouTube<\/a>/
  )
  assert.match(
    home,
    /<h2[^>]*class="section-heading"[^>]*>Предыдущие мероприятия<\/h2>/
  )
  for (const num of [72, 71, 70, 69, 68]) {
    assert.match(
      home,
      new RegExp(
        `<h3[^>]*class="event-header"[^>]*>[\\s\\S]*?href="/events/moscowjs-${num}/"`
      )
    )
  }
  assert.match(home, /href="\/events\/"[^>]*>Все мероприятия \(73\)<\/a>/)
  assert.match(
    home,
    /<details class="mobile-menu"[^>]*>\s*<summary aria-label="Меню"[^>]*>\s*<svg[^>]*aria-hidden="true"[^>]*focusable="false"[^>]*>/
  )
  assert.match(
    home,
    /<details class="mobile-menu"[^>]*>[\s\S]*?<ul class="mobile-menu-list"[^>]*>\s*<li[^>]*>\s*<a href="\/cfp\/"[^>]*>\s*Nav item\s*<\/a>\s*<\/li>\s*<\/ul>\s*<\/details>/
  )
  assert.match(
    home,
    /<script type="module">[^<]*\.mobile-menu[^<]*Escape[^<]*focusout[^<]*<\/script>/
  )
  assert.match(
    home,
    /<nav class="footer-menu" aria-label="Навигация в подвале"[^>]*>\s*<ul[^>]*>\s*<li[^>]*>\s*<a href="\/cfp\/"[^>]*>Nav item<\/a>\s*<\/li>\s*<\/ul>\s*<\/nav>/
  )
  assert.match(
    home,
    /<nav class="social" aria-label="Социальные сети"[^>]*>\s*<ul[^>]*>\s*<li[^>]*>\s*<a href="https:\/\/t\.me\/moscowjs" aria-label="Telegram MoscowJS"[^>]*>\s*<svg[^>]*aria-hidden="true"[^>]*focusable="false"[^>]*>[\s\S]*?<a href="https:\/\/www\.youtube\.com\/c\/moscowjs" aria-label="YouTube MoscowJS"[^>]*>\s*<svg[^>]*aria-hidden="true"[^>]*focusable="false"[^>]*>[\s\S]*?<a href="https:\/\/twitter\.com\/moscowjs" aria-label="Twitter MoscowJS"[^>]*>\s*<svg[^>]*aria-hidden="true"[^>]*focusable="false"[^>]*>[\s\S]*?<\/ul>\s*<\/nav>/
  )
  assert.doesNotMatch(home, /<nav class="social"[^>]*>[\s\S]*?\btitle="/)
  assert.ok(!home.includes('<astro-island'))

  const cfp = read('cfp/index.html')
  assert.match(cfp, /<title>MoscowJS — Title cfp<\/title>/)
  assert.match(
    cfp,
    /<body[^>]*>\s*<a class="skip-link" href="#main-content"[^>]*>Перейти к основному содержимому<\/a>/
  )
  assert.match(cfp, /<header class="header"/)
  assert.doesNotMatch(cfp, /header--over-hero/)
  assert.match(cfp, /<main id="main-content" tabindex="-1" class="container"/)
  assert.match(cfp, /<nav aria-label="Основная навигация"/)
  assert.match(cfp, /<nav class="footer-menu" aria-label="Навигация в подвале"/)
  assert.match(cfp, /<nav class="social" aria-label="Социальные сети"/)
  assert.match(cfp, /<span[^>]*class="logo-text"[^>]*>MoscowJS<\/span>/)
  assert.doesNotMatch(cfp, /<h2[^>]*>MoscowJS<\/h2>/)
  assert.ok(!cfp.includes('class="hero-background"'))
  assert.match(cfp, /<a href="\/cfp\/" aria-current="page"[^>]*>\s*Nav item/)
  assert.match(
    cfp,
    /<ul class="mobile-menu-list"[^>]*>\s*<li[^>]*>\s*<a href="\/cfp\/" aria-current="page"[^>]*>\s*Nav item\s*<\/a>\s*<\/li>\s*<\/ul>/
  )
  assert.match(cfp, /<ol>\s*<li>first<\/li>/)
  assert.match(cfp, /<b>raw html<\/b>/)
  assert.doesNotMatch(cfp, /<astro-island/)
  assert.doesNotMatch(cfp, /Загрузка\.\.\./)
  assert.match(
    cfp,
    /<form\b[^>]*role="form"[^>]*data-api-url="https:\/\/bff\.test"/
  )
  for (const id of [
    'cfp-name',
    'cfp-contacts',
    'cfp-title',
    'cfp-theses',
    'cfp-message',
    'cfp-accept',
  ]) {
    assert.match(cfp, new RegExp(`id="${id}"`))
    assert.match(cfp, new RegExp(`for="${id}"`))
  }
  assert.match(cfp, /role="alert"[^>]*aria-live="assertive"/)
  assert.match(cfp, /role="status"[^>]*aria-live="polite"/)

  const measurePageJs = html => {
    let totalBytes = 0
    for (const match of html.matchAll(
      /<script\b([^>]*)>([\s\S]*?)<\/script>/g
    )) {
      const attrs = match[1]
      const inlineBody = match[2]
      const srcMatch = attrs.match(/\bsrc="([^"]+)"/)
      if (srcMatch) {
        const assetPath = srcMatch[1].replace(/^\//, '')
        const content = read(assetPath)
        totalBytes += Buffer.byteLength(content, 'utf8')
        assert.doesNotMatch(
          assetPath,
          /react|styled-components|reakit|client\./i,
          `unexpected React/styled-components/reakit script on /cfp/: ${assetPath}`
        )
        assert.doesNotMatch(
          content,
          /react-dom|styled-components|reakit/i,
          `unexpected React/styled-components/reakit bundle content in ${assetPath}`
        )
      } else {
        totalBytes += Buffer.byteLength(inlineBody, 'utf8')
      }
    }
    return totalBytes
  }

  const cfpJsBytes = measurePageJs(cfp)
  const cocJsBytes = measurePageJs(read('coc/index.html'))
  const extraCfpJsBytes = cfpJsBytes - cocJsBytes
  assert.ok(
    extraCfpJsBytes < 5 * 1024,
    `expected < 5 KiB extra JS on /cfp/, got ${extraCfpJsBytes} bytes`
  )

  const events = read('events/index.html')
  assert.match(events, /<title>MoscowJS — Title events<\/title>/)
  assert.match(events, /21 мая 2026, 19:00/)
  assert.match(events, /href="\/events\/moscowjs-70\/"/)
  assert.match(events, /Яндекс/)
  assert.doesNotMatch(events, /<astro-island/)

  const eventDetail = read('events/moscowjs-70/index.html')
  assert.match(eventDetail, /<title>MoscowJS — MoscowJS 70<\/title>/)
  assert.match(eventDetail, /<span[^>]*class="logo-text"[^>]*>MoscowJS<\/span>/)
  const detailEventTitle = eventDetail.match(
    /<h1[^>]*class="event-title"[^>]*>[\s\S]*?<\/h1>/
  )?.[0]
  assert.ok(detailEventTitle)
  assert.match(
    detailEventTitle,
    /<a href="\/events\/moscowjs-70\/"[^>]*>MoscowJS <strong>70<\/strong> <code>astro<\/code> inner<\/a>/
  )
  assert.doesNotMatch(detailEventTitle, /<p\b/)
  assert.doesNotMatch(eventDetail, /<h5\b/)
  assert.doesNotMatch(eventDetail, /<h4\b/)
  assert.match(eventDetail, /<p[^>]*class="meta-header"[^>]*>Когда<\/p>/)
  assert.match(
    eventDetail,
    /<h2[^>]*class="timetable-heading"[^>]*>Расписание<\/h2>/
  )
  assert.match(
    eventDetail,
    /<div class="timetable-container" tabindex="0" role="region" aria-label="Расписание мероприятия"/
  )
  assert.match(
    eventDetail,
    /<caption class="sr-only"[^>]*>Расписание мероприятия<\/caption>/
  )
  assert.match(eventDetail, /<th scope="col"[^>]*>Время<\/th>/)
  assert.match(eventDetail, /<th scope="col"[^>]*>Главный зал<\/th>/)
  assert.match(eventDetail, /<th scope="row"[^>]*>19:00<\/th>/)
  assert.match(eventDetail, /<th scope="row"[^>]*>19:30<\/th>/)
  assert.match(eventDetail, /<th scope="row"[^>]*>22:00<\/th>/)
  assert.match(
    eventDetail,
    /<p class="timetable-speakers"[^>]*>Иван Петров<\/p>/
  )
  assert.doesNotMatch(
    eventDetail,
    /<p class="timetable-speakers"[^>]*>\s*<\/p>/
  )
  assert.match(eventDetail, /ул\. Льва Толстого, 16/)
  assert.match(eventDetail, /Трансляция/)
  assert.match(
    eventDetail,
    /<a href="https:\/\/youtube\.com\/live\/mjs70"[^>]*>Смотреть трансляцию на YouTube<\/a>/
  )
  assert.match(
    eventDetail,
    /<div class="meta-icon"[^>]*>\s*<svg[^>]*aria-hidden="true"[^>]*focusable="false"/
  )
  assert.match(eventDetail, /Регистрация, кофе, открытие/)
  assert.match(eventDetail, /Афтепати/)
  assert.match(
    eventDetail,
    /<h2[^>]*class="section-heading"[^>]*>\s*О чём будем говорить\s*<\/h2>/
  )
  assert.match(
    eventDetail,
    /<h3[^>]*class="talk-header"[^>]*>\s*<a href="\/talks\/pereezd-na-astro\/"/
  )
  assert.match(
    eventDetail,
    /<a class="talk-link" href="https:\/\/slides\.example\.com\/1" aria-label="Слайды: Переезд на Astro"[^>]*>\s*Слайды\s*<\/a>/
  )
  assert.match(
    eventDetail,
    /<a class="talk-link" href="https:\/\/youtu\.be\/1" aria-label="Запись: Переезд на Astro"[^>]*>\s*Запись\s*<\/a>/
  )
  assert.match(eventDetail, /href="\/talks\/pereezd-na-astro\/"/)
  assert.match(eventDetail, /href="\/speakers\/ivan-petrov\/"/)
  assert.match(
    eventDetail,
    /<h2[^>]*class="section-heading"[^>]*>Партнеры мероприятия<\/h2>/
  )
  assert.match(
    eventDetail,
    /<h3[^>]*class="partner-header"[^>]*>\s*<a href="https:\/\/t\.me\/moscowjs"[^>]*>JS Channel<\/a>/
  )
  assert.match(
    eventDetail,
    /<h3[^>]*class="partner-header"[^>]*>\s*Logo Partner\s*<\/h3>/
  )
  assert.doesNotMatch(eventDetail, /href="logo"/)
  assert.match(
    eventDetail,
    /<h3[^>]*class="partner-header"[^>]*>\s*Invalid Link Partner\s*<\/h3>/
  )
  assert.doesNotMatch(eventDetail, /href="javascript:alert\(1\)"/)
  assert.match(
    eventDetail,
    /<div class="partner-icon-container"[^>]*>\s*<svg[^>]*aria-hidden="true"[^>]*focusable="false"[^>]*>/
  )
  assert.doesNotMatch(eventDetail, /<astro-island/)

  const coc = read('coc/index.html')
  assert.match(coc, /<title>MoscowJS — Title coc<\/title>/)
  assert.match(coc, /<h1[^>]*>Code of Conduct<\/h1>/)
  assert.match(coc, /href="https:\/\/moscowjs\.org\/coc\/"/)
  assert.doesNotMatch(coc, /<astro-island/)

  const contacts = read('contacts/index.html')
  assert.match(contacts, /<title>MoscowJS — Title contacts<\/title>/)
  assert.match(contacts, /<h1[^>]*>Контакты<\/h1>/)
  assert.match(
    contacts,
    /<h2[^>]*class="section-heading"[^>]*>Организаторы<\/h2>/
  )
  assert.match(
    contacts,
    /<h3[^>]*class="contact-header"[^>]*>Анна Организатор<\/h3>/
  )
  assert.match(contacts, /<strong>митапы<\/strong>/)
  assert.match(contacts, /href="https:\/\/t\.me\/anna_js"/)
  assert.match(contacts, /href="mailto:anna@moscowjs\.org"/)
  assert.doesNotMatch(contacts, /mailto:null|t\.me\/null|no-tg_/)
  assert.match(contacts, /<img[^>]+alt(?:="")?(?=[\s>])/)
  assert.doesNotMatch(contacts, /<img[^>]+alt="Анна Организатор"/)
  assert.match(
    contacts,
    /<h3[^>]*class="contact-header"[^>]*>Борис Безфото<\/h3>/
  )
  assert.match(
    contacts,
    /class="portrait-fallback[^"]*"[^>]*aria-hidden="true"/
  )
  assert.match(
    contacts,
    /<h2[^>]*class="section-heading"[^>]*>Бывшие организаторы<\/h2>/
  )
  assert.doesNotMatch(contacts, /<img[^>]+alt="Виктор Бывший"/)
  assert.match(contacts, /Галина Бывшая/)
  assert.match(contacts, /<h2[^>]*class="section-heading"[^>]*>Волонтеры<\/h2>/)
  assert.match(contacts, /<li[^>]*>Дмитрий Волонтер<\/li>/)
  assert.doesNotMatch(contacts, /<astro-island/)

  const speakers = read('speakers/index.html')
  assert.match(speakers, /<title>MoscowJS — Title speakers<\/title>/)
  assert.match(speakers, /Докладчики MoscowJS/)
  assert.match(speakers, /href="\/speakers\/ivan-petrov\/"/)
  assert.match(speakers, /Яндекс/)
  assert.doesNotMatch(speakers, /<astro-island/)
  assert.doesNotMatch(speakers, /<script[^>]+src=/)

  const speakerDetail = read('speakers/ivan-petrov/index.html')
  assert.match(speakerDetail, /<title>MoscowJS — Иван Петров<\/title>/)
  assert.match(speakerDetail, /<strong>фронтенд-разработчик<\/strong>/)
  assert.match(speakerDetail, /href="https:\/\/t\.me\/ivan_js"/)
  assert.match(speakerDetail, /href="mailto:ivan@example\.com"/)
  assert.match(speakerDetail, /href="https:\/\/github\.com\/ivanjs"/)
  assert.match(
    speakerDetail,
    /<a href="https:\/\/ivan\.dev"[^>]*>Личный сайт \(ivan\.dev\)<\/a>/
  )
  assert.match(
    speakerDetail,
    /<a class="talk-link" href="https:\/\/slides\.example\.com\/1" aria-label="Слайды: Переезд на Astro"[^>]*>\s*Слайды\s*<\/a>/
  )
  assert.match(
    speakerDetail,
    /<a class="talk-link" href="https:\/\/youtu\.be\/1" aria-label="Запись: Переезд на Astro"[^>]*>\s*Запись\s*<\/a>/
  )
  assert.match(
    speakerDetail,
    /class="event-logo-background"[^>]*aria-hidden="true"/
  )
  assert.match(speakerDetail, /<h1[^>]*>Иван Петров<\/h1>/)
  assert.match(speakerDetail, /<h2[^>]*>Доклады<\/h2>/)
  assert.match(
    speakerDetail,
    /<h3[^>]*class="talk-header"[^>]*>\s*<a href="\/talks\/pereezd-na-astro\/"[^>]*>Переезд на Astro<\/a>\s*<\/h3>/
  )
  assert.match(
    speakerDetail,
    /<h3[^>]*class="talk-header"[^>]*>\s*<a href="\/talks\/rannij-doklad\/"[^>]*>Ранний доклад<\/a>\s*<\/h3>/
  )
  assert.doesNotMatch(speakerDetail, /<h2[^>]*class="talk-header"/)
  assert.match(speakerDetail, /href="\/events\/moscowjs-70\/"/)
  assert.match(speakerDetail, /href="\/talks\/pereezd-na-astro\/"/)
  assert.ok(
    speakerDetail.indexOf('Переезд на Astro') <
      speakerDetail.indexOf('Ранний доклад')
  )
  assert.doesNotMatch(speakerDetail, /<astro-island/)
  assert.doesNotMatch(speakerDetail, /<script[^>]+src=/)

  const speakerNoTg = read('speakers/mariya-sidorova/index.html')
  assert.match(speakerNoTg, /<title>MoscowJS — Мария Сидорова<\/title>/)
  assert.doesNotMatch(speakerNoTg, /no-tg_/)
  assert.doesNotMatch(speakerNoTg, /telegram:/)
  assert.doesNotMatch(speakerNoTg, /<astro-island/)
  assert.doesNotMatch(speakerNoTg, /<script[^>]+src=/)

  const talkSingle = read('talks/pereezd-na-astro/index.html')
  assert.match(talkSingle, /<title>MoscowJS — Переезд на Astro<\/title>/)
  assert.match(talkSingle, /<h1[^>]*>.*Переезд на Astro.*<\/h1>/s)
  assert.match(talkSingle, /href="\/events\/moscowjs-70\/"/)
  assert.match(talkSingle, /href="\/talks\/pereezd-na-astro\/"/)
  assert.match(talkSingle, /href="\/speakers\/ivan-petrov\/"/)
  assert.match(talkSingle, /<em[^>]*>Яндекс<\/em>/)
  assert.match(talkSingle, /<strong>Astro<\/strong>/)
  assert.match(talkSingle, /href="https:\/\/slides\.example\.com\/1"/)
  assert.match(talkSingle, /href="https:\/\/youtu\.be\/1"/)
  assert.doesNotMatch(talkSingle, /<astro-island/)
  assert.doesNotMatch(talkSingle, /<script[^>]+src=/)

  const talkMulti = read('talks/parnyj-doklad/index.html')
  assert.match(talkMulti, /<title>MoscowJS — Парный доклад<\/title>/)
  assert.match(talkMulti, /<h1[^>]*>.*Парный доклад.*<\/h1>/s)
  assert.doesNotMatch(talkMulti, /class="talk-meta"/)
  assert.match(talkMulti, /href="\/speakers\/ivan-petrov\/"/)
  assert.match(talkMulti, /href="\/speakers\/mariya-sidorova\/"/)
  assert.match(talkMulti, /<em[^>]*>Яндекс<\/em>/)
  assert.match(talkMulti, /<em[^>]*>Авито<\/em>/)
  assert.doesNotMatch(talkMulti, /Яндекс, Яндекс/)
  assert.doesNotMatch(talkMulti, /\bnull\b|\bundefined\b/)
  assert.doesNotMatch(talkMulti, /<astro-island/)
  assert.doesNotMatch(talkMulti, /<script[^>]+src=/)

  const talkZeroSpeakers = read('talks/doklad-bez-spikerov/index.html')
  assert.match(
    talkZeroSpeakers,
    /<title>MoscowJS — Доклад без спикеров<\/title>/
  )
  assert.match(
    talkZeroSpeakers,
    /<h1[^>]*class="talk-header"[^>]*>.*Доклад без спикеров.*<\/h1>/s
  )
  assert.match(talkZeroSpeakers, /Описание доклада без спикеров/)
  assert.doesNotMatch(talkZeroSpeakers, /<p[^>]*>\s*<\/p>/)
  assert.doesNotMatch(talkZeroSpeakers, /class="talk-image-container"/)
  assert.doesNotMatch(talkZeroSpeakers, /<astro-island/)
  assert.doesNotMatch(talkZeroSpeakers, /<script[^>]+src=/)

  assert.match(read('qna/index.html'), /mjs-test/)
  const qnaTalk = read('qna/talk/0/index.html')
  assert.match(qnaTalk, /content="noindex, nofollow"/)
  assert.match(qnaTalk, /<h1[^>]*class="talk-title"[^>]*>[^<]+<\/h1>/)
  assert.equal((qnaTalk.match(/<h1\b/g) ?? []).length, 1)
  assert.doesNotMatch(qnaTalk, /<h2\b/)

  const login = read('login/index.html')
  assert.match(login, /<title>MoscowJS — Авторизация<\/title>/)
  assert.match(login, /<h1[^>]*>Авторизация<\/h1>/)
  assert.match(login, /<p[^>]*role="status"[^>]*>Загрузка\.\.\.<\/p>/)
  assert.match(login, /<form[^>]*data-login-form/)
  assert.match(login, /href="\/coc\/"/)
  assert.doesNotMatch(login, /<astro-island/)

  const htmlFiles = files.filter(file => file.endsWith('.html'))
  for (const file of htmlFiles) {
    const html = read(file)
    assert.doesNotMatch(
      html,
      /fonts\.googleapis\.com|fonts\.gstatic\.com/,
      `${file} should not reference external Google Fonts`
    )
  }

  const woff2Files = files
    .filter(file => file.endsWith('.woff2'))
    .map(file => file.replaceAll('\\', '/'))
  const expectedFontPatterns = [
    /^_astro\/source-sans-pro-cyrillic-600-normal\.[^/]+\.woff2$/,
    /^_astro\/source-sans-pro-latin-600-normal\.[^/]+\.woff2$/,
    /^_astro\/ubuntu-cyrillic-300-normal\.[^/]+\.woff2$/,
    /^_astro\/ubuntu-latin-300-normal\.[^/]+\.woff2$/,
    /^_astro\/ubuntu-cyrillic-700-normal\.[^/]+\.woff2$/,
    /^_astro\/ubuntu-latin-700-normal\.[^/]+\.woff2$/,
  ]
  assert.equal(woff2Files.length, expectedFontPatterns.length)
  for (const pattern of expectedFontPatterns) {
    assert.ok(
      woff2Files.some(file => pattern.test(file)),
      `missing hashed font matching ${pattern}`
    )
  }

  const css = files
    .filter(file => file.endsWith('.css'))
    .map(read)
    .join('\n')
  const fontFaceRules = css.match(/@font-face\s*\{[^}]*\}/g) ?? []
  const expectedFontFaces = [
    {
      family: /font-family:\s*['"]?Source Sans Pro['"]?/,
      weight: /font-weight:\s*600\b/,
      file: /source-sans-pro-cyrillic-600-normal\.[^)"']+\.woff2/,
    },
    {
      family: /font-family:\s*['"]?Source Sans Pro['"]?/,
      weight: /font-weight:\s*600\b/,
      file: /source-sans-pro-latin-600-normal\.[^)"']+\.woff2/,
    },
    {
      family: /font-family:\s*['"]?Ubuntu['"]?/,
      weight: /font-weight:\s*300\b/,
      file: /ubuntu-cyrillic-300-normal\.[^)"']+\.woff2/,
    },
    {
      family: /font-family:\s*['"]?Ubuntu['"]?/,
      weight: /font-weight:\s*300\b/,
      file: /ubuntu-latin-300-normal\.[^)"']+\.woff2/,
    },
    {
      family: /font-family:\s*['"]?Ubuntu['"]?/,
      weight: /font-weight:\s*700\b/,
      file: /ubuntu-cyrillic-700-normal\.[^)"']+\.woff2/,
    },
    {
      family: /font-family:\s*['"]?Ubuntu['"]?/,
      weight: /font-weight:\s*700\b/,
      file: /ubuntu-latin-700-normal\.[^)"']+\.woff2/,
    },
  ]
  for (const expected of expectedFontFaces) {
    const matched = fontFaceRules.find(
      rule =>
        expected.family.test(rule) &&
        expected.weight.test(rule) &&
        expected.file.test(rule)
    )
    assert.ok(matched, `missing @font-face for ${expected.file}`)
    assert.match(matched, /font-display:\s*swap\b/)
  }

  const code = files
    .filter(file => /\.(html|js)$/.test(file))
    .map(read)
    .join('\n')
  assert.ok(code.includes('https://bff.test'))
  assert.ok(!code.includes('process.env.GATSBY_BFF_API_URL'))
  assert.ok(!code.includes(token))

  for (const asset of [
    'CNAME',
    '.nojekyll',
    'favicon-32x32.png',
    'icon-192x192.png',
    'manifest.webmanifest',
  ]) {
    assert.ok(fs.existsSync(path.join(outDir, asset)), `missing ${asset}`)
  }

  const manifest = JSON.parse(read('manifest.webmanifest'))
  assert.equal(manifest.name, 'MoscowJS Community Website')
  assert.equal(manifest.short_name, 'MoscowJS')
  assert.equal(manifest.start_url, '/')
  assert.equal(manifest.background_color, '#000')
  assert.equal(manifest.theme_color, '#F7DF1F')
  assert.equal(manifest.display, 'minimal-ui')
  assert.equal(manifest.lang, 'ru')
})

test('the build fails when Directus is not available', async t => {
  await assert.rejects(build(t, 503), /status 503/)
})

test('Astro build strips javascript:, data:, and vbscript: URLs across all CMS link sinks', async t => {
  const markers = {
    nav: "javascript:void('XSS_HREF_MARKER_NAV')",
    navData: 'data:text/html,<script>alert(1)</script>',
    speakerLink: "javascript:void('XSS_HREF_MARKER_SPEAKER')",
    partnerLink: "javascript:void('XSS_HREF_MARKER_PARTNER')",
    slidesUrl: "javascript:void('XSS_HREF_MARKER_SLIDES')",
    recordUrl: "javascript:void('XSS_HREF_MARKER_RECORD')",
    streamLink: "javascript:void('XSS_HREF_MARKER_STREAM')",
    videoLink: "javascript:void('XSS_HREF_MARKER_VIDEO')",
    vbscript: "vbscript:msgbox('XSS_HREF_MARKER_VBS')",
  }

  const maliciousItems = structuredClone(items)
  maliciousItems.navigation = [
    { id: '1', title: 'Nav item', slug: ['cfp'], order: 1 },
    {
      id: '2',
      title: 'XSS Nav',
      slug: ['cfp'],
      customUrl: markers.nav,
      order: 2,
    },
    {
      id: '3',
      title: 'Data Nav',
      slug: ['cfp'],
      customUrl: markers.navData,
      order: 3,
    },
  ]

  const speaker = maliciousItems.persons.find(p => p.id === 's1')
  speaker.link = markers.speakerLink
  speaker.talks[1].talks_id.slides_url = markers.slidesUrl
  speaker.talks[1].talks_id.record = markers.recordUrl

  const meetup73 = maliciousItems.meetups.find(m => m.id === 'meetup-73')
  meetup73.stream_link = markers.streamLink
  meetup73.video_link = markers.videoLink

  const meetup70 = maliciousItems.meetups.find(m => m.id === '70')
  meetup70.stream_link = markers.streamLink
  meetup70.video_link = ''
  meetup70.partners.push({
    partners_id: {
      id: 'p-xss',
      name: 'XSS Partner',
      link: markers.partnerLink,
      description: 'Партнер с XSS ссылкой',
    },
  })
  meetup70.talks[0].slides_url = markers.slidesUrl
  meetup70.talks[0].record = markers.recordUrl

  const meetup69 = maliciousItems.meetups.find(m => m.id === 'meetup-69')
  meetup69.stream_link = ''
  meetup69.video_link = markers.videoLink

  const talk1 = maliciousItems.talks.find(tk => tk.id === 't1')
  talk1.slides_url = markers.slidesUrl
  talk1.record = markers.recordUrl

  const talk2 = maliciousItems.talks.find(tk => tk.id === 't2')
  talk2.slides_url = markers.vbscript
  talk2.record = markers.navData

  const { outDir } = await build(t, 200, maliciousItems)
  const files = fs.readdirSync(outDir, { recursive: true })
  const read = file => fs.readFileSync(path.join(outDir, file), 'utf8')

  const htmlFiles = files.filter(file => file.endsWith('.html'))
  assert.ok(htmlFiles.length > 0)

  for (const file of htmlFiles) {
    const html = read(file)
    assert.doesNotMatch(
      html,
      /href="(?:javascript|data|vbscript):/i,
      `unsafe href protocol found in ${file}`
    )
    for (const marker of Object.values(markers)) {
      assert.ok(
        !html.includes(`href="${marker}"`),
        `marker ${marker} leaked into href in ${file}`
      )
    }
  }

  // Verify valid links and safe fallbacks still render
  const home = read('index.html')
  assert.match(home, /<a href="\/cfp\/"[^>]*>\s*Nav item\s*<\/a>/)
  assert.doesNotMatch(home, /XSS Nav/)
  assert.doesNotMatch(home, /Data Nav/)
  assert.match(home, /Скоро будет/)

  const event70 = read('events/moscowjs-70/index.html')
  assert.match(
    event70,
    /<h3[^>]*class="partner-header"[^>]*>\s*XSS Partner\s*<\/h3>/
  )
  assert.match(event70, /Скоро будет/)
  assert.doesNotMatch(event70, /class="talk-link"/)

  const event69 = read('events/moscowjs-69/index.html')
  assert.match(event69, /Скоро будет/)

  const speakerPage = read('speakers/ivan-petrov/index.html')
  assert.match(speakerPage, /href="https:\/\/t\.me\/ivan_js"/)
  assert.match(speakerPage, /href="mailto:ivan@example\.com"/)
  assert.doesNotMatch(speakerPage, /personal:/)
  assert.doesNotMatch(speakerPage, /class="talk-link"/)

  const talkPage = read('talks/pereezd-na-astro/index.html')
  assert.doesNotMatch(talkPage, /class="talk-link"/)
})
