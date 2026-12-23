import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  buildEventTimeTable,
  eventSlugParam,
  formatEventDate,
  formatHoursMins,
  formatTalkTime,
  getEventVideoMeta,
  shouldShowRegistration,
  sortEventTalks,
} from '../../utils/events'
import { eventPath, pagePath } from '../../utils/paths'
import {
  createDirectusCache,
  createDirectusClient,
  getMeetupById,
  getMeetupRoutes,
  getPublishedMeetups,
  getPublishedPages,
} from '../index'

const BASE_URL = 'https://cms.moscowjs.test'
const TOKEN = 'mock-events-token'

function createMockFetch(
  handler: (url: URL) => { status?: number; body: unknown }
) {
  const mockFetch = (async (input: string | URL | Request) => {
    const url = new URL(typeof input === 'string' ? input : input.toString())
    const { status = 200, body } = handler(url)
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  }) as typeof fetch

  return mockFetch
}

describe('Events migration routes and Directus queries', () => {
  it('resolves /events/ from getPublishedPages and derives Astro slug params matching pagePath', async () => {
    const mockFetch = createMockFetch(url => {
      assert.equal(url.pathname, '/items/pages')
      return {
        body: {
          data: [
            {
              id: 'page-events',
              slug: 'events',
              template: 'events',
              title: 'Мероприятия',
              content: '# Все митапы MoscowJS',
            },
            {
              id: 'page-cfp',
              slug: 'cfp',
              template: 'cfp',
              title: 'Стать докладчиком',
              content: '',
            },
            {
              id: 'page-about',
              slug: 'about',
              template: 'page',
              title: 'О нас',
              content: '',
            },
          ],
        },
      }
    })

    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })

    const pages = await getPublishedPages(client, createDirectusCache())
    const astroPages = pages.filter(
      ({ template }) =>
        template === 'cfp' || template === 'qna' || template === 'events'
    )

    assert.equal(astroPages.length, 2)
    const eventsPage = astroPages.find(page => page.template === 'events')
    assert.ok(eventsPage)
    assert.equal(pagePath(eventsPage.slug), '/events/')
    assert.equal(pagePath(eventsPage.slug).slice(1, -1), 'events')
  })

  it('derives /events/[slug] params from getMeetupRoutes with exact eventPath parity', async () => {
    const mockFetch = createMockFetch(url => {
      assert.equal(url.pathname, '/items/meetups')
      return {
        body: {
          data: [
            { id: '1', slug: 'moscowjs-70', title: 'MoscowJS 70' },
            { id: '2', slug: 'Митап 71!', title: 'Митап 71!' },
          ],
        },
      }
    })

    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })

    const routes = await getMeetupRoutes(client, createDirectusCache())
    assert.equal(routes.length, 2)

    for (const route of routes) {
      const slugParam = eventSlugParam(route.slug)
      assert.equal(`/events/${slugParam}/`, eventPath(route.slug))
      assert.equal(`/events/${slugParam}/`, route.path)
    }

    assert.equal(eventSlugParam('moscowjs-70'), 'moscowjs-70')
    assert.equal(eventSlugParam('Митап 71!'), 'mitap-71')
  })

  it('fetches published meetups list and full meetup detail with normalized speaker portraits', async () => {
    const mockFetch = createMockFetch(url => {
      if (url.pathname === '/items/meetups') {
        assert.equal(url.searchParams.get('sort'), '-date_start')
        assert.equal(url.searchParams.get('limit'), '-1')
        return {
          body: {
            data: [
              {
                id: '70',
                slug: 'moscowjs-70',
                title: 'MoscowJS 70',
                title_formatted: 'MoscowJS **70**',
                date_start: '2026-05-21T19:00:00',
                announcement_short: 'Юбилейный митап',
                companies: [
                  {
                    companies_id: { id: 'c1', name: 'Яндекс', slug: 'yandex' },
                  },
                ],
              },
            ],
          },
        }
      }

      if (url.pathname === '/items/meetups/70') {
        return {
          body: {
            data: {
              id: '70',
              slug: 'moscowjs-70',
              title: 'MoscowJS 70',
              title_formatted: 'MoscowJS **70**',
              type: 'offline',
              status: 'подготовка',
              address: 'ул. Льва Толстого, 16',
              date_start: '2026-05-21T19:00:00',
              date_end: '2026-05-21T22:00:00',
              registration_link: '[Зарегистрироваться](https://example.com)',
              announcement_short: 'Короткий анонс',
              announcement_long: 'Подробный анонс',
              timetable: true,
              stream_link: 'https://youtube.com/live/mjs70',
              video_link: '',
              companies: [
                { companies_id: { id: 'c1', name: 'Яндекс', slug: 'yandex' } },
              ],
              partners: [
                {
                  partners_id: {
                    id: 'p1',
                    name: 'JS Channel',
                    link: 'https://t.me/moscowjs',
                    description: 'Новости сообщества',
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
                    title: 'Astro миграция',
                    theses: 'Тезисы доклада',
                  },
                  speakers: [
                    {
                      persons_id: {
                        id: 's1',
                        name: 'Иван Петров',
                        photo: {
                          id: 'photo-1',
                          filename_download: 'ivan.jpg',
                          type: 'image/jpeg',
                          width: 400,
                          height: 400,
                        },
                        talks: [],
                      },
                    },
                  ],
                },
              ],
            },
          },
        }
      }

      return { status: 404, body: { errors: [{ message: 'Not found' }] } }
    })

    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()

    const list = await getPublishedMeetups(client, cache)
    assert.equal(list.length, 1)
    assert.equal(list[0].slug, 'moscowjs-70')
    assert.equal(list[0].companies[0].companies_id.name, 'Яндекс')

    const detail = await getMeetupById(client, '70', cache)
    assert.equal(detail.title, 'MoscowJS 70')
    assert.equal(
      detail.talks[0].speakers[0].persons_id.photo?.url,
      `${BASE_URL}/assets/photo-1`
    )
    assert.equal(detail.partners[0].partners_id.name, 'JS Channel')
  })
})

