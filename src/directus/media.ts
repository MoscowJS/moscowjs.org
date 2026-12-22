import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'

import type { DirectusAsset } from '../models'
import { DirectusError } from './client'
import {
  type DirectusEnv,
  assertServerRuntime,
  normalizeDirectusUrl,
} from './config'

export type AstroRemotePattern = {
  protocol: 'http' | 'https'
  hostname: string
  port?: string
  pathname: string
}

export type DirectusMediaCacheEntry = {
  data: Buffer
  contentType: string
  etag?: string
  lastModified?: string
  filePath: string
}

export type DirectusMediaCacheOptions = {
  url?: string
  token?: string
  cacheDir?: string
  fetch?: typeof fetch
  env?: DirectusEnv
}

export const DEFAULT_DIRECTUS_MEDIA_CACHE_DIR = path.join(
  '.cache',
  'directus-assets'
)

export const HERO_IMAGE_OPTIONS = {
  width: 2560,
  height: 800,
  fit: 'cover',
  position: 'center',
  format: 'webp',
} as const

export const HEADER_LOGO_OPTIONS = {
  width: 120,
  quality: 100,
  format: 'webp',
} as const

export const PORTRAIT_IMAGE_OPTIONS = {
  width: 150,
  height: 150,
  fit: 'cover',
  position: 'center',
  format: 'webp',
  quality: 80,
} as const

/**
 * Parses DIRECTUS_URL into Astro `image.remotePatterns` entries so
 * `astro:assets` allows build-time optimization of Directus `/assets/*` URLs.
 */
export function resolveDirectusRemotePatterns(
  rawUrl: string | undefined = process.env['DIRECTUS_URL']
): AstroRemotePattern[] {
  if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
    return []
  }

  let parsed: URL
  try {
    parsed = new URL(normalizeDirectusUrl(rawUrl))
  } catch {
    return []
  }

  const protocol = parsed.protocol.replace(/:$/, '')
  if (protocol !== 'http' && protocol !== 'https') {
    return []
  }

  const basePath = parsed.pathname.replace(/\/+$/, '')
  const pattern: AstroRemotePattern = {
    protocol,
    hostname: parsed.hostname,
    pathname: `${basePath}/assets/**`,
  }

  if (parsed.port) {
    pattern.port = parsed.port
  }

  return [pattern]
}

/**
 * Computes explicit target dimensions for the header logo while preserving its
 * aspect ratio when Directus file metadata includes width and height.
 */
export function resolveLogoDimensions(
  asset: Pick<DirectusAsset, 'width' | 'height'> | null | undefined,
  targetWidth: number = HEADER_LOGO_OPTIONS.width
): { width: number; height?: number } {
  if (
    asset &&
    typeof asset.width === 'number' &&
    asset.width > 0 &&
    typeof asset.height === 'number' &&
    asset.height > 0
  ) {
    return {
      width: targetWidth,
      height: Math.max(
        1,
        Math.round((targetWidth * asset.height) / asset.width)
      ),
    }
  }
  return { width: targetWidth }
}

function hashAssetKey(assetUrl: string): string {
  return createHash('sha256').update(assetUrl).digest('hex')
}

function extractRequestUrl(input: string | URL | Request): URL | null {
  try {
    if (typeof input === 'string') {
      return new URL(input)
    }
    if (input instanceof URL) {
      return input
    }
    if (typeof input === 'object' && input !== null && 'url' in input) {
      return new URL(input.url)
    }
    return null
  } catch {
    return null
  }
}

export function isDirectusAssetUrl(
  candidateUrl: URL,
  directusBaseUrl: string
): boolean {
  let base: URL
  try {
    base = new URL(normalizeDirectusUrl(directusBaseUrl))
  } catch {
    return false
  }

  if (candidateUrl.origin !== base.origin) {
    return false
  }

  const basePath = base.pathname.replace(/\/+$/, '')
  const assetPrefix = `${basePath}/assets/`
  return candidateUrl.pathname.startsWith(assetPrefix)
}

