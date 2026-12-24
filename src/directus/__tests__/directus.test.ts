import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { ALLOWED_PAGE_TEMPLATES } from '../../models'
import { eventPath, pagePath, speakerPath, talkPath } from '../../utils/paths'
import { getSpeakerCompanies } from '../../utils/speakers'
import {
  DIRECTUS_ASSET_PRESETS,
  DirectusError,
  HERO_ASSET_ID,
  LOGO_ASSET_ID,
  MEETUP_DETAIL_FIELDS,
  SPEAKER_DETAIL_FIELDS,
  TALK_DETAIL_FIELDS,
  buildDirectusAssetUrl,
  createDirectusCache,
  createDirectusClient,
  createDirectusLoaders,
  directusPhotoFields,
  getAllConfig,
  getAllMeetupDetails,
  getAllSpeakerDetails,
  getAllTalkDetails,
  getFooterNavigation,
  getHeaderNavigation,
  getHeroAsset,
  getHomePageData,
  getLatestMeetups,
  getLogoAsset,
  getMeetupById,
  getMeetupRoutes,
  getOrganizersAndVolunteers,
  getPageById,
  getPageRoutes,
  getPersonRoutes,
  getPublishedMeetups,
  getPublishedMeetupsCount,
  getQnaConfig,
  getQnaSessionConfig,
  getSiteChrome,
  getSiteMetadata,
  getSpeakerById,
  getSpeakersList,
  getTalkById,
  getTalkRoutes,
  resolveDirectusAssetPresetUrl,
  resolveDirectusConfig,
  withDirectusAssetPreset,
  type ContentLayerDataStore,
} from '../index'

const BASE_URL = 'https://cms.moscowjs.test'
const TOKEN = 'secret-test-token'

type RecordedRequest = {
  url: URL
  authorization: string | null
}

function createMockFetch(
  handler: (url: URL, init?: RequestInit) => { status?: number; body: unknown }
) {
  const requests: RecordedRequest[] = []

  const mockFetch = (async (
    input: string | URL | Request,
    init?: RequestInit
  ) => {
    const url = new URL(typeof input === 'string' ? input : input.toString())
    const headers = new Headers(init?.headers)
    requests.push({
      url,
      authorization: headers.get('Authorization'),
    })

    const { status = 200, body } = handler(url, init)
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  }) as typeof fetch

  return { mockFetch, requests }
}

function createMockStore() {
  const entries = new Map<
    string,
    { id: string; data: Record<string, unknown>; digest?: string }
  >()

  const store: ContentLayerDataStore = {
    set(entry) {
      entries.set(entry.id, entry)
      return true
    },
    clear() {
      entries.clear()
    },
    keys() {
      return Array.from(entries.keys())
    },
  }

  return { store, entries }
}

describe('Directus REST configuration', () => {
  it('resolves DIRECTUS_URL and DIRECTUS_TOKEN without requiring Gatsby env vars', () => {
    const prodConfig = resolveDirectusConfig({
      DIRECTUS_URL: 'https://admin.moscowjs.org/',
      DIRECTUS_TOKEN: 'my-token',
      GITHUB_ACTIONS_PR: '0',
    })

    assert.equal(prodConfig.url, 'https://admin.moscowjs.org')
    assert.equal(prodConfig.token, 'my-token')
    assert.equal(prodConfig.isBuildMode, true)

    const prConfig = resolveDirectusConfig({
      DIRECTUS_URL: 'https://admin.moscowjs.org',
      DIRECTUS_TOKEN: 'my-token',
      GITHUB_ACTIONS_PR: '1',
    })
    assert.equal(prConfig.isBuildMode, false)
  })

  it('throws clear errors when DIRECTUS_URL or DIRECTUS_TOKEN is missing', () => {
    assert.throws(
      () => resolveDirectusConfig({ DIRECTUS_TOKEN: 'tok' }),
      /DIRECTUS_URL is required/
    )
    assert.throws(
      () => resolveDirectusConfig({ DIRECTUS_URL: BASE_URL }),
      /DIRECTUS_TOKEN is required/
    )
  })
})

