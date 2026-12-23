import {
  ALLOWED_PAGE_TEMPLATES,
  type AllowedPageTemplate,
  type Company,
  type Config,
  type DirectusAsset,
  type Meetup,
  type Navigation,
  type Page,
  type Paper,
  type Partner,
  type Speaker,
  type Talk,
  type Venue,
} from '../models'
import { eventPath, pagePath, speakerPath, talkPath } from '../utils/paths'
import {
  type RawDirectusAsset,
  directusPhotoFields,
  normalizeDirectusAsset,
} from './assets'
import { type DirectusBuildCache, defaultDirectusCache } from './cache'
import type { DirectusClient } from './client'
import { HERO_ASSET_ID } from './config'

export type NavigationPlacement = 'header' | 'footer-left'

export type PersonRouteRecord = {
  id: string
  name: string
  path: string
}

export type TalkRouteRecord = {
  id: string
  title: string
  path: string
}

export type MeetupRouteRecord = {
  id: string
  slug: string
  title: string
  path: string
}

export type PageRouteRecord = {
  id: string
  slug: string
  template: AllowedPageTemplate
  path: string
}

export type MeetupSummary = Pick<
  Meetup<
    Pick<Talk, 'id' | 'company'>,
    Pick<Venue, 'id' | 'name' | 'slug'>,
    Pick<Company, 'id' | 'name' | 'slug'>,
    Pick<Partner, 'id' | 'name' | 'link' | 'description'>
  >,
  | 'id'
  | 'title'
  | 'type'
  | 'address'
  | 'status'
  | 'date_start'
  | 'date_end'
  | 'title_formatted'
  | 'registration_link'
  | 'announcement_short'
  | 'announcement_long'
  | 'slug'
  | 'stream_link'
  | 'video_link'
  | 'talks'
  | 'venue'
  | 'companies'
  | 'partners'
>

export type MeetupDetailSpeaker = Pick<
  Speaker<
    Pick<Talk<never, never, Pick<Paper, 'title'>>, 'id' | 'company' | 'paper'>
  >,
  'id' | 'name' | 'photo' | 'talks'
>

export type MeetupDetailTalk = Pick<
  Talk<never, MeetupDetailSpeaker, Pick<Paper, 'id' | 'title' | 'theses'>>,
  | 'id'
  | 'paper'
  | 'company'
  | 'scene'
  | 'start_time'
  | 'slides_url'
  | 'record'
  | 'speakers'
>

export type MeetupDetail = Pick<
  Meetup<
    MeetupDetailTalk,
    Pick<Venue, 'id' | 'name' | 'slug'>,
    Pick<Company, 'id' | 'name' | 'slug'>,
    Pick<Partner, 'id' | 'name' | 'link' | 'description'>
  >,
  | 'id'
  | 'title'
  | 'type'
  | 'address'
  | 'status'
  | 'date_start'
  | 'date_end'
  | 'title_formatted'
  | 'registration_link'
  | 'announcement_short'
  | 'announcement_long'
  | 'timetable'
  | 'slug'
  | 'stream_link'
  | 'video_link'
  | 'talks'
  | 'venue'
  | 'companies'
  | 'partners'
>

export type SpeakerListItem = Pick<
  Speaker<Pick<Talk, 'company'>>,
  'id' | 'name' | 'photo' | 'talks'
>

export type SpeakerDetail = Speaker<
  Pick<
    Talk<
      Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
      never,
      Pick<Paper, 'id' | 'title' | 'theses'>
    >,
    'id' | 'paper' | 'meetup_id'
  >
>

export type TalkDetail = Omit<
  Pick<
    Talk<
      Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
      Pick<Speaker<Pick<Talk, 'company'>>, 'id' | 'name' | 'photo' | 'talks'>,
      Pick<Paper, 'id' | 'title' | 'theses'>
    >,
    | 'id'
    | 'paper'
    | 'slides_url'
    | 'record'
    | 'type'
    | 'publish'
    | 'company'
    | 'scene'
    | 'start_time'
    | 'speakers'
    | 'meetup_id'
  >,
  'meetup_id'