type StoredMeta = {
  contentType: string
  etag?: string
  lastModified?: string
}

/**
 * Build-time authenticated Directus asset downloader and disk/memory cache.
 * Keeps DIRECTUS_TOKEN strictly in Node.js build memory and never embeds it in
 * URLs, HTML, CSS, or client JavaScript bundles.
 */
export class DirectusMediaCache {
  readonly baseUrl: string
  readonly cacheDir: string
  private readonly token: string | undefined
  private readonly fetchImpl: typeof fetch
  private readonly inflight = new Map<
    string,
    Promise<DirectusMediaCacheEntry>
  >()

  constructor(options: DirectusMediaCacheOptions = {}) {
    assertServerRuntime()

    const env = options.env ?? process.env
    const rawUrl = options.url ?? env['DIRECTUS_URL']
    if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
      throw new Error('ENV DIRECTUS_URL is required')
    }

    const rawToken = options.token ?? env['DIRECTUS_TOKEN']
    this.baseUrl = normalizeDirectusUrl(rawUrl)
    this.token =
      typeof rawToken === 'string' && rawToken.trim().length > 0
        ? rawToken.trim()
        : undefined
    this.cacheDir = path.resolve(
      options.cacheDir ?? DEFAULT_DIRECTUS_MEDIA_CACHE_DIR
    )

    const resolvedFetch = options.fetch ?? globalThis.fetch
    if (typeof resolvedFetch !== 'function') {
      throw new Error('Global fetch is unavailable; provide options.fetch')
    }
    this.fetchImpl = resolvedFetch
  }

  private getCachePaths(assetUrl: string): {
    dataPath: string
    metaPath: string
  } {
    const key = hashAssetKey(assetUrl)
    return {
      dataPath: path.join(this.cacheDir, `${key}.bin`),
      metaPath: path.join(this.cacheDir, `${key}.json`),
    }
  }

  private async readFromDisk(
    assetUrl: string
  ): Promise<DirectusMediaCacheEntry | null> {
    const { dataPath, metaPath } = this.getCachePaths(assetUrl)
    try {
      const [data, rawMeta] = await Promise.all([
        fs.readFile(dataPath),
        fs.readFile(metaPath, 'utf8'),
      ])
      const meta = JSON.parse(rawMeta) as StoredMeta
      return {
        data,
        contentType: meta.contentType || 'application/octet-stream',
        etag: meta.etag,
        lastModified: meta.lastModified,
        filePath: dataPath,
      }
    } catch {
      return null
    }
  }

  private async writeToDisk(
    assetUrl: string,
    entry: Omit<DirectusMediaCacheEntry, 'filePath'>
  ): Promise<string> {
    await fs.mkdir(this.cacheDir, { recursive: true })
    const { dataPath, metaPath } = this.getCachePaths(assetUrl)
    const meta: StoredMeta = {
      contentType: entry.contentType,
      ...(entry.etag ? { etag: entry.etag } : {}),
      ...(entry.lastModified ? { lastModified: entry.lastModified } : {}),
    }

    await Promise.all([
      fs.writeFile(dataPath, new Uint8Array(entry.data)),
      fs.writeFile(metaPath, JSON.stringify(meta)),
    ])
    return dataPath
  }

  async getAssetByUrl(assetUrl: string): Promise<DirectusMediaCacheEntry> {
    assertServerRuntime()

    const parsed = extractRequestUrl(assetUrl)
    if (!parsed || !isDirectusAssetUrl(parsed, this.baseUrl)) {
      throw new DirectusError(
        'Refusing to fetch non-Directus asset URL through DirectusMediaCache',
        400,
        assetUrl
      )
    }

    // Strip any query string containing sensitive params from the canonical cache key
    const canonicalUrl = `${parsed.origin}${parsed.pathname}${parsed.search}`

    const existing = this.inflight.get(canonicalUrl)
    if (existing) {
      return existing
    }

    const pending = (async (): Promise<DirectusMediaCacheEntry> => {
      const cached = await this.readFromDisk(canonicalUrl)
      if (cached) {
        return cached
      }

      const headers: Record<string, string> = {}
      if (this.token) {
        headers['Authorization'] = `Bearer ${this.token}`
      }

      const response = await this.fetchImpl(canonicalUrl, {
        method: 'GET',
        headers,
      })

      if (!response.ok) {
        throw new DirectusError(
          `Directus asset download failed with status ${response.status}`,
          response.status,
          parsed.pathname
        )
      }

      const data = Buffer.from(await response.arrayBuffer())
      const contentType =
        response.headers.get('content-type') || 'application/octet-stream'
      const etag = response.headers.get('etag') ?? undefined
      const lastModified = response.headers.get('last-modified') ?? undefined

      const filePath = await this.writeToDisk(canonicalUrl, {
        data,
        contentType,
        etag,
        lastModified,
      })

      return {
        data,
        contentType,
        etag,
        lastModified,
        filePath,
      }
    })().finally(() => {
      this.inflight.delete(canonicalUrl)
    })

    this.inflight.set(canonicalUrl, pending)
    return pending
  }

  async getAssetById(assetId: string): Promise<DirectusMediaCacheEntry> {
    const url = `${this.baseUrl}/assets/${encodeURIComponent(assetId)}`
    return this.getAssetByUrl(url)
  }
}