describe('isBuildMode pagination parity', () => {
  const totalPersons = 25
  const totalTalks = 25
  const totalMeetups = 25
  const totalPages = 23

  const personsData = Array.from({ length: totalPersons }, (_, i) => ({
    id: `p-${i + 1}`,
    name: `Спикер ${i + 1}`,
  }))
  const talksData = Array.from({ length: totalTalks }, (_, i) => ({
    id: `t-${i + 1}`,
    paper: i === 2 ? null : { title: `Доклад ${i + 1}` },
  }))
  const meetupsData = Array.from({ length: totalMeetups }, (_, i) => ({
    id: `m-${i + 1}`,
    slug: `moscowjs-${i + 1}`,
    title: `MoscowJS ${i + 1}`,
  }))
  const pagesData = Array.from({ length: totalPages }, (_, i) => ({
    id: `pg-${i + 1}`,
    slug: `page-${i + 1}`,
    template: ALLOWED_PAGE_TEMPLATES[i % ALLOWED_PAGE_TEMPLATES.length],
    status: 'published',
  }))

  function makePaginatedMock() {
    return createMockFetch(url => {
      const limit = Number(url.searchParams.get('limit') ?? '100')
      const offset = Number(url.searchParams.get('offset') ?? '0')
      const slice = <T>(arr: T[]) => arr.slice(offset, offset + limit)

      if (url.pathname === '/items/persons') {
        return { body: { data: slice(personsData) } }
      }
      if (url.pathname === '/items/talks') {
        return { body: { data: slice(talksData) } }
      }
      if (url.pathname === '/items/meetups') {
        return { body: { data: slice(meetupsData) } }
      }
      if (url.pathname === '/items/pages') {
        return { body: { data: slice(pagesData) } }
      }
      return { status: 404, body: { errors: [{ message: 'Not found' }] } }
    })
  }

  it('caps persons, talks, and meetups at 1 page of 10 when GITHUB_ACTIONS_PR=1 while fetching all published pages', async () => {
    const { mockFetch, requests } = makePaginatedMock()
    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: false,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()

    const [persons, talks, meetups, pages] = await Promise.all([
      getPersonRoutes(client, cache),
      getTalkRoutes(client, cache),
      getMeetupRoutes(client, cache),
      getPageRoutes(client, cache),
    ])

    assert.equal(persons.length, 10)
    // 10 fetched, index 2 has null paper so 9 valid talk routes
    assert.equal(talks.length, 9)
    assert.equal(meetups.length, 10)
    // pages always paginates regardless of PR mode (23 items across 3 pages of 10)
    assert.equal(pages.length, totalPages)

    const personReqs = requests.filter(r => r.url.pathname === '/items/persons')
    const pageReqs = requests.filter(r => r.url.pathname === '/items/pages')
    assert.equal(personReqs.length, 1)
    assert.equal(personReqs[0].url.searchParams.get('limit'), '10')
    assert.equal(pageReqs.length, 3)

    // Verify pages filter includes all 6 allowed templates and published status
    const pagesFilter = JSON.parse(
      pageReqs[0].url.searchParams.get('filter') ?? '{}'
    )
    assert.deepEqual(pagesFilter, {
      _and: [
        { template: { _in: [...ALLOWED_PAGE_TEMPLATES] } },
        { status: { _eq: 'published' } },
      ],
    })

    // Verify URL parity with src/utils/paths.ts
    assert.equal(persons[0].path, speakerPath('Спикер 1'))
    assert.equal(talks[0].path, talkPath('Доклад 1'))
    assert.equal(meetups[0].path, eventPath('moscowjs-1'))
    assert.equal(pages[0].path, pagePath('page-1'))
  })

  it('paginates with limit=100 across all pages when GITHUB_ACTIONS_PR=0 (build mode)', async () => {
    const largePersons = Array.from({ length: 125 }, (_, i) => ({
      id: `p-${i + 1}`,
      name: `Speaker ${i + 1}`,
    }))

    const { mockFetch, requests } = createMockFetch(url => {
      const limit = Number(url.searchParams.get('limit') ?? '100')
      const offset = Number(url.searchParams.get('offset') ?? '0')
      if (url.pathname === '/items/persons') {
        return {
          body: { data: largePersons.slice(offset, offset + limit) },
        }
      }
      return { body: { data: [] } }
    })

    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })

    const persons = await getPersonRoutes(client, createDirectusCache())
    assert.equal(persons.length, 125)
    assert.equal(requests.length, 2)
    assert.equal(requests[0].url.searchParams.get('limit'), '100')
    assert.equal(requests[0].url.searchParams.get('offset'), '0')
    assert.equal(requests[1].url.searchParams.get('limit'), '100')
    assert.equal(requests[1].url.searchParams.get('offset'), '100')
    assert.equal(requests[0].authorization, `Bearer ${TOKEN}`)
  })
})

