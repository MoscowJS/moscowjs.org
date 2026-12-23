import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { pagePath, speakerPath } from '../../utils/paths'
import {
  getSpeakerCompanies,
  getSpeakerTalks,
  speakerSlugParam,
  transformSpeakerContacts,
} from '../../utils/speakers'
import {
  createDirectusCache,
  createDirectusClient,
  getPersonRoutes,
  getPublishedPages,
  getSpeakerById,
  getSpeakersList,
} from '../index'

const BASE_URL = 'https://cms.moscowjs.test'
const TOKEN = 'mock-speakers-token'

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

describe('Speakers migration routes and Directus queries', () => {
  it('resolves /speakers/ from getPublishedPages and derives Astro slug params matching pagePath', async () => {
    const mockFetch = createMockFetch(url => {
      assert.equal(url.pathname, '/items/pages')
      return {
        body: {
          data: [
            {
              id: 'page-speakers',
              slug: 'speakers',
              template: 'speakers',
              title: 'Докладчики',
              content: '# Докладчики MoscowJS',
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
    const speakersPage = pages.find(page => page.template === 'speakers')
    assert.ok(speakersPage)
    assert.equal(pagePath(speakersPage.slug), '/speakers/')
    assert.equal(pagePath(speakersPage.slug).slice(1, -1), 'speakers')
  })

  it('derives /speakers/[slug] params from getPersonRoutes with exact speakerPath parity', async () => {
    const mockFetch = createMockFetch(url => {
      assert.equal(url.pathname, '/items/persons')
      return {
        body: {
          data: [
            { id: 'p-1', name: 'Иван Петров' },
            { id: 'p-2', name: 'Jane Doe-Smith!' },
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

    const routes = await getPersonRoutes(client, createDirectusCache())
    assert.equal(routes.length, 2)

    for (const route of routes) {
      const slugParam = speakerSlugParam(route.name)
      assert.equal(`/speakers/${slugParam}/`, speakerPath(route.name))
      assert.equal(`/speakers/${slugParam}/`, route.path)
    }

    assert.equal(speakerSlugParam('Иван Петров'), 'ivan-petrov')
    assert.equal(speakerSlugParam('Jane Doe-Smith!'), 'jane-doe-smith')
  })

  it('fetches speakers list and speaker detail with normalized portraits and null-photo fallback', async () => {
    const mockFetch = createMockFetch(url => {
      if (url.pathname === '/items/persons') {
        assert.equal(
          url.searchParams.get('sort'),
          '-talks.talks_id.meetup_id.date_start'
        )
        assert.equal(url.searchParams.get('limit'), '-1')
        return {
          body: {
            data: [
              {
                id: 'p-1',
                name: 'Иван Петров',
                photo: {
                  id: 'photo-1',
                  filename_download: 'ivan.jpg',
                  type: 'image/jpeg',
                  width: 300,
                  height: 300,
                },
                talks: [
                  { talks_id: { company: 'Яндекс' } },
                  { talks_id: { company: ' Яндекс ' } },
                ],
              },
              {
                id: 'p-2',
                name: 'Мария Сидорова',
                photo: null,
                talks: [{ talks_id: { company: '' } }],
              },
            ],
          },
        }
      }

      if (url.pathname === '/items/persons/p-1') {
        return {
          body: {
            data: {
              id: 'p-1',
              status: 'published',
              telegram: 'ivanpetrov',
              name: 'Иван Петров',
              role: 'speaker',
              email: 'ivan@example.com',
              about: 'Фронтенд-разработчик',
              github: 'ivanpetrov',
              link: 'https://ivan.dev',
              photo: {
                id: 'photo-1',
                filename_download: 'ivan.jpg',
                type: 'image/jpeg',
                width: 300,
                height: 300,
              },
              talks: [
                {
                  talks_id: {
                    id: 'talk-old',
                    paper: {
                      id: 'paper-1',
                      title: 'Старый доклад',
                      theses: 'Тезисы 1',
                    },
                    meetup_id: {
                      id: 'm-1',
                      slug: 'moscowjs-60',
                      title: 'MoscowJS 60',
                      date_start: '2024-03-01T19:00:00',
                    },
                  },
                },
                {
                  talks_id: {
                    id: 'talk-new',
                    paper: {
                      id: 'paper-2',
                      title: 'Новый доклад',
                      theses: 'Тезисы 2',
                    },
                    meetup_id: {
                      id: 'm-2',
                      slug: 'moscowjs-70',
                      title: 'MoscowJS 70',
                      date_start: '2026-05-21T19:00:00',
                    },
                  },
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

    const list = await getSpeakersList(client, cache)
    assert.equal(list.length, 2)
    assert.equal(list[0].photo?.url, `${BASE_URL}/assets/photo-1`)
    assert.equal(list[1].photo, null)

    const detail = await getSpeakerById(client, 'p-1', cache)
    assert.equal(detail.name, 'Иван Петров')
    assert.equal(detail.photo?.url, `${BASE_URL}/assets/photo-1`)
    assert.equal(detail.talks.length, 2)
  })
})

describe('Speaker contact, company, and talk helpers', () => {
  it('transforms speaker contacts and skips no-tg_ placeholders and empty values', () => {
    assert.deepEqual(
      transformSpeakerContacts({
        telegram: 'ivan_js',
        email: 'ivan@example.com',
        github: 'ivanjs',
        link: 'https://ivan.dev',
      }),
      [
        {
          title: 'telegram',
          href: 'https://t.me/ivan_js',
          text: 't.me/ivan_js',
        },
        {
          title: 'email',
          href: 'mailto:ivan@example.com',
          text: 'ivan@example.com',
        },
        {
          title: 'github',
          href: 'https://github.com/ivanjs',
          text: '@ivanjs',
        },
        {
          title: 'personal',
          href: 'https://ivan.dev',
          text: 'Личный сайт (ivan.dev)',
        },
      ]
    )

    assert.deepEqual(
      transformSpeakerContacts({
        link: 'https://www.example.org/profile',
      }),
      [
        {
          title: 'personal',
          href: 'https://www.example.org/profile',
          text: 'Личный сайт (example.org)',
        },
      ]
    )

    assert.deepEqual(
      transformSpeakerContacts({
        telegram: 'no-tg_12345',
        email: '   ',
        github: null,
        link: undefined,
      }),
      []
    )

    assert.deepEqual(
      transformSpeakerContacts({
        telegram: '',
      }),
      []
    )
  })

  it('deduplicates, trims, and normalizes companies while guarding null/blank values', () => {
    const talks = [
      { talks_id: { company: '  Яндекс  ' } },
      { talks_id: { company: 'Яндекс' } },
      { talks_id: { company: '   ' } },
      { talks_id: { company: null } },
      { talks_id: { company: 'Avito' } },
      { talks_id: null },
    ]

    assert.deepEqual(getSpeakerCompanies(talks), ['Яндекс', 'Avito'])
    assert.deepEqual(getSpeakerCompanies(null), [])
    assert.deepEqual(getSpeakerCompanies(undefined), [])
  })

  it('filters talks with missing talks_id or meetup_id and sorts by date_start descending without mutation', () => {
    const rawTalks: Array<{
      talks_id: {
        id: string
        meetup_id: { date_start: string } | null
      } | null
    }> = [
      {
        talks_id: {
          id: 't-old',
          meetup_id: { date_start: '2023-01-15T19:00:00' },
        },
      },
      { talks_id: null },
      {
        talks_id: {
          id: 't-no-meetup',
          meetup_id: null,
        },
      },
      {
        talks_id: {
          id: 't-newest',
          meetup_id: { date_start: '2026-06-01T19:00:00' },
        },
      },
      {
        talks_id: {
          id: 't-mid',
          meetup_id: { date_start: '2024-11-10T19:00:00' },
        },
      },
    ]

    const result = getSpeakerTalks(rawTalks)
    assert.deepEqual(
      result.map(talk => talk.id),
      ['t-newest', 't-mid', 't-old']
    )
    assert.equal(rawTalks[0].talks_id?.id, 't-old')
    assert.deepEqual(getSpeakerTalks(null), [])
  })
})
