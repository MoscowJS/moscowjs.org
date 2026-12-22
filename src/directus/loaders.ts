import { createHash } from 'node:crypto'

import {
  ALLOWED_PAGE_TEMPLATES,
  type Config,
  type DirectusAsset,
  type Navigation,
  type Page,
} from '../models'
import { eventPath, pagePath, speakerPath, talkPath } from '../utils/paths'
import { normalizeDirectusAsset } from './assets'
import { type DirectusBuildCache, defaultDirectusCache } from './cache'
import { type DirectusClient, createDirectusClient } from './client'
import { HERO_ASSET_ID, LOGO_ASSET_ID } from './config'
import {
  MEETUP_DETAIL_FIELDS,
  type MeetupDetail,
  SPEAKER_DETAIL_FIELDS,
  type SpeakerDetail,
  TALK_DETAIL_FIELDS,
  type TalkDetail,
  getAllConfig,
  getAllNavigation,
  getFileAssetById,
  getPublishedPages,
} from './queries'

/**
 * Structurally compatible with Astro Content Layer's DataStore and LoaderContext
 * so loaders can be wired directly into `src/content.config.ts` without requiring
 * `astro` as a runtime dependency while Gatsby coexists in the repository.
 */
export type ContentLayerDataStore = {
  set: (entry: {
    id: string
    data: Record<string, unknown>
    digest?: string
  }) => boolean | void
  clear: () => void
  keys?: () => string[]
}

export type ContentLayerLogger = {
  info: (message: string) => void
  warn: (message: string) => void
  error: (message: string) => void
}

export type ContentLayerLoaderContext = {
  collection: string
  store: ContentLayerDataStore
  logger?: ContentLayerLogger
  generateDigest?: (data: unknown) => string
}

export type ContentLayerLoader = {
  name: string
  load: (context: ContentLayerLoaderContext) => Promise<void>
}

export type DirectusLoaderOptions = {
  client?: DirectusClient
  cache?: DirectusBuildCache
}

export type DirectusAssetsLoaderOptions = DirectusLoaderOptions & {
  assetIds?: readonly string[]
}

function computeDigest(
  data: unknown,
  generateDigest?: (data: unknown) => string
): string {
  if (generateDigest) {
    return generateDigest(data)
  }
  return createHash('sha256').update(JSON.stringify(data)).digest('hex')
}

function resolveLoaderDeps(options?: DirectusLoaderOptions): {
  client: DirectusClient
  cache: DirectusBuildCache
} {
  return {
    client: options?.client ?? createDirectusClient(),
    cache: options?.cache ?? defaultDirectusCache,
  }
}

function writeEntries<T extends Record<string, unknown>>(
  context: ContentLayerLoaderContext,
  entries: Array<{ id: string; data: T }>
): void {
  context.store.clear()
  for (const entry of entries) {
    const digest = computeDigest(entry.data, context.generateDigest)
    context.store.set({
      id: entry.id,
      data: entry.data,
      digest,
    })
  }
  context.logger?.info(
    `Loaded ${entries.length} entries into "${context.collection}"`
  )
}

export function directusPersonsLoader(
  options?: DirectusLoaderOptions
): ContentLayerLoader {
  return {
    name: 'directus-persons-loader',
    async load(context) {
      const { client, cache } = resolveLoaderDeps(options)
      const persons = await cache.getOrSet(
        `${client.url}::${client.isBuildMode ? 'build' : 'pr'}::loader:persons`,
        async () => {
          const rows = await client.fetchAllPaginated<SpeakerDetail>(
            'persons',
            {
              fields: SPEAKER_DETAIL_FIELDS,
            }
          )
          return rows.map(person => ({
            ...person,
            photo: normalizeDirectusAsset(person.photo, client.url),
            path: speakerPath(person.name),
          }))
        }
      )

      writeEntries(
        context,
        persons.map(person => ({
          id: String(person.id),
          data: person as unknown as Record<string, unknown>,
        }))
      )
    },
  }
}

export function directusTalksLoader(
  options?: DirectusLoaderOptions
): ContentLayerLoader {
  return {
    name: 'directus-talks-loader',
    async load(context) {
      const { client, cache } = resolveLoaderDeps(options)
      const talks = await cache.getOrSet(
        `${client.url}::${client.isBuildMode ? 'build' : 'pr'}::loader:talks`,
        async () => {
          const rows = await client.fetchAllPaginated<TalkDetail>('talks', {
            fields: TALK_DETAIL_FIELDS,
          })
          return rows.map(talk => ({
            ...talk,
            speakers: (talk.speakers ?? []).map(entry => ({
              ...entry,
              persons_id: entry.persons_id
                ? {
                    ...entry.persons_id,
                    photo: normalizeDirectusAsset(
                      entry.persons_id.photo,
                      client.url
                    ),
                  }
                : entry.persons_id,
            })),
            path: talk.paper?.title ? talkPath(talk.paper.title) : null,
          }))
        }
      )

      writeEntries(
        context,
        talks.map(talk => ({
          id: String(talk.id),
          data: talk as unknown as Record<string, unknown>,
        }))
      )
    },
  }
}