> & {
  meetup_id: Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'> | null
}

export type ContactPerson = Pick<
  Speaker,
  'id' | 'name' | 'role' | 'about' | 'email' | 'telegram' | 'photo'
>

export type HomePageData = {
  totalCount: number
  latestEvent: MeetupSummary | undefined
  otherEvents: MeetupSummary[]
  meetups: MeetupSummary[]
  heroAsset: DirectusAsset
}

export const MEETUP_SUMMARY_FIELDS = [
  'id',
  'title',
  'type',
  'address',
  'status',
  'date_start',
  'date_end',
  'title_formatted',
  'registration_link',
  'announcement_short',
  'announcement_long',
  'slug',
  'stream_link',
  'video_link',
  'talks.id',
  'talks.company',
  'venue.id',
  'venue.name',
  'venue.slug',
  'companies.companies_id.id',
  'companies.companies_id.name',
  'companies.companies_id.slug',
  'partners.partners_id.id',
  'partners.partners_id.name',
  'partners.partners_id.link',
  'partners.partners_id.description',
] as const

export const MEETUP_DETAIL_FIELDS = [
  'id',
  'title',
  'type',
  'address',
  'status',
  'date_start',
  'date_end',
  'title_formatted',
  'registration_link',
  'announcement_short',
  'announcement_long',
  'timetable',
  'slug',
  'stream_link',
  'video_link',
  'talks.id',
  'talks.paper.id',
  'talks.paper.title',
  'talks.paper.theses',
  'talks.company',
  'talks.scene',
  'talks.start_time',
  'talks.slides_url',
  'talks.record',
  'talks.speakers.persons_id.id',
  'talks.speakers.persons_id.name',
  'talks.speakers.persons_id.talks.talks_id.id',
  'talks.speakers.persons_id.talks.talks_id.company',
  'talks.speakers.persons_id.talks.talks_id.paper.title',
  ...directusPhotoFields('talks.speakers.persons_id.photo'),
  'venue.id',
  'venue.name',
  'venue.slug',
  'companies.companies_id.id',
  'companies.companies_id.name',
  'companies.companies_id.slug',
  'partners.partners_id.id',
  'partners.partners_id.name',
  'partners.partners_id.link',
  'partners.partners_id.description',
] as const

export const SPEAKERS_LIST_FIELDS = [
  'id',
  'name',
  'talks.talks_id.company',
  ...directusPhotoFields('photo'),
] as const

export const SPEAKER_DETAIL_FIELDS = [
  'id',
  'status',
  'telegram',
  'name',
  'role',
  'phone',
  'email',
  'about',
  'github',
  'link',
  ...directusPhotoFields('photo'),
  'talks.talks_id.id',
  'talks.talks_id.paper.id',
  'talks.talks_id.paper.title',
  'talks.talks_id.paper.theses',
  'talks.talks_id.meetup_id.id',
  'talks.talks_id.meetup_id.slug',
  'talks.talks_id.meetup_id.title',
  'talks.talks_id.meetup_id.date_start',
] as const

export const TALK_DETAIL_FIELDS = [
  'id',
  'paper.id',
  'paper.title',
  'paper.theses',
  'slides_url',
  'record',
  'type',
  'publish',
  'company',
  'scene',
  'start_time',
  'speakers.persons_id.id',
  'speakers.persons_id.name',
  ...directusPhotoFields('speakers.persons_id.photo'),
  'speakers.persons_id.talks.talks_id.company',
  'meetup_id.id',
  'meetup_id.slug',
  'meetup_id.title',
  'meetup_id.date_start',
] as const

export const CONTACT_PERSON_FIELDS = [
  'id',
  'name',
  'role',
  'about',
  'email',
  'telegram',
  ...directusPhotoFields('photo'),
] as const

export const PAGE_FIELDS = [
  'id',
  'title',
  'slug',
  'status',
  'content',
  'template',
  'date_created',
] as const