describe('Event formatting, metadata, sorting, and timetable helpers', () => {
  it('formats dates and talk times identically to Gatsby', () => {
    assert.equal(formatEventDate('2026-05-21T19:00:00'), '21 мая 2026, 19:00')
    assert.equal(formatHoursMins('2026-05-21T19:05:00'), '19:05')
    assert.equal(formatTalkTime('19:30:00'), '19:30')
    assert.equal(formatTalkTime('19:30'), '19:30')
  })

  it('applies metadata rules for video/stream and registration visibility', () => {
    assert.deepEqual(
      getEventVideoMeta({
        status: 'завершен',
        video_link: 'https://youtu.be/abc',
      }),
      {
        title: 'Запись',
        href: 'https://youtu.be/abc',
        label: 'Смотреть запись на YouTube',
      }
    )

    assert.deepEqual(
      getEventVideoMeta({
        status: 'завершен',
        video_link: 'https://vimeo.com/12345',
      }),
      {
        title: 'Запись',
        href: 'https://vimeo.com/12345',
        label: 'Смотреть запись',
      }
    )

    assert.deepEqual(
      getEventVideoMeta({
        status: 'подготовка',
        stream_link: 'https://www.youtube.com/live/mjs70',
      }),
      {
        title: 'Трансляция',
        href: 'https://www.youtube.com/live/mjs70',
        label: 'Смотреть трансляцию на YouTube',
      }
    )

    assert.deepEqual(
      getEventVideoMeta({
        status: 'подготовка',
        stream_link: '',
        video_link: '',
      }),
      {
        title: 'Трансляция',
        href: '',
        label: 'Скоро будет',
      }
    )

    assert.equal(
      shouldShowRegistration({ status: 'подготовка', type: 'offline' }),
      true
    )
    assert.equal(
      shouldShowRegistration({ status: 'завершен', type: 'offline' }),
      false
    )
    assert.equal(
      shouldShowRegistration({ status: 'подготовка', type: 'online' }),
      false
    )
  })

  it('sorts talks by start_time without mutating the original array', () => {
    const talks = [
      { id: '2', start_time: '20:15:00' },
      { id: '1', start_time: '19:30:00' },
      { id: '3', start_time: '21:00:00' },
    ]
    const sorted = sortEventTalks(talks)

    assert.deepEqual(
      sorted.map(t => t.id),
      ['1', '2', '3']
    )
    assert.equal(talks[0].id, '2')
  })

  it('builds timetable with sceneOrder, numeric time sorting, and keynote spanning', () => {
    const talks = [
      { id: 't-late', scene: 'Второй зал', start_time: '10:00:00' },
      { id: 't-early-2', scene: 'Первый зал', start_time: '9:30:00' },
      { id: 't-early-1', scene: 'Главный зал', start_time: '9:30:00' },
      { id: 't-keynote', scene: '', start_time: '11:00:00' },
      { id: 't-no-time', scene: 'Главный зал', start_time: undefined },
    ]

    const { scenes, times, tableRows } = buildEventTimeTable(talks)

    assert.deepEqual(scenes, ['Главный зал', 'Первый зал', 'Второй зал'])
    assert.deepEqual(times, ['9:30:00', '10:00:00', '11:00:00'])

    const row930 = tableRows['9:30:00']
    assert.equal(row930.keynote, false)
    if (!row930.keynote) {
      assert.equal(row930.talks['Главный зал'].id, 't-early-1')
      assert.equal(row930.talks['Первый зал'].id, 't-early-2')
      assert.equal(row930.talks['Второй зал'], undefined)
    }

    const row1100 = tableRows['11:00:00']
    assert.equal(row1100.keynote, true)
    if (row1100.keynote) {
      assert.equal(row1100.talk.id, 't-keynote')
    }
  })
})