describe('Data parity across all 14 Gatsby queries, assets, and site chrome', () => {
  function makeFullFixtureMock() {
    return createMockFetch(url => {
      if (url.pathname === `/files/${HERO_ASSET_ID}`) {
        return {
          body: {
            data: {
              id: HERO_ASSET_ID,
              filename_download: 'hero.jpg',
              title: 'Hero Background',
              type: 'image/jpeg',
              width: 2560,
              height: 800,
              description: 'MoscowJS hero',
              filesize: '123456',
            },
          },
        }
      }

      if (url.pathname === `/files/${LOGO_ASSET_ID}`) {
        return {
          body: {
            data: {
              id: LOGO_ASSET_ID,
              filename_download: 'logo.png',
              title: 'MoscowJS Logo',
              type: 'image/png',
              width: 120,
              height: 120,
              filesize: 4200,
            },
          },
        }
      }

      if (
        url.pathname === '/items/meetups' &&
        url.searchParams.get('aggregate[count]') === 'id'
      ) {
        return {
          body: { data: [{ count: { id: '73' } }] },
        }
      }

      if (url.pathname === '/items/meetups') {
        const limit = Number(url.searchParams.get('limit') ?? '-1')
        const items = Array.from({ length: 8 }, (_, idx) => ({
          id: `meetup-${idx + 1}`,
          title: `MoscowJS ${73 - idx}`,
          type: 'offline',
          address: 'Москва',
          status: idx === 0 ? 'подготовка' : 'завершен',
          date_start: `2026-0${8 - idx}-15T19:00:00`,
          date_end: `2026-0${8 - idx}-15T22:00:00`,
          slug: `moscowjs-${73 - idx}`,
          announcement_short: 'Short',
          announcement_long: 'Long',
          talks: [{ id: `talk-${idx + 1}`, company: 'Acme' }],
          venue: { id: 'v-1', name: 'Office', slug: 'office' },
          companies: [
            { companies_id: { id: 'c-1', name: 'Acme', slug: 'acme' } },
          ],
          partners: [
            {
              partners_id: {
                id: 'pt-1',
                name: 'Partner',
                link: 'https://partner.test',
                description: 'Desc',
              },
            },
          ],
        }))
        return { body: { data: limit > 0 ? items.slice(0, limit) : items } }
      }

      if (url.pathname === '/items/meetups/meetup-1') {
        return {
          body: {
            data: {
              id: 'meetup-1',
              title: 'MoscowJS 73',
              type: 'offline',
              address: 'Москва',
              status: 'подготовка',
              date_start: '2026-08-15T19:00:00',
              date_end: '2026-08-15T22:00:00',
              timetable: true,
              slug: 'moscowjs-73',
              announcement_short: 'Short',
              announcement_long: 'Long',
              talks: [
                {
                  id: 'talk-1',
                  company: 'Acme',
                  scene: 'main',
                  start_time: '19:30',
                  slides_url: 'https://slides.test',
                  record: 'https://video.test',
                  paper: {
                    id: 'paper-1',
                    title: 'Astro Migration',
                    theses: 'Details',
                  },
                  speakers: [
                    {
                      persons_id: {
                        id: 'person-1',
                        name: 'Иван Иванов',
                        photo: 'photo-1',
                        talks: [
                          {
                            talks_id: {
                              company: 'Acme',
                            },
                          },
                        ],
                      },
                    },
                  ],
                },
              ],
              companies: [],
              partners: [],
            },
          },
        }
      }

      if (url.pathname === '/items/persons') {
        const filter = JSON.parse(url.searchParams.get('filter') ?? '{}')
        if (filter?.role?._in) {
          return {
            body: {
              data: [
                {
                  id: 'org-1',
                  name: 'Анна Смирнова',
                  role: 'organizer',
                  about: 'Org',
                  email: 'anna@moscowjs.org',
                  telegram: 'anna',
                  photo: {
                    id: 'photo-org-1',
                    width: 300,
                    height: 300,
                    type: 'image/jpeg',
                  },
                },
              ],
            },
          }
        }
        return {
          body: {
            data: [
              {
                id: 'person-1',
                name: 'Иван Иванов',
                photo: {
                  id: 'photo-1',
                  width: 400,
                  height: 400,
                  type: 'image/jpeg',
                },
                talks: [{ talks_id: { company: 'Acme' } }],
              },
            ],
          },
        }
      }

      if (url.pathname === '/items/persons/person-1') {
        return {
          body: {
            data: {
              id: 'person-1',
              status: 'published',
              telegram: 'ivan',
              name: 'Иван Иванов',
              role: 'speaker',
              email: 'ivan@test.dev',
              photo: 'photo-1',
              talks: [
                {
                  talks_id: {
                    id: 'talk-1',
                    paper: {
                      id: 'paper-1',
                      title: 'Astro Migration',
                      theses: 'Details',
                    },
                    meetup_id: {
                      id: 'meetup-1',
                      slug: 'moscowjs-73',
                      title: 'MoscowJS 73',
                      date_start: '2026-08-15T19:00:00',
                    },
                  },
                },
              ],
            },
          },
        }
      }

      if (url.pathname === '/items/talks/talk-1') {
        return {
          body: {
            data: {
              id: 'talk-1',
              paper: {
                id: 'paper-1',
                title: 'Astro Migration',
                theses: 'Details',
              },
              slides_url: 'https://slides.test',
              record: 'https://video.test',
              type: 'regular',
              publish: 'published',
              company: 'Acme',
              scene: 'main',
              speakers: [
                {
                  persons_id: {
                    id: 'person-1',
                    name: 'Иван Иванов',
                    photo: { id: 'photo-1', width: 400, height: 400 },
                    talks: [{ talks_id: { company: 'Acme' } }],
                  },
                },
              ],
              meetup_id: {
                id: 'meetup-1',
                slug: 'moscowjs-73',
                title: 'MoscowJS 73',
                date_start: '2026-08-15T19:00:00',
              },
            },
          },
        }
      }

      if (url.pathname === '/items/pages/page-1') {
        return {
          body: {
            data: {
              id: 'page-1',
              title: 'О нас',
              slug: 'about',
              status: 'published',
              content: '# MoscowJS',
              template: 'page',
              date_created: '2025-01-01T00:00:00Z',
            },
          },
        }
      }

      if (url.pathname === '/items/pages') {
        return {
          body: {
            data: [
              {
                id: 'page-1',
                title: 'О нас',
                slug: 'about',
                status: 'published',
                content: '# MoscowJS',
                template: 'page',
                date_created: '2025-01-01T00:00:00Z',
              },
            ],
          },
        }
      }

      if (url.pathname === '/items/navigation') {
        const filter = JSON.parse(url.searchParams.get('filter') ?? '{}')
        const allNav = [
          {
            id: 'nav-1',
            status: 'published',
            title: 'Мероприятия',
            navigation: 'header',
            order: 1,
            slug: ['events'],
            customUrl: '',
          },
          {
            id: 'nav-2',
            status: 'published',
            title: 'Telegram',
            navigation: 'header',
            order: 2,
            slug: [],
            customUrl: 'https://t.me/moscowjs',
          },
          {
            id: 'nav-3',
            status: 'published',
            title: 'Кодекс поведения',
            navigation: 'footer-left',
            order: 1,
            slug: ['coc'],
            customUrl: '',
          },
        ]
        const placement = filter?.navigation?._eq
        return {
          body: {
            data: placement
              ? allNav.filter(n => n.navigation === placement)
              : allNav,
          },
        }
      }

      if (url.pathname === '/items/config') {
        const filter = JSON.parse(url.searchParams.get('filter') ?? '{}')
        const allConfig = [
          { name: 'title', value: 'MoscowJS', type: 'meta' },
          { name: 'description', value: 'JS meetup', type: 'meta' },
          { name: 'author', value: '@moscowjs', type: 'meta' },
          { name: 'session', value: 'mjs73', type: 'qna' },
          { name: 'cfpform', value: 'directus', type: 'qna' },
        ]
        const typeFilter = filter?.type?._eq
        return {
          body: {
            data: typeFilter
              ? allConfig.filter(c => c.type === typeFilter)
              : allConfig,
          },
        }
      }

      return { status: 404, body: { errors: [{ message: 'Not found' }] } }
    })
  }

  it('matches home page meetups_aggregated, latest 6 meetups, and hero asset', async () => {
    const { mockFetch, requests } = makeFullFixtureMock()
    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()

    const home = await getHomePageData(client, cache)
    assert.equal(home.totalCount, 73)
    assert.equal(home.meetups.length, 6)
    assert.equal(home.latestEvent?.id, 'meetup-1')
    assert.equal(home.otherEvents.length, 5)
    assert.equal(home.heroAsset.id, HERO_ASSET_ID)
    assert.equal(home.heroAsset.url, `${BASE_URL}/assets/${HERO_ASSET_ID}`)
    assert.equal(home.heroAsset.width, 2560)
    assert.equal(home.heroAsset.height, 800)
    assert.equal(home.heroAsset.filesize, 123456)
    assert.ok(!home.heroAsset.url.includes(TOKEN))

    // Subsequent calls hit build cache (no additional HTTP requests)
    const beforeCount = requests.length
    assert.equal(await getPublishedMeetupsCount(client, cache), 73)
    assert.equal((await getLatestMeetups(client, 6, cache)).length, 6)
    assert.equal(requests.length, beforeCount)
  })

  it('translates nested speakers filter/deep/sort, contacts role filter, and detail queries with DirectusAsset photos', async () => {
    const { mockFetch, requests } = makeFullFixtureMock()
    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()

    const [
      speakers,
      speaker,
      contacts,
      meetups,
      meetup,
      talk,
      page,
      allConfig,
      qnaConfig,
    ] = await Promise.all([
      getSpeakersList(client, cache),
      getSpeakerById(client, 'person-1', cache),
      getOrganizersAndVolunteers(client, cache),
      getPublishedMeetups(client, cache),
      getMeetupById(client, 'meetup-1', cache),
      getTalkById(client, 'talk-1', cache),
      getPageById(client, 'page-1', cache),
      getAllConfig(client, cache),
      getQnaConfig(client, cache),
    ])

    // Verify speakers query params match src/templates/speakers/index.tsx
    const speakersReq = requests.find(
      r =>
        r.url.pathname === '/items/persons' &&
        r.url.searchParams.get('sort') ===
          '-talks.talks_id.meetup_id.date_start'
    )
    assert.ok(speakersReq)
    assert.equal(speakersReq.url.searchParams.get('limit'), '-1')
    assert.deepEqual(
      JSON.parse(speakersReq.url.searchParams.get('filter') ?? '{}'),
      { talks: { talks_id: { meetup_id: { publish: { _eq: true } } } } }
    )
    assert.deepEqual(
      JSON.parse(speakersReq.url.searchParams.get('deep') ?? '{}'),
      {
        talks: {
          _filter: { talks_id: { meetup_id: { id: { _nnull: true } } } },
        },
      }
    )
    assert.equal(speakers[0].photo?.id, 'photo-1')
    assert.equal(speakers[0].photo?.url, `${BASE_URL}/assets/photo-1`)

    // Verify contacts role filter matches src/templates/contacts/index.tsx
    const contactsReq = requests.find(
      r =>
        r.url.pathname === '/items/persons' &&
        r.url.searchParams.get('sort') === 'name'
    )
    assert.ok(contactsReq)
    assert.equal(contactsReq.url.searchParams.get('limit'), '-1')
    assert.deepEqual(
      JSON.parse(contactsReq.url.searchParams.get('filter') ?? '{}'),
      { role: { _in: ['organizer', 'alumni_organizer', 'volunteer'] } }
    )
    assert.equal(contacts[0].photo?.url, `${BASE_URL}/assets/photo-org-1`)

    // Verify speaker detail normalizes string photo ID into DirectusAsset
    assert.equal(speaker.photo?.id, 'photo-1')
    assert.equal(speaker.photo?.url, `${BASE_URL}/assets/photo-1`)

    // Verify meetup & talk detail nested speaker photo normalization
    assert.equal(meetups.length, 8)
    assert.equal(
      meetup.talks[0].speakers[0].persons_id.photo?.url,
      `${BASE_URL}/assets/photo-1`
    )
    assert.equal(
      talk.speakers[0].persons_id.photo?.url,
      `${BASE_URL}/assets/photo-1`
    )
    assert.equal(page.slug, 'about')
    assert.equal(allConfig.length, 5)
    assert.equal(qnaConfig.length, 2)
  })

  it('caches shared site chrome getters (header, footer-left, config, hero, logo)', async () => {
    const { mockFetch, requests } = makeFullFixtureMock()
    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()

    const chrome = await getSiteChrome(client, cache)
    assert.equal(chrome.headerNavigation.length, 2)
    assert.equal(chrome.headerNavigation[0].url, '/events/')
    assert.equal(chrome.headerNavigation[0].external, false)
    assert.equal(chrome.headerNavigation[1].url, 'https://t.me/moscowjs')
    assert.equal(chrome.headerNavigation[1].external, true)

    assert.equal(chrome.footerNavigation.length, 1)
    assert.equal(chrome.footerNavigation[0].url, '/coc/')
    assert.equal(chrome.metadata.title, 'MoscowJS')
    assert.equal(chrome.metadata.author, '@moscowjs')
    assert.equal(chrome.heroAsset.id, HERO_ASSET_ID)
    assert.equal(chrome.logoAsset.id, LOGO_ASSET_ID)
    assert.equal(chrome.logoAsset.url, `${BASE_URL}/assets/${LOGO_ASSET_ID}`)

    const requestCountAfterFirstLoad = requests.length

    // Calling individual getters again should reuse cache without extra fetches
    await Promise.all([
      getHeaderNavigation(client, cache),
      getFooterNavigation(client, cache),
      getSiteMetadata(client, cache),
      getHeroAsset(client, cache),
      getLogoAsset(client, cache),
    ])
    assert.equal(requests.length, requestCountAfterFirstLoad)

    const qna = await getQnaSessionConfig(client, cache)
    assert.equal(qna.session, 'mjs73')
    assert.equal(qna.cfpform, 'directus')
  })

  it('loads all 6 collections and hardcoded assets via Astro Content Layer loaders', async () => {
    const { mockFetch, requests } = makeFullFixtureMock()
    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()
    const loaders = createDirectusLoaders({ client, cache })

    const stores = {
      persons: createMockStore(),
      talks: createMockStore(),
      meetups: createMockStore(),
      pages: createMockStore(),
      navigation: createMockStore(),
      config: createMockStore(),
      assets: createMockStore(),
    }

    // Add talks list endpoint support for loader
    const { mockFetch: loaderFetch } = createMockFetch(url => {
      if (url.pathname === '/items/talks') {
        return {
          body: {
            data: [
              {
                id: 'talk-1',
                paper: { id: 'paper-1', title: 'Astro Migration', theses: '' },
                speakers: [
                  {
                    persons_id: {
                      id: 'person-1',
                      name: 'Иван Иванов',
                      photo: { id: 'photo-1', width: 400, height: 400 },
                      talks: [],
                    },
                  },
                ],
                meetup_id: {
                  id: 'meetup-1',
                  slug: 'moscowjs-73',
                  title: 'MoscowJS 73',
                  date_start: '2026-08-15T19:00:00',
                },
              },
            ],
          },
        }
      }
      return {
        body: { data: [] },
      }
    })

    // Run persons, meetups, pages, navigation, config, assets against full fixture mock
    await Promise.all([
      loaders.persons.load({
        collection: 'persons',
        store: stores.persons.store,
      }),
      loaders.meetups.load({
        collection: 'meetups',
        store: stores.meetups.store,
      }),
      loaders.pages.load({ collection: 'pages', store: stores.pages.store }),
      loaders.navigation.load({
        collection: 'navigation',
        store: stores.navigation.store,
      }),
      loaders.config.load({ collection: 'config', store: stores.config.store }),
      loaders.assets.load({ collection: 'assets', store: stores.assets.store }),
    ])

    // Run talks loader with talks list fixture
    const talksLoaders = createDirectusLoaders({
      client: createDirectusClient({
        url: BASE_URL,
        token: TOKEN,
        isBuildMode: true,
        fetch: loaderFetch,
      }),
      cache: createDirectusCache(),
    })
    await talksLoaders.talks.load({
      collection: 'talks',
      store: stores.talks.store,
    })

    assert.equal(stores.persons.entries.size, 1)
    assert.equal(
      stores.persons.entries.get('person-1')?.data['path'],
      speakerPath('Иван Иванов')
    )
    assert.ok(stores.persons.entries.get('person-1')?.digest)

    assert.equal(stores.talks.entries.size, 1)
    assert.equal(
      stores.talks.entries.get('talk-1')?.data['path'],
      talkPath('Astro Migration')
    )

    assert.equal(stores.meetups.entries.size, 8)
    assert.equal(
      stores.meetups.entries.get('meetup-1')?.data['path'],
      eventPath('moscowjs-73')
    )

    assert.equal(stores.pages.entries.size, 1)
    assert.equal(stores.pages.entries.get('page-1')?.data['path'], '/about/')

    assert.equal(stores.navigation.entries.size, 3)
    assert.equal(stores.config.entries.size, 5)
    assert.equal(stores.assets.entries.size, 2)
    assert.ok(stores.assets.entries.has(HERO_ASSET_ID))
    assert.ok(stores.assets.entries.has(LOGO_ASSET_ID))

    // Calling loader a second time hits build cache without extra network requests
    const countBeforeReload = requests.length
    await loaders.pages.load({ collection: 'pages', store: stores.pages.store })
    await loaders.assets.load({
      collection: 'assets',
      store: stores.assets.store,
    })
    assert.equal(requests.length, countBeforeReload)
  })

  it('surfaces DirectusError on API failure and does not cache rejected promises', async () => {
    let attempts = 0
    const { mockFetch } = createMockFetch(() => {
      attempts += 1
      if (attempts === 1) {
        return {
          status: 403,
          body: { errors: [{ message: 'Invalid token' }] },
        }
      }
      return {
        body: { data: [{ name: 'title', value: 'MoscowJS', type: 'meta' }] },
      }
    })

    const client = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()

    await assert.rejects(
      () => getAllConfig(client, cache),
      (err: unknown) => {
        assert.ok(err instanceof DirectusError)
        assert.equal(err.status, 403)
        assert.match(err.message, /Invalid token/)
        return true
      }
    )

    // Cache entry was evicted on error, so retry succeeds
    const config = await getAllConfig(client, cache)
    assert.equal(config.length, 1)
    assert.equal(attempts, 2)
  })
})