export const NAVIGATION_FIELDS = [
  'id',
  'status',
  'title',
  'navigation',
  'order',
  'slug',
  'customUrl',
] as const

export const CONFIG_FIELDS = ['name', 'value', 'type'] as const

function cacheKey(client: DirectusClient, scope: string): string {
  return `${client.url}::${client.isBuildMode ? 'build' : 'pr'}::${scope}`
}

function normalizeSpeakerPhoto<T extends { photo?: RawDirectusAsset }>(
  person: T,
  baseUrl: string
): Omit<T, 'photo'> & { photo: DirectusAsset | null } {
  return {
    ...person,
    photo: normalizeDirectusAsset(person.photo, baseUrl),
  }
}

function normalizeMeetupDetail(
  meetup: MeetupDetail,
  baseUrl: string
): MeetupDetail {
  return {
    ...meetup,
    talks: (meetup.talks ?? []).map(talk => ({
      ...talk,
      speakers: (talk.speakers ?? []).map(entry => ({
        ...entry,
        persons_id: entry.persons_id
          ? normalizeSpeakerPhoto(entry.persons_id, baseUrl)
          : entry.persons_id,
      })),
    })),
  }
}

function normalizeTalkDetail(talk: TalkDetail, baseUrl: string): TalkDetail {
  return {
    ...talk,
    speakers: (talk.speakers ?? []).map(entry => ({
      ...entry,
      persons_id: entry.persons_id
        ? normalizeSpeakerPhoto(entry.persons_id, baseUrl)
        : entry.persons_id,
    })),
  }
}

// --- Route generation queries (gatsby-node.ts parity) ---

