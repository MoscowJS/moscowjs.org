import type {
  Company,
  Config,
  Meetup,
  Navigation,
  Page,
  Paper,
  Partner,
  Speaker,
  Talk,
  Venue,
} from '../models'

const HEADER_LOGO_FILE_ID = 'ba4413cc-8879-4786-b325-dc6ceca4ae41'
const HERO_IMAGE_FILE_ID = '76bc020e-4b39-45d5-8eb6-b6f72066dff9'

const isBuildMode = process.env['GITHUB_ACTIONS_PR'] === '1' ? false : true
const FETCH_GRAPHQL_QUERY_LIMIT = isBuildMode ? 100 : 10

function getDirectusConfig(): { url: string; token: string } {
  const url = process.env['DIRECTUS_URL']
  const token = process.env['DIRECTUS_TOKEN']

  if (!url) {
    throw new Error('ENV DIRECTUS_URL is required')
  }
  if (!token) {
    throw new Error('ENV DIRECTUS_TOKEN is required')
  }

  return { url: url.replace(/\/$/, ''), token }
}

export function getDirectusAssetUrl(
  fileId: string,
  params?: Record<string, string | number>
): string {
  const { url } = getDirectusConfig()
  const base = `${url}/assets/${fileId}`
  if (!params) {
    return base
  }
  const search = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  ).toString()
  return search ? `${base}?${search}` : base
}

export function getHeaderLogoUrl(): string {
  return getDirectusAssetUrl(HEADER_LOGO_FILE_ID, {
    width: 120,
    quality: 100,
  })
}

export function getHeroImageUrl(): string {
  return getDirectusAssetUrl(HERO_IMAGE_FILE_ID, {
    width: 2560,
    height: 800,
    fit: 'cover',
  })
}

export function resolvePhotoUrl(
  photo: { id: string; url?: string } | null | undefined,
  size = 150
): { id: string; url: string } | null {
  if (!photo?.id) {
    return null
  }
  return {
    ...photo,
    url:
      photo.url ||
      getDirectusAssetUrl(photo.id, {
        width: size,
        height: size,
        fit: 'cover',
        quality: 80,
      }),
  }
}