export function directusMeetupsLoader(
  options?: DirectusLoaderOptions
): ContentLayerLoader {
  return {
    name: 'directus-meetups-loader',
    async load(context) {
      const { client, cache } = resolveLoaderDeps(options)
      const meetups = await cache.getOrSet(
        `${client.url}::${client.isBuildMode ? 'build' : 'pr'}::loader:meetups`,
        async () => {
          const rows = await client.fetchAllPaginated<MeetupDetail>('meetups', {
            fields: MEETUP_DETAIL_FIELDS,
            sort: ['-date_start'],
          })
          return rows.map(meetup => ({
            ...meetup,
            talks: (meetup.talks ?? []).map(talk => ({
              ...talk,
              speakers: (talk.speakers ?? []).map(entry => ({
                ...entry,
                persons_id: entry.persons_id
                  ? {
                      ...entry.persons_id,
                      photo: normalizeDirectusAsset(
                        entry.persons_id.photo,
                        client.url
                      ),
                    }
                  : entry.persons_id,
              })),
            })),
            path: eventPath(meetup.slug),
          }))
        }
      )

      writeEntries(
        context,
        meetups.map(meetup => ({
          id: String(meetup.id),
          data: meetup as unknown as Record<string, unknown>,
        }))
      )
    },
  }
}

export function directusPagesLoader(
  options?: DirectusLoaderOptions
): ContentLayerLoader {
  return {
    name: 'directus-pages-loader',
    async load(context) {
      const { client, cache } = resolveLoaderDeps(options)
      const pages: Page[] = await getPublishedPages(client, cache)

      writeEntries(
        context,
        pages
          .filter(page =>
            (ALLOWED_PAGE_TEMPLATES as readonly string[]).includes(
              page.template
            )
          )
          .map(page => ({
            id: String(page.id),
            data: {
              ...page,
              path: pagePath(page.slug),
            } as unknown as Record<string, unknown>,
          }))
      )
    },
  }
}

export function directusNavigationLoader(
  options?: DirectusLoaderOptions
): ContentLayerLoader {
  return {
    name: 'directus-navigation-loader',
    async load(context) {
      const { client, cache } = resolveLoaderDeps(options)
      const items: Navigation[] = await getAllNavigation(client, cache)

      writeEntries(
        context,
        items.map(item => ({
          id: String(item.id),
          data: {
            ...item,
            external: Boolean(item.customUrl),
            url: item.customUrl || pagePath(item.slug[0]),
          } as unknown as Record<string, unknown>,
        }))
      )
    },
  }
}

export function directusConfigLoader(
  options?: DirectusLoaderOptions
): ContentLayerLoader {
  return {
    name: 'directus-config-loader',
    async load(context) {
      const { client, cache } = resolveLoaderDeps(options)
      const items: Config[] = await getAllConfig(client, cache)

      writeEntries(
        context,
        items.map(item => ({
          id: item.type ? `${item.type}:${item.name}` : item.name,
          data: item as unknown as Record<string, unknown>,
        }))
      )
    },
  }
}

export function directusAssetsLoader(
  options?: DirectusAssetsLoaderOptions
): ContentLayerLoader {
  const assetIds = Array.from(
    new Set([HERO_ASSET_ID, LOGO_ASSET_ID, ...(options?.assetIds ?? [])])
  )

  return {
    name: 'directus-assets-loader',
    async load(context) {
      const { client, cache } = resolveLoaderDeps(options)
      const assets: DirectusAsset[] = await Promise.all(
        assetIds.map(id => getFileAssetById(client, id, cache))
      )

      writeEntries(
        context,
        assets.map(asset => ({
          id: asset.id,
          data: asset as unknown as Record<string, unknown>,
        }))
      )
    },
  }
}

export function createDirectusLoaders(options?: DirectusAssetsLoaderOptions) {
  const { client, cache } = resolveLoaderDeps(options)
  const shared = { client, cache }

  return {
    persons: directusPersonsLoader(shared),
    talks: directusTalksLoader(shared),
    meetups: directusMeetupsLoader(shared),
    pages: directusPagesLoader(shared),
    navigation: directusNavigationLoader(shared),
    config: directusConfigLoader(shared),
    assets: directusAssetsLoader({ ...shared, assetIds: options?.assetIds }),
  }
}