describe('Talk routes and talk detail edge cases', () => {
  it('getTalkRoutes skips talks with missing paper or empty paper.title', async () => {
    const { mockFetch } = createMockFetch(url => {
      if (url.pathname === '/items/talks') {
        return {
          body: {
            data: [
              { id: 'talk-valid', paper: { title: 'Переезд на Astro' } },
              { id: 'talk-null-paper', paper: null },
              { id: 'talk-null-title', paper: { title: null } },
              { id: 'talk-empty-title', paper: { title: '' } },
              { id: 'talk-missing-paper' },
            ],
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

    const routes = await getTalkRoutes(client, createDirectusCache())
    assert.deepEqual(routes, [
      {
        id: 'talk-valid',
        title: 'Переезд на Astro',
        path: talkPath('Переезд на Astro'),
      },
    ])
  })

  it('getTalkById handles null meetup_id, zero speakers, one speaker, and multiple speakers', async () => {
    const talksById: Record<string, unknown> = {
      'talk-no-meetup': {
        id: 'talk-no-meetup',
        paper: { id: 'p-1', title: 'Без митапа', theses: 'Тезисы' },
        slides_url: 'https://slides.test/1',
        record: '',
        type: 'regular',
        publish: 'published',
        company: 'Acme',
        scene: 'main',
        speakers: [
          {
            persons_id: {
              id: 'sp-1',
              name: 'Иван Петров',
              photo: null,
              talks: [{ talks_id: null }, { talks_id: { company: 'Acme' } }],
            },
          },
        ],
        meetup_id: null,
      },
      'talk-zero-speakers': {
        id: 'talk-zero-speakers',
        paper: { id: 'p-2', title: 'Без спикеров', theses: '' },
        slides_url: '',
        record: '',
        type: 'regular',
        publish: 'published',
        company: '',
        scene: 'main',
        speakers: [],
        meetup_id: {
          id: 'm-1',
          slug: 'moscowjs-73',
          title: 'MoscowJS 73',
          date_start: '2026-08-15T19:00:00',
        },
      },
      'talk-one-speaker': {
        id: 'talk-one-speaker',
        paper: { id: 'p-3', title: 'Один спикер', theses: 'Описание' },
        slides_url: 'https://slides.test/3',
        record: 'https://video.test/3',
        type: 'regular',
        publish: 'published',
        company: 'Яндекс',
        scene: 'main',
        speakers: [
          {
            persons_id: {
              id: 'sp-1',
              name: 'Иван Петров',
              photo: { id: 'photo-1', width: 400, height: 400 },
              talks: [{ talks_id: { company: 'Яндекс' } }],
            },
          },
        ],
        meetup_id: {
          id: 'm-1',
          slug: 'moscowjs-73',
          title: 'MoscowJS 73',
          date_start: '2026-08-15T19:00:00',
        },
      },
      'talk-multi-speakers': {
        id: 'talk-multi-speakers',
        paper: { id: 'p-4', title: 'Несколько спикеров', theses: '**Важно**' },
        slides_url: '',
        record: 'https://video.test/4',
        type: 'regular',
        publish: 'published',
        company: 'Ignored',
        scene: 'main',
        speakers: [
          {
            persons_id: {
              id: 'sp-1',
              name: 'Иван Петров',
              photo: { id: 'photo-1', width: 400, height: 400 },
              talks: [
                { talks_id: { company: 'Яндекс' } },
                { talks_id: { company: ' Яндекс ' } },
                { talks_id: null },
              ],
            },
          },
          {
            persons_id: {
              id: 'sp-2',
              name: 'Мария Сидорова',
              photo: null,
              talks: [
                { talks_id: { company: '' } },
                { talks_id: { company: 'Авито' } },
              ],
            },
          },
        ],
        meetup_id: {
          id: 'm-1',
          slug: 'moscowjs-73',
          title: 'MoscowJS 73',
          date_start: '2026-08-15T19:00:00',
        },
      },
    }

    const { mockFetch } = createMockFetch(url => {
      const prefix = '/items/talks/'
      if (url.pathname.startsWith(prefix)) {
        const id = url.pathname.slice(prefix.length)
        if (talksById[id]) {
          return { body: { data: talksById[id] } }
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

    const [noMeetup, zeroSpeakers, oneSpeaker, multiSpeakers] =
      await Promise.all([
        getTalkById(client, 'talk-no-meetup', cache),
        getTalkById(client, 'talk-zero-speakers', cache),
        getTalkById(client, 'talk-one-speaker', cache),
        getTalkById(client, 'talk-multi-speakers', cache),
      ])

    assert.equal(noMeetup.meetup_id, null)
    assert.equal(noMeetup.speakers.length, 1)
    assert.equal(noMeetup.speakers[0].persons_id.photo, null)

    assert.equal(zeroSpeakers.speakers.length, 0)
    assert.equal(zeroSpeakers.meetup_id?.slug, 'moscowjs-73')

    assert.equal(oneSpeaker.speakers.length, 1)
    assert.equal(oneSpeaker.company, 'Яндекс')
    assert.equal(
      oneSpeaker.speakers[0].persons_id.photo?.url,
      `${BASE_URL}/assets/photo-1`
    )

    assert.equal(multiSpeakers.speakers.length, 2)
    assert.equal(
      multiSpeakers.speakers[0].persons_id.photo?.url,
      `${BASE_URL}/assets/photo-1`
    )
    assert.equal(multiSpeakers.speakers[1].persons_id.photo, null)
  })
})

describe('Bulk detail collection queries', () => {
  it('fetches paginated meetup, speaker, and talk details with detail fields, photo normalization, and build caching', async () => {
    const meetupsData = Array.from({ length: 105 }, (_, i) => ({
      id: `m-${i + 1}`,
      title: `MoscowJS ${i + 1}`,
      type: 'offline',
      address: 'Москва',
      status: 'завершен',
      date_start: '2026-08-15T19:00:00',
      date_end: '2026-08-15T22:00:00',
      timetable: false,
      slug: `moscowjs-${i + 1}`,
      announcement_short: 'Short',
      announcement_long: 'Long',
      talks: [
        {
          id: `t-${i + 1}`,
          company: 'Acme',
          scene: 'main',
          start_time: '19:30',
          slides_url: '',
          record: '',
          paper: { id: `p-${i + 1}`, title: `Talk ${i + 1}`, theses: '' },
          speakers: [
            {
              persons_id: {
                id: `sp-${i + 1}`,
                name: `Speaker ${i + 1}`,
                photo: `m-photo-${i + 1}`,
                talks: [{ talks_id: { company: 'Acme' } }],
              },
            },
          ],
        },
      ],
      companies: [],
      partners: [],
    }))

    const speakersData = Array.from({ length: 15 }, (_, i) => ({
      id: `sp-${i + 1}`,
      status: 'published',
      name: `Speaker ${i + 1}`,
      role: 'speaker',
      photo: `sp-photo-${i + 1}`,
      talks: [],
    }))

    const talksData = Array.from({ length: 15 }, (_, i) => ({
      id: `t-${i + 1}`,
      paper: { id: `p-${i + 1}`, title: `Talk ${i + 1}`, theses: '' },
      type: 'regular',
      publish: 'published',
      company: 'Acme',
      scene: 'main',
      speakers: [
        {
          persons_id: {
            id: `sp-${i + 1}`,
            name: `Speaker ${i + 1}`,
            photo: { id: `t-photo-${i + 1}`, width: 300, height: 300 },
            talks: [],
          },
        },
      ],
      meetup_id: null,
    }))

    const { mockFetch, requests } = createMockFetch(url => {
      const limit = Number(url.searchParams.get('limit') ?? '100')
      const offset = Number(url.searchParams.get('offset') ?? '0')
      const slice = <T>(arr: T[]) => arr.slice(offset, offset + limit)

      if (url.pathname === '/items/meetups') {
        return { body: { data: slice(meetupsData) } }
      }
      if (url.pathname === '/items/persons') {
        return { body: { data: slice(speakersData) } }
      }
      if (url.pathname === '/items/talks') {
        return { body: { data: slice(talksData) } }
      }
      return { status: 404, body: { errors: [{ message: 'Not found' }] } }
    })

    const buildClient = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: true,
      fetch: mockFetch,
    })
    const cache = createDirectusCache()

    const [meetups, speakers, talks] = await Promise.all([
      getAllMeetupDetails(buildClient, cache),
      getAllSpeakerDetails(buildClient, cache),
      getAllTalkDetails(buildClient, cache),
    ])

    assert.equal(meetups.length, 105)
    assert.equal(speakers.length, 15)
    assert.equal(talks.length, 15)

    // Verify detail field lists and pagination parameters
    const meetupReqs = requests.filter(r => r.url.pathname === '/items/meetups')
    const speakerReqs = requests.filter(
      r => r.url.pathname === '/items/persons'
    )
    const talkReqs = requests.filter(r => r.url.pathname === '/items/talks')

    assert.equal(meetupReqs.length, 2)
    assert.equal(meetupReqs[0].url.searchParams.get('limit'), '100')
    assert.equal(meetupReqs[0].url.searchParams.get('offset'), '0')
    assert.equal(meetupReqs[1].url.searchParams.get('offset'), '100')
    assert.equal(
      meetupReqs[0].url.searchParams.get('fields'),
      MEETUP_DETAIL_FIELDS.join(',')
    )

    assert.equal(speakerReqs.length, 1)
    assert.equal(
      speakerReqs[0].url.searchParams.get('fields'),
      SPEAKER_DETAIL_FIELDS.join(',')
    )

    assert.equal(talkReqs.length, 1)
    assert.equal(
      talkReqs[0].url.searchParams.get('fields'),
      TALK_DETAIL_FIELDS.join(',')
    )

    // Verify photo normalization across all three detail types
    assert.equal(
      meetups[0].talks[0].speakers[0].persons_id.photo?.url,
      `${BASE_URL}/assets/m-photo-1`
    )
    assert.equal(speakers[0].photo?.url, `${BASE_URL}/assets/sp-photo-1`)
    assert.equal(
      talks[0].speakers[0].persons_id.photo?.url,
      `${BASE_URL}/assets/t-photo-1`
    )

    // Verify build cache deduplicates repeat calls
    const countAfterFirstFetch = requests.length
    await Promise.all([
      getAllMeetupDetails(buildClient, cache),
      getAllSpeakerDetails(buildClient, cache),
      getAllTalkDetails(buildClient, cache),
    ])
    assert.equal(requests.length, countAfterFirstFetch)

    // Verify PR mode caps each bulk detail query to 1 page of 10
    const prClient = createDirectusClient({
      url: BASE_URL,
      token: TOKEN,
      isBuildMode: false,
      fetch: mockFetch,
    })
    const [prMeetups, prSpeakers, prTalks] = await Promise.all([
      getAllMeetupDetails(prClient, cache),
      getAllSpeakerDetails(prClient, cache),
      getAllTalkDetails(prClient, cache),
    ])
    assert.equal(prMeetups.length, 10)
    assert.equal(prSpeakers.length, 10)
    assert.equal(prTalks.length, 10)
  })

  it('prunes unused cyclic, venue, and file metadata fields from MEETUP_DETAIL_FIELDS while preserving raw photo IDs and speaker companies', async () => {
    const fields: readonly string[] = MEETUP_DETAIL_FIELDS
    const prunedFields = [
      'talks.speakers.persons_id.talks.talks_id.id',
      'talks.speakers.persons_id.talks.talks_id.paper.title',
      'venue.id',
      'venue.name',
      'venue.slug',
      ...directusPhotoFields('talks.speakers.persons_id.photo'),
    ]

    for (const field of prunedFields) {
      assert.ok(
        !fields.includes(field),
        `Expected MEETUP_DETAIL_FIELDS to omit unused field "${field}"`
      )
    }

    assert.ok(
      fields.includes('talks.speakers.persons_id.talks.talks_id.company')
    )
    assert.ok(fields.includes('talks.speakers.persons_id.photo'))

    const { mockFetch } = createMockFetch(url => {
      if (url.pathname === '/items/meetups/meetup-multi') {
        return {
          body: {
            data: {
              id: 'meetup-multi',
              title: 'MoscowJS Multi',
              type: 'offline',
              address: 'Москва',
              status: 'завершен',
              date_start: '2026-08-15T19:00:00',
              date_end: '2026-08-15T22:00:00',
              timetable: false,
              slug: 'moscowjs-multi',
              announcement_short: 'Short',
              announcement_long: 'Long',
              talks: [
                {
                  id: 'talk-multi',
                  company: 'Ignored',
                  scene: 'main',
                  start_time: '19:30',
                  slides_url: '',
                  record: '',
                  paper: {
                    id: 'paper-multi',
                    title: 'Парный доклад',
                    theses: 'Тезисы',
                  },
                  speakers: [
                    {
                      persons_id: {
                        id: 'sp-1',
                        name: 'Иван Петров',
                        photo: 'uuid-photo-1',
                        talks: [
                          { talks_id: { company: 'Яндекс' } },
                          { talks_id: { company: ' Яндекс ' } },
                          { talks_id: null },
                        ],
                      },
                    },
                    {
                      persons_id: {
                        id: 'sp-2',
                        name: 'Мария Сидорова',
                        photo: null,
                        talks: [
                          { talks_id: { company: '' } },
                          { talks_id: { company: 'Авито' } },
                        ],
                      },
                    },
                    {
                      persons_id: {
                        id: 'sp-3',
                        name: 'Алексей Смирнов',
                        photo: '',
                        talks: [],
                      },
                    },
                  ],
                },
              ],
              companies: [],
              partners: [],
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

    const meetup = await getMeetupById(
      client,
      'meetup-multi',
      createDirectusCache()
    )
    const [sp1, sp2, sp3] = meetup.talks[0].speakers.map(s => s.persons_id)

    assert.deepEqual(sp1.photo, {
      id: 'uuid-photo-1',
      url: `${BASE_URL}/assets/uuid-photo-1`,
    })
    assert.equal(sp2.photo, null)
    assert.equal(sp3.photo, null)

    assert.deepEqual(getSpeakerCompanies(sp1.talks), ['Яндекс'])
    assert.deepEqual(getSpeakerCompanies(sp2.talks), ['Авито'])
    assert.deepEqual(getSpeakerCompanies(sp3.talks), [])
  })
})

describe('Directus asset URL presets', () => {
  it('supports optional transform presets in buildDirectusAssetUrl and client.getAssetUrl', () => {
    const client = createDirectusClient({
      url: `${BASE_URL}/`,
      token: TOKEN,
      isBuildMode: true,
      fetch: createMockFetch(() => ({ body: { data: [] } })).mockFetch,
    })

    assert.equal(
      buildDirectusAssetUrl(BASE_URL, 'photo-1'),
      `${BASE_URL}/assets/photo-1`
    )
    assert.equal(
      buildDirectusAssetUrl(BASE_URL, 'photo-1', '   '),
      `${BASE_URL}/assets/photo-1`
    )
    assert.equal(
      buildDirectusAssetUrl(
        BASE_URL,
        'photo-1',
        DIRECTUS_ASSET_PRESETS.portrait
      ),
      `${BASE_URL}/assets/photo-1?key=portrait`
    )
    assert.equal(
      buildDirectusAssetUrl(
        BASE_URL,
        'photo-1',
        DIRECTUS_ASSET_PRESETS.preview
      ),
      `${BASE_URL}/assets/photo-1?key=preview`
    )
    assert.equal(
      buildDirectusAssetUrl(BASE_URL, 'photo/1', 'custom preset'),
      `${BASE_URL}/assets/photo%2F1?key=custom%20preset`
    )

    assert.equal(client.getAssetUrl('photo-1'), `${BASE_URL}/assets/photo-1`)
    assert.equal(
      client.getAssetUrl('photo-1', DIRECTUS_ASSET_PRESETS.portrait),
      `${BASE_URL}/assets/photo-1?key=portrait`
    )
  })

  it('appends or replaces preset keys idempotently in withDirectusAssetPreset', () => {
    const rawUrl = `${BASE_URL}/assets/photo-1`
    const portraitUrl = `${BASE_URL}/assets/photo-1?key=portrait`

    assert.equal(
      withDirectusAssetPreset(rawUrl, DIRECTUS_ASSET_PRESETS.portrait),
      portraitUrl
    )
    assert.equal(
      withDirectusAssetPreset(portraitUrl, DIRECTUS_ASSET_PRESETS.portrait),
      portraitUrl
    )
    assert.equal(
      withDirectusAssetPreset(portraitUrl, DIRECTUS_ASSET_PRESETS.preview),
      `${BASE_URL}/assets/photo-1?key=preview`
    )
    assert.equal(withDirectusAssetPreset(rawUrl, ''), rawUrl)
    assert.equal(
      withDirectusAssetPreset(
        'https://example.com/images/avatar.png',
        DIRECTUS_ASSET_PRESETS.portrait
      ),
      'https://example.com/images/avatar.png'
    )
  })

  it('probes once per origin+preset and uses preset URL when Directus returns 200', async () => {
    const cache = new Map<string, Promise<boolean | null>>()
    const calls: Array<{ url: string; method: string | undefined }> = []
    const mockFetch: typeof fetch = async (input, init) => {
      calls.push({ url: String(input), method: init?.method })
      return new Response(null, { status: 200 })
    }

    const [first, second] = await Promise.all([
      resolveDirectusAssetPresetUrl(
        `${BASE_URL}/assets/photo-1`,
        DIRECTUS_ASSET_PRESETS.portrait,
        { fetch: mockFetch, cache }
      ),
      resolveDirectusAssetPresetUrl(
        `${BASE_URL}/assets/photo-2`,
        DIRECTUS_ASSET_PRESETS.portrait,
        { fetch: mockFetch, cache }
      ),
    ])

    assert.equal(first, `${BASE_URL}/assets/photo-1?key=portrait`)
    assert.equal(second, `${BASE_URL}/assets/photo-2?key=portrait`)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].method, 'HEAD')
  })

  it('falls back to raw asset URL and caches result when Directus returns 400 or 403', async () => {
    const cache = new Map<string, Promise<boolean | null>>()
    let probeCount = 0
    const mockFetch: typeof fetch = async () => {
      probeCount += 1
      return new Response(
        JSON.stringify({
          errors: [
            { message: 'Invalid query. Key "portrait" isn\'t configured.' },
          ],
        }),
        { status: 400 }
      )
    }

    const first = await resolveDirectusAssetPresetUrl(
      `${BASE_URL}/assets/photo-1`,
      DIRECTUS_ASSET_PRESETS.portrait,
      { fetch: mockFetch, cache }
    )
    const second = await resolveDirectusAssetPresetUrl(
      `${BASE_URL}/assets/photo-2`,
      DIRECTUS_ASSET_PRESETS.portrait,
      { fetch: mockFetch, cache }
    )

    assert.equal(first, `${BASE_URL}/assets/photo-1`)
    assert.equal(second, `${BASE_URL}/assets/photo-2`)
    assert.equal(probeCount, 1)
  })

  it('retries with GET on 405 and does not cache transient 500 or network errors', async () => {
    const cache405 = new Map<string, Promise<boolean | null>>()
    const methods: Array<string | undefined> = []
    const fetch405: typeof fetch = async (_input, init) => {
      methods.push(init?.method)
      return new Response(null, { status: init?.method === 'HEAD' ? 405 : 200 })
    }

    const resolved405 = await resolveDirectusAssetPresetUrl(
      `${BASE_URL}/assets/photo-1`,
      DIRECTUS_ASSET_PRESETS.portrait,
      { fetch: fetch405, cache: cache405 }
    )
    assert.equal(resolved405, `${BASE_URL}/assets/photo-1?key=portrait`)
    assert.deepEqual(methods, ['HEAD', 'GET'])

    const cache500 = new Map<string, Promise<boolean | null>>()
    let attempt = 0
    const fetchFlaky: typeof fetch = async () => {
      attempt += 1
      return new Response(null, { status: attempt === 1 ? 500 : 200 })
    }

    const firstAttempt = await resolveDirectusAssetPresetUrl(
      `${BASE_URL}/assets/photo-1`,
      DIRECTUS_ASSET_PRESETS.portrait,
      { fetch: fetchFlaky, cache: cache500 }
    )
    const secondAttempt = await resolveDirectusAssetPresetUrl(
      `${BASE_URL}/assets/photo-1`,
      DIRECTUS_ASSET_PRESETS.portrait,
      { fetch: fetchFlaky, cache: cache500 }
    )

    assert.equal(firstAttempt, `${BASE_URL}/assets/photo-1`)
    assert.equal(secondAttempt, `${BASE_URL}/assets/photo-1?key=portrait`)
    assert.equal(attempt, 2)
  })
})