export function createDirectusMediaCache(
  options?: DirectusMediaCacheOptions
): DirectusMediaCache {
  return new DirectusMediaCache(options)
}

/**
 * Creates a `fetch` wrapper that intercepts requests to `${DIRECTUS_URL}/assets/*`
 * and fulfills them via `DirectusMediaCache` with `Authorization: Bearer` headers,
 * allowing `astro:assets` (`<Image />` and `getImage()`) to optimize authenticated
 * Directus media at build time without exposing `DIRECTUS_TOKEN`.
 */
export function createDirectusAssetFetch(
  options: DirectusMediaCacheOptions = {}
): typeof fetch {
  assertServerRuntime()

  const baseFetch = options.fetch ?? globalThis.fetch
  if (typeof baseFetch !== 'function') {
    throw new Error('Global fetch is unavailable; provide options.fetch')
  }

  const cache = new DirectusMediaCache({
    ...options,
    fetch: baseFetch,
  })

  return (async (
    input: string | URL | Request,
    init?: RequestInit
  ): Promise<Response> => {
    const parsedUrl = extractRequestUrl(input)
    if (!parsedUrl || !isDirectusAssetUrl(parsedUrl, cache.baseUrl)) {
      return baseFetch(input, init)
    }

    const entry = await cache.getAssetByUrl(parsedUrl.toString())
    const responseHeaders = new Headers({
      'Content-Type': entry.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    })
    if (entry.etag) {
      responseHeaders.set('ETag', entry.etag)
    }
    if (entry.lastModified) {
      responseHeaders.set('Last-Modified', entry.lastModified)
    }

    return new Response(new Uint8Array(entry.data), {
      status: 200,
      headers: responseHeaders,
    })
  }) as typeof fetch
}

/**
 * Installs the authenticated Directus asset `fetch` wrapper on `globalThis.fetch`
 * during Node.js build/dev execution and returns a restore function.
 */
export function installDirectusAssetFetch(
  options: DirectusMediaCacheOptions = {}
): () => void {
  assertServerRuntime()

  const originalFetch = options.fetch ?? globalThis.fetch
  const wrappedFetch = createDirectusAssetFetch({
    ...options,
    fetch: originalFetch,
  })

  globalThis.fetch = wrappedFetch

  return () => {
    if (globalThis.fetch === wrappedFetch) {
      globalThis.fetch = originalFetch
    }
  }
}
