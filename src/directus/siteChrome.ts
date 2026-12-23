import type { Config, DirectusAsset, Navigation } from '../models'
import { pagePath } from '../utils/paths'
import { transformConfig } from '../utils/transformConfig'
import { sanitizeHref } from '../utils/urls'
import { type DirectusBuildCache, defaultDirectusCache } from './cache'
import { type DirectusClient, createDirectusClient } from './client'
import { HERO_ASSET_ID, LOGO_ASSET_ID } from './config'
import {
  getAllConfig,
  getFileAssetById,
  getNavigation,
  getQnaConfig,
} from './queries'

export type ResolvedNavigationItem = {
  id: string
  title: string
  url: string
  external: boolean
  order: number
}

export type SiteMetadata = {
  title?: string
  description?: string
  author?: string
  raw: Record<string, string>
}

export type SiteChromeData = {
  headerNavigation: ResolvedNavigationItem[]
  footerNavigation: ResolvedNavigationItem[]
  metadata: SiteMetadata
  config: Config[]
  heroAsset: DirectusAsset
  logoAsset: DirectusAsset
}

let defaultClient: DirectusClient | null = null

function getClient(client?: DirectusClient): DirectusClient {
  if (client) {
    return client
  }
  if (!defaultClient) {
    defaultClient = createDirectusClient()
  }
  return defaultClient
}

export function resetDefaultDirectusClient(): void {
  defaultClient = null
}

export function resolveNavigationItems(
  items: Navigation[]
): ResolvedNavigationItem[] {
  return items.flatMap(nav => {
    const hasCustomUrl =
      typeof nav.customUrl === 'string' && nav.customUrl.trim().length > 0
    const rawUrl = hasCustomUrl ? nav.customUrl : pagePath(nav.slug[0])
    const url = sanitizeHref(rawUrl, {
      context: hasCustomUrl
        ? `navigation(${nav.id}).customUrl`
        : `navigation(${nav.id}).slug`,
    })
    if (!url) {
      return []
    }
    return [
      {
        id: nav.id,
        external: hasCustomUrl,
        url,
        title: nav.title,
        order: nav.order,
      },
    ]
  })
}

export async function getHeaderNavigation(
  client?: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<ResolvedNavigationItem[]> {
  const items = await getNavigation(getClient(client), 'header', cache)
  return resolveNavigationItems(items)
}

export async function getFooterNavigation(
  client?: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<ResolvedNavigationItem[]> {
  const items = await getNavigation(getClient(client), 'footer-left', cache)
  return resolveNavigationItems(items)
}

export async function getSiteMetadata(
  client?: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<SiteMetadata> {
  const records = await getAllConfig(getClient(client), cache)
  const raw: Record<string, string> = {}
  for (const record of records) {
    raw[record.name] = record.value
  }
  return {
    title: raw['title'],
    description: raw['description'],
    author: raw['author'],
    raw,
  }
}

export async function getQnaSessionConfig(
  client?: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<{
  session?: string
  cfpform: string
  records: Config[]
}> {
  const records = await getQnaConfig(getClient(client), cache)
  const transformed = transformConfig(records)
  return {
    session: transformed['session']?.value,
    cfpform: transformed['cfpform']?.value ?? 'directus',
    records,
  }
}

export function getHeroAsset(
  client?: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<DirectusAsset> {
  return getFileAssetById(getClient(client), HERO_ASSET_ID, cache)
}

export function getLogoAsset(
  client?: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<DirectusAsset> {
  return getFileAssetById(getClient(client), LOGO_ASSET_ID, cache)
}

export async function getSiteChrome(
  client?: DirectusClient,
  cache: DirectusBuildCache = defaultDirectusCache
): Promise<SiteChromeData> {
  const resolvedClient = getClient(client)
  const [
    headerNavigation,
    footerNavigation,
    config,
    metadata,
    heroAsset,
    logoAsset,
  ] = await Promise.all([
    getHeaderNavigation(resolvedClient, cache),
    getFooterNavigation(resolvedClient, cache),
    getAllConfig(resolvedClient, cache),
    getSiteMetadata(resolvedClient, cache),
    getHeroAsset(resolvedClient, cache),
    getLogoAsset(resolvedClient, cache),
  ])

  return {
    headerNavigation,
    footerNavigation,
    metadata,
    config,
    heroAsset,
    logoAsset,
  }
}