export function getPersonRoutes(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<PersonRouteRecord[]> {
  return cache.getOrSet(cacheKey(client, 'routes:persons'), async () => {
    const persons = await client.fetchAllPaginated<
      Pick<Speaker, 'id' | 'name'>
    >('persons', { fields: ['id', 'name'] })
    return persons.map(person => ({
      id: person.id,
      name: person.name,
      path: speakerPath(person.name),
    }))
  })
}

export function getTalkRoutes(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<TalkRouteRecord[]> {
  return cache.getOrSet(cacheKey(client, 'routes:talks'), async () => {
    const talks = await client.fetchAllPaginated<{
      id: string
      paper?: { title?: string | null } | null
    }>('talks', { fields: ['id', 'paper.title'] })

    const routes: TalkRouteRecord[] = []
    for (const talk of talks) {
      if (!talk.paper?.title) {
        continue
      }
      routes.push({
        id: talk.id,
        title: talk.paper.title,
        path: talkPath(talk.paper.title),
      })
    }
    return routes
  })
}

export function getMeetupRoutes(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<MeetupRouteRecord[]> {
  return cache.getOrSet(cacheKey(client, 'routes:meetups'), async () => {
    const meetups = await client.fetchAllPaginated<
      Pick<Meetup, 'id' | 'slug' | 'title'>
    >('meetups', { fields: ['id', 'slug', 'title'] })
    return meetups.map(meetup => ({
      id: meetup.id,
      slug: meetup.slug,
      title: meetup.title,
      path: eventPath(meetup.slug),
    }))
  })
}

export function getPageRoutes(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<PageRouteRecord[]> {
  return cache.getOrSet(cacheKey(client, 'routes:pages'), async () => {
    const pages = await client.fetchAllPaginated<{
      id: string
      slug: string
      template: AllowedPageTemplate
    }>(
      'pages',
      {
        fields: ['id', 'slug', 'template'],
        filter: {
          _and: [
            { template: { _in: [...ALLOWED_PAGE_TEMPLATES] } },
            { status: { _eq: 'published' } },
          ],
        },
      },
      { buildMode: true }
    )
    return pages.map(page => ({
      id: page.id,
      slug: page.slug,
      template: page.template,
      path: pagePath(page.slug),
    }))
  })
}

// --- Home page queries (src/pages/index.tsx parity) ---

export function getPublishedMeetupsCount(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<number> {
  return cache.getOrSet(
    cacheKey(client, 'meetups:aggregated:count'),
    async () => {
      const rows = await client.getAggregate<{
        count?: { id?: number | string | null }
      }>('meetups', {
        filter: { publish: { _eq: true } },
        aggregate: { count: 'id' },
      })

      const rawCount = rows.at(0)?.count?.id
      const parsed = rawCount != null ? Number(rawCount) : 0
      return Number.isFinite(parsed) ? parsed : 0
    }
  )
}

export function getLatestMeetups(
  client: DirectusClient,
  limit = 6,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<MeetupSummary[]> {
  return cache.getOrSet(cacheKey(client, `meetups:latest:${limit}`), () =>
    client.getItems<MeetupSummary>('meetups', {
      filter: { publish: { _eq: true } },
      sort: ['-date_start'],
      limit,
      fields: MEETUP_SUMMARY_FIELDS,
    })
  )
}

export async function getHomePageData(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<HomePageData> {
  const [totalCount, meetups, heroAsset] = await Promise.all([
    getPublishedMeetupsCount(client, cache),
    getLatestMeetups(client, 6, cache),
    getFileAssetById(client, HERO_ASSET_ID, cache),
  ])

  const [latestEvent, ...otherEvents] = meetups
  return {
    totalCount,
    latestEvent,
    otherEvents,
    meetups,
    heroAsset,
  }
}

// --- Events & Event detail queries ---

export function getPublishedMeetups(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<MeetupSummary[]> {
  return cache.getOrSet(cacheKey(client, 'meetups:published:all'), () =>
    client.getItems<MeetupSummary>('meetups', {
      filter: { publish: { _eq: true } },
      sort: ['-date_start'],
      limit: -1,
      fields: MEETUP_SUMMARY_FIELDS,
    })
  )
}

export function getMeetupById(
  client: DirectusClient,
  id: string,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<MeetupDetail> {
  return cache.getOrSet(cacheKey(client, `meetups:id:${id}`), async () => {
    const meetup = await client.getItemById<MeetupDetail>('meetups', id, {
      fields: MEETUP_DETAIL_FIELDS,
    })
    return normalizeMeetupDetail(meetup, client.url)
  })
}

export function getAllMeetupDetails(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<MeetupDetail[]> {
  return cache.getOrSet(cacheKey(client, 'meetups:detail:all'), async () => {
    const meetups = await client.fetchAllPaginated<MeetupDetail>('meetups', {
      fields: MEETUP_DETAIL_FIELDS,
    })
    return meetups.map(meetup => normalizeMeetupDetail(meetup, client.url))
  })
}

// --- Speakers & Speaker detail queries ---

export function getSpeakersList(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<SpeakerListItem[]> {
  return cache.getOrSet(cacheKey(client, 'persons:speakers'), async () => {
    const persons = await client.getItems<SpeakerListItem>('persons', {
      filter: {
        talks: { talks_id: { meetup_id: { publish: { _eq: true } } } },
      },
      deep: {
        talks: {
          _filter: {
            talks_id: { meetup_id: { id: { _nnull: true } } },
          },
        },
      },
      sort: ['-talks.talks_id.meetup_id.date_start'],
      limit: -1,
      fields: SPEAKERS_LIST_FIELDS,
    })
    return persons.map(person => normalizeSpeakerPhoto(person, client.url))
  })
}

export function getSpeakerById(
  client: DirectusClient,
  id: string,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<SpeakerDetail> {
  return cache.getOrSet(cacheKey(client, `persons:id:${id}`), async () => {
    const speaker = await client.getItemById<SpeakerDetail>('persons', id, {
      fields: SPEAKER_DETAIL_FIELDS,
    })
    return normalizeSpeakerPhoto(speaker, client.url)
  })
}

export function getAllSpeakerDetails(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<SpeakerDetail[]> {
  return cache.getOrSet(cacheKey(client, 'persons:detail:all'), async () => {
    const speakers = await client.fetchAllPaginated<SpeakerDetail>('persons', {
      fields: SPEAKER_DETAIL_FIELDS,
    })
    return speakers.map(speaker => normalizeSpeakerPhoto(speaker, client.url))
  })
}

// --- Talk detail query ---

export function getTalkById(
  client: DirectusClient,
  id: string,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<TalkDetail> {
  return cache.getOrSet(cacheKey(client, `talks:id:${id}`), async () => {
    const talk = await client.getItemById<TalkDetail>('talks', id, {
      fields: TALK_DETAIL_FIELDS,
    })
    return normalizeTalkDetail(talk, client.url)
  })
}

export function getAllTalkDetails(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<TalkDetail[]> {
  return cache.getOrSet(cacheKey(client, 'talks:detail:all'), async () => {
    const talks = await client.fetchAllPaginated<TalkDetail>('talks', {
      fields: TALK_DETAIL_FIELDS,
    })
    return talks.map(talk => normalizeTalkDetail(talk, client.url))
  })
}

// --- Contacts query ---

export function getOrganizersAndVolunteers(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<ContactPerson[]> {
  return cache.getOrSet(cacheKey(client, 'persons:contacts'), async () => {
    const persons = await client.getItems<ContactPerson>('persons', {
      filter: {
        role: { _in: ['organizer', 'alumni_organizer', 'volunteer'] },
      },
      sort: ['name'],
      limit: -1,
      fields: CONTACT_PERSON_FIELDS,
    })
    return persons.map(person => normalizeSpeakerPhoto(person, client.url))
  })
}

// --- Pages queries ---

export function getPageById(
  client: DirectusClient,
  id: string,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<Page> {
  return cache.getOrSet(cacheKey(client, `pages:id:${id}`), () =>
    client.getItemById<Page>('pages', id, {
      fields: PAGE_FIELDS,
    })
  )
}

export function getPublishedPages(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<Page[]> {
  return cache.getOrSet(cacheKey(client, 'pages:published:all'), () =>
    client.fetchAllPaginated<Page>(
      'pages',
      {
        fields: PAGE_FIELDS,
        filter: {
          _and: [
            { template: { _in: [...ALLOWED_PAGE_TEMPLATES] } },
            { status: { _eq: 'published' } },
          ],
        },
      },
      { buildMode: true }
    )
  )
}

// --- Navigation queries ---

export function getNavigation(
  client: DirectusClient,
  placement: NavigationPlacement,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<Navigation[]> {
  return cache.getOrSet(cacheKey(client, `navigation:${placement}`), () =>
    client.getItems<Navigation>('navigation', {
      filter: {
        status: { _eq: 'published' },
        navigation: { _eq: placement },
      },
      sort: ['order'],
      limit: -1,
      fields: NAVIGATION_FIELDS,
    })
  )
}

export function getAllNavigation(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<Navigation[]> {
  return cache.getOrSet(cacheKey(client, 'navigation:published:all'), () =>
    client.getItems<Navigation>('navigation', {
      filter: { status: { _eq: 'published' } },
      sort: ['order'],
      limit: -1,
      fields: NAVIGATION_FIELDS,
    })
  )
}

// --- Config queries ---

export function getAllConfig(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<Config[]> {
  return cache.getOrSet(cacheKey(client, 'config:all'), () =>
    client.getItems<Config>('config', {
      limit: -1,
      fields: CONFIG_FIELDS,
    })
  )
}

export function getQnaConfig(
  client: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<Config[]> {
  return cache.getOrSet(cacheKey(client, 'config:qna'), () =>
    client.getItems<Config>('config', {
      filter: { type: { _eq: 'qna' } },
      limit: -1,
      fields: CONFIG_FIELDS,
    })
  )
}

// --- Asset queries ---

export function getFileAssetById(
  client: DirectusClient,
  id: string,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<DirectusAsset> {
  return cache.getOrSet(cacheKey(client, `files:id:${id}`), () =>
    client.getFileById(id)
  )
}