export async function queryDirectus<TData>(
  query: string,
  variables?: Record<string, unknown>
): Promise<TData> {
  const { url, token } = getDirectusConfig()
  const response = await fetch(`${url}/graphql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query, variables }),
  })

  if (!response.ok) {
    throw new Error(
      `Directus GraphQL request failed with ${response.status}: ${response.statusText}`
    )
  }

  const payload = (await response.json()) as {
    data?: TData
    errors?: Array<{ message: string }>
  }

  if (payload.errors?.length) {
    throw new Error(
      `Directus GraphQL error: ${payload.errors.map(e => e.message).join('; ')}`
    )
  }

  if (!payload.data) {
    throw new Error('Directus GraphQL response missing data')
  }

  return payload.data
}

async function fetchPaginated<TItem>(
  buildQuery: (limit: number, offset: number) => string,
  field: string,
  paginateAll = isBuildMode
): Promise<Array<TItem>> {
  const items: Array<TItem> = []
  let hasNextPage = true
  let offset = 0

  while (hasNextPage) {
    const query = buildQuery(FETCH_GRAPHQL_QUERY_LIMIT, offset)
    const data = await queryDirectus<Record<string, Array<TItem>>>(query)
    const batch = data[field]

    if (!Array.isArray(batch)) {
      throw new Error(`Expected array for Directus field "${field}"`)
    }

    items.push(...batch)

    if (!paginateAll || batch.length < FETCH_GRAPHQL_QUERY_LIMIT) {
      hasNextPage = false
    } else {
      offset += batch.length
    }
  }

  return items
}

export type SiteSeoConfig = {
  title?: string
  description?: string
  author?: string
}

let siteConfigPromise: Promise<SiteSeoConfig> | null = null

export function getSiteConfig(): Promise<SiteSeoConfig> {
  if (!siteConfigPromise) {
    siteConfigPromise = queryDirectus<{
      config: Array<Pick<Config, 'name' | 'value'>>
    }>(`
      query {
        config {
          name
          value
        }
      }
    `).then(({ config }) =>
      config.reduce<SiteSeoConfig>((result, item) => {
        if (
          item.name === 'title' ||
          item.name === 'description' ||
          item.name === 'author'
        ) {
          result[item.name] = item.value
        }
        return result
      }, {})
    )
  }
  return siteConfigPromise
}

export type LayoutNavigationData = {
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

let layoutNavigationPromise: Promise<LayoutNavigationData> | null = null

export function getLayoutNavigation(): Promise<LayoutNavigationData> {
  if (!layoutNavigationPromise) {
    layoutNavigationPromise = queryDirectus<{
      header: Array<Navigation>
      footer: Array<Navigation>
    }>(`
      query {
        header: navigation(
          filter: {
            status: { _eq: "published" }
            navigation: { _eq: "header" }
          }
          sort: ["order"]
        ) {
          id
          customUrl
          slug
          title
          order
        }
        footer: navigation(
          filter: {
            status: { _eq: "published" }
            navigation: { _eq: "footer-left" }
          }
          sort: ["order"]
        ) {
          id
          customUrl
          slug
          title
        }
      }
    `).then(({ header, footer }) => ({
      headerNavigation: header,
      footerNavigation: footer,
      logoSrc: getHeaderLogoUrl(),
    }))
  }
  return layoutNavigationPromise
}

export type IndexMeetup = Meetup<
  Pick<Talk, 'id' | 'company'>,
  Pick<Venue, 'id' | 'name' | 'slug'>,
  Pick<Company, 'id' | 'name' | 'slug'>,
  Pick<Partner, 'id' | 'name' | 'link' | 'description'>
>

export async function getIndexPageData(): Promise<{
  meetups: Array<IndexMeetup>
  totalCount: number
  heroImageSrc: string
}> {
  const data = await queryDirectus<{
    meetups_aggregated: Array<{ count: { id: number } }>
    meetups: Array<IndexMeetup>
  }>(`
    query {
      meetups_aggregated(filter: { publish: { _eq: true } }) {
        count {
          id
        }
      }
      meetups(
        filter: { publish: { _eq: true } }
        sort: ["-date_start"]
        limit: 6
      ) {
        id
        title
        type
        address
        status
        date_start
        date_end
        title_formatted
        registration_link
        announcement_short
        announcement_long
        slug
        stream_link
        video_link
        talks {
          id
          company
        }
        venue {
          id
          name
          slug
        }
        companies {
          companies_id {
            id
            name
            slug
          }
        }
        partners {
          partners_id {
            id
            name
            link
            description
          }
        }
      }
    }
  `)

  return {
    meetups: data.meetups,
    totalCount: data.meetups_aggregated.at(0)?.count.id ?? 0,
    heroImageSrc: getHeroImageUrl(),
  }
}

export async function getEventsPageData(): Promise<{
  page: Pick<Page, 'title' | 'content'>
  meetups: Array<IndexMeetup>
}> {
  const data = await queryDirectus<{
    pages: Array<Pick<Page, 'title' | 'content'>>
    meetups: Array<IndexMeetup>
  }>(`
    query {
      pages(
        filter: {
          _and: [
            { template: { _eq: "events" } }
            { status: { _eq: "published" } }
          ]
        }
        limit: 1
      ) {
        title
        content
      }
      meetups(
        filter: { publish: { _eq: true } }
        sort: ["-date_start"]
        limit: -1
      ) {
        id
        title
        type
        address
        status
        date_start
        date_end
        title_formatted
        registration_link
        announcement_short
        announcement_long
        slug
        stream_link
        video_link
        talks {
          id
          company
        }
        venue {
          id
          name
          slug
        }
        companies {
          companies_id {
            id
            name
            slug
          }
        }
        partners {
          partners_id {
            id
            name
            link
            description
          }
        }
      }
    }
  `)

  return {
    page: data.pages[0] ?? { title: 'Мероприятия', content: '' },
    meetups: data.meetups,
  }
}

export async function getAllEvents(): Promise<
  Array<Pick<Meetup, 'id' | 'slug' | 'title'>>
> {
  return fetchPaginated(
    (limit, offset) => `
      query {
        meetups(limit: ${limit}, offset: ${offset}) {
          id
          slug
          title
        }
      }
    `,
    'meetups'
  )
}

export type DetailedMeetup = Meetup<
  Pick<
    Talk<
      Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
      Pick<Speaker, 'id' | 'name' | 'photo' | 'talks'>,
      Pick<Paper, 'id' | 'title' | 'theses'>
    >,
    | 'id'
    | 'paper'
    | 'company'
    | 'scene'
    | 'start_time'
    | 'slides_url'
    | 'record'
    | 'speakers'
    | 'meetup_id'
  >,
  Pick<Venue, 'id' | 'name' | 'slug'>,
  Pick<Company, 'id' | 'name' | 'slug'>,
  Pick<Partner, 'id' | 'name' | 'link' | 'description'>
>

export async function getEventById(id: string): Promise<DetailedMeetup> {
  const data = await queryDirectus<{ meetups_by_id: DetailedMeetup }>(
    `
      query ($id: ID!) {
        meetups_by_id(id: $id) {
          id
          title
          type
          address
          status
          date_start
          date_end
          title_formatted
          registration_link
          announcement_short
          announcement_long
          timetable
          slug
          stream_link
          video_link
          talks {
            id
            paper {
              id
              title
              theses
            }
            company
            scene
            start_time
            slides_url
            record
            speakers {
              persons_id {
                name
                talks {
                  talks_id {
                    id
                    company
                    paper {
                      title
                    }
                  }
                }
                photo {
                  id
                }
              }
            }
          }
          venue {
            id
            name
            slug
          }
          companies {
            companies_id {
              id
              name
              slug
            }
          }
          partners {
            partners_id {
              id
              name
              link
              description
            }
          }
        }
      }
    `,
    { id }
  )

  const meetup = data.meetups_by_id
  if (meetup.talks) {
    meetup.talks = meetup.talks.map(talk => ({
      ...talk,
      speakers: (talk.speakers ?? []).map(speaker => ({
        ...speaker,
        persons_id: {
          ...speaker.persons_id,
          photo: resolvePhotoUrl(speaker.persons_id.photo),
        },
      })),
    }))
  }
  return meetup
}

export type SpeakerListItem = Pick<
  Speaker<Pick<Talk, 'id' | 'company'>>,
  'id' | 'name' | 'photo' | 'talks'
>

export async function getSpeakersPageData(): Promise<{
  page: Pick<Page, 'title' | 'content'>
  speakers: Array<SpeakerListItem>
}> {
  const data = await queryDirectus<{
    pages: Array<Pick<Page, 'title' | 'content'>>
    persons: Array<SpeakerListItem>
  }>(`
    query {
      pages(
        filter: {
          _and: [
            { template: { _eq: "speakers" } }
            { status: { _eq: "published" } }
          ]
        }
        limit: 1
      ) {
        title
        content
      }
      persons(
        filter: {
          talks: { talks_id: { meetup_id: { publish: { _eq: true } } } }
        }
        sort: ["-talks.talks_id.meetup_id.date_start"]
        limit: -1
      ) {
        id
        name
        talks(filter: { talks_id: { meetup_id: { id: { _nnull: true } } } }) {
          talks_id {
            company
          }
        }
        photo {
          id
        }
      }
    }
  `)

  return {
    page: data.pages[0] ?? { title: 'Спикеры', content: '' },
    speakers: data.persons.map(person => ({
      ...person,
      photo: resolvePhotoUrl(person.photo),
    })),
  }
}

export async function getAllSpeakers(): Promise<
  Array<Pick<Speaker, 'id' | 'name'>>
> {
  return fetchPaginated(
    (limit, offset) => `
      query {
        persons(limit: ${limit}, offset: ${offset}) {
          id
          name
        }
      }
    `,
    'persons'
  )
}

export type DetailedSpeaker = Speaker<
  Talk<
    Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
    never,
    Pick<Paper, 'id' | 'title' | 'theses'>
  >
>

export async function getSpeakerById(id: string): Promise<DetailedSpeaker> {
  const data = await queryDirectus<{ persons_by_id: DetailedSpeaker }>(
    `
      query ($id: ID!) {
        persons_by_id(id: $id) {
          id
          status
          telegram
          name
          role
          phone
          email
          about
          github
          link
          photo {
            id
          }
          talks {
            talks_id {
              id
              paper {
                id
                title
                theses
              }
              meetup_id {
                id
                slug
                title
                date_start
              }
            }
          }
        }
      }
    `,
    { id }
  )

  return {
    ...data.persons_by_id,
    photo: resolvePhotoUrl(data.persons_by_id.photo),
  }
}

export async function getAllTalks(): Promise<
  Array<Pick<Talk<never, never, Pick<Paper, 'title'>>, 'id' | 'paper'>>
> {
  return fetchPaginated(
    (limit, offset) => `
      query {
        talks(limit: ${limit}, offset: ${offset}) {
          id
          paper {
            title
          }
        }
      }
    `,
    'talks'
  )
}

export type DetailedTalk = Pick<
  Talk<
    Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
    Pick<Speaker, 'id' | 'name' | 'photo' | 'talks'>,
    Pick<Paper, 'id' | 'title' | 'theses'>
  >,
  'meetup_id' | 'speakers' | 'paper' | 'company' | 'slides_url' | 'record'
>

export async function getTalkById(id: string): Promise<DetailedTalk> {
  const data = await queryDirectus<{ talks_by_id: DetailedTalk }>(
    `
      query ($id: ID!) {
        talks_by_id(id: $id) {
          id
          paper {
            id
            title
            theses
          }
          slides_url
          record
          type
          publish
          company
          scene
          speakers {
            persons_id {
              id
              name
              photo {
                id
              }
              talks {
                talks_id {
                  company
                }
              }
            }
          }
          meetup_id {
            id
            slug
            title
            date_start
          }
        }
      }
    `,
    { id }
  )

  const talk = data.talks_by_id
  return {
    ...talk,
    speakers: (talk.speakers ?? []).map(speaker => ({
      ...speaker,
      persons_id: {
        ...speaker.persons_id,
        photo: resolvePhotoUrl(speaker.persons_id.photo),
      },
    })),
  }
}

export type OrgPerson = Pick<
  Speaker,
  'name' | 'role' | 'photo' | 'about' | 'telegram' | 'email'
>

export async function getContactsPageData(): Promise<{
  page: Pick<Page, 'title' | 'content'>
  persons: Array<OrgPerson>
}> {
  const data = await queryDirectus<{
    pages: Array<Pick<Page, 'title' | 'content'>>
    persons: Array<OrgPerson>
  }>(`
    query {
      pages(
        filter: {
          _and: [
            { template: { _eq: "contacts" } }
            { status: { _eq: "published" } }
          ]
        }
        limit: 1
      ) {
        title
        content
      }
      persons(
        filter: {
          role: { _in: ["organizer", "alumni_organizer", "volunteer"] }
        }
        sort: ["name"]
        limit: -1
      ) {
        id
        name
        role
        about
        email
        telegram
        photo {
          id
        }
      }
    }
  `)

  return {
    page: data.pages[0] ?? { title: 'Контакты', content: '' },
    persons: data.persons.map(person => ({
      ...person,
      photo: resolvePhotoUrl(person.photo),
    })),
  }
}

export async function getAllCmsPages(): Promise<
  Array<Pick<Page, 'id' | 'slug' | 'template'>>
> {
  return fetchPaginated(
    (limit, offset) => `
      query {
        pages(
          filter: {
            _and: [
              { template: { _eq: "page" } }
              { status: { _eq: "published" } }
            ]
          }
          limit: ${limit}
          offset: ${offset}
        ) {
          id
          slug
          template
        }
      }
    `,
    'pages',
    true
  )
}

export async function getPageById(
  id: string
): Promise<Pick<Page, 'title' | 'slug' | 'content'>> {
  const data = await queryDirectus<{
    pages_by_id: Pick<Page, 'title' | 'slug' | 'content'>
  }>(
    `
      query ($id: ID!) {
        pages_by_id(id: $id) {
          title
          slug
          content
        }
      }
    `,
    { id }
  )

  return data.pages_by_id
}
