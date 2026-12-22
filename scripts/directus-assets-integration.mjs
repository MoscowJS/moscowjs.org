import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'

const DEFAULT_CACHE_DIR = path.resolve('.cache', 'directus-assets')

function normalizeDirectusUrl(url) {
  return url.trim().replace(/\/+$/, '')
}

/**
 * Parses DIRECTUS_URL into Astro `image.remotePatterns` entries so
 * `astro:assets` allows build-time optimization of Directus `/assets/*` URLs.
 */
export function resolveDirectusRemotePatterns(
  rawUrl = process.env.DIRECTUS_URL
) {
  if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
    return []
  }

  let parsed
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
  const pattern = {
    protocol,
    hostname: parsed.hostname,
    pathname: `${basePath}/assets/**`,
  }

  if (parsed.port) {
    pattern.port = parsed.port
  }

  return [pattern]
}

function extractRequestUrl(input) {
  try {
    if (typeof input === 'string') return new URL(input)
    if (input instanceof URL) return input
    if (typeof input === 'object' && input !== null && 'url' in input) {
      return new URL(input.url)
    }
    return null
  } catch {
    return null
  }
}

function isDirectusAssetUrl(candidateUrl, baseUrl) {
  if (candidateUrl.origin !== baseUrl.origin) {
    return false
  }
  const basePath = baseUrl.pathname.replace(/\/+$/, '')
  return candidateUrl.pathname.startsWith(`${basePath}/assets/`)
}

/**
 * Astro integration that intercepts build/dev server requests to
 * `${DIRECTUS_URL}/assets/*`, authenticates them with `DIRECTUS_TOKEN`, and
 * caches the downloaded bytes in `.cache/directus-assets/` so `astro:assets`
 * emits self-hosted WebP images without ever exposing `DIRECTUS_TOKEN`.
 */
export function directusAssetsIntegration(options = {}) {
  let restoreFetch = null

  return {
    name: 'directus-assets',
    hooks: {
      'astro:config:setup'() {
        const rawUrl = options.url ?? process.env.DIRECTUS_URL
        if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
          return
        }

        let baseUrl
        try {
          baseUrl = new URL(normalizeDirectusUrl(rawUrl))
        } catch {
          return
        }

        const rawToken = options.token ?? process.env.DIRECTUS_TOKEN
        const token =
          typeof rawToken === 'string' && rawToken.trim().length > 0
            ? rawToken.trim()
            : undefined
        const cacheDir = path.resolve(options.cacheDir ?? DEFAULT_CACHE_DIR)
        const originalFetch = globalThis.fetch
        const inflight = new Map()

        const loadAsset = async canonicalUrl => {
          const existing = inflight.get(canonicalUrl)
          if (existing) return existing

          const pending = (async () => {
            const key = createHash('sha256').update(canonicalUrl).digest('hex')
            const dataPath = path.join(cacheDir, `${key}.bin`)
            const metaPath = path.join(cacheDir, `${key}.json`)

            try {
              const [data, rawMeta] = await Promise.all([
                fs.readFile(dataPath),
                fs.readFile(metaPath, 'utf8'),
              ])
              const meta = JSON.parse(rawMeta)
              return {
                data,
                contentType: meta.contentType || 'application/octet-stream',
                etag: meta.etag,
                lastModified: meta.lastModified,
              }
            } catch {
              // Cache miss; fetch from Directus below
            }

            const headers = {}
            if (token) {
              headers.Authorization = `Bearer ${token}`
            }

            const response = await originalFetch(canonicalUrl, {
              method: 'GET',
              headers,
            })

            if (!response.ok) {
              const pathname = new URL(canonicalUrl).pathname
              throw new Error(
                `Directus asset download failed with status ${response.status} for ${pathname}`
              )
            }

            const data = Buffer.from(await response.arrayBuffer())
            const contentType =
              response.headers.get('content-type') || 'application/octet-stream'
            const etag = response.headers.get('etag') ?? undefined
            const lastModified =
              response.headers.get('last-modified') ?? undefined

            await fs.mkdir(cacheDir, { recursive: true })
            await Promise.all([
              fs.writeFile(dataPath, data),
              fs.writeFile(
                metaPath,
                JSON.stringify({
                  contentType,
                  ...(etag ? { etag } : {}),
                  ...(lastModified ? { lastModified } : {}),
                })
              ),
            ])

            return { data, contentType, etag, lastModified }
          })().finally(() => {
            inflight.delete(canonicalUrl)
          })

          inflight.set(canonicalUrl, pending)
          return pending
        }

        const wrappedFetch = async (input, init) => {
          const parsedUrl = extractRequestUrl(input)
          if (!parsedUrl || !isDirectusAssetUrl(parsedUrl, baseUrl)) {
            return originalFetch(input, init)
          }

          const entry = await loadAsset(parsedUrl.toString())
          const responseHeaders = new Headers({
            'Content-Type': entry.contentType,
            'Cache-Control': 'public, max-age=31536000, immutable',
          })
          if (entry.etag) responseHeaders.set('ETag', entry.etag)
          if (entry.lastModified) {
            responseHeaders.set('Last-Modified', entry.lastModified)
          }

          return new Response(new Uint8Array(entry.data), {
            status: 200,
            headers: responseHeaders,
          })
        }

        globalThis.fetch = wrappedFetch
        restoreFetch = () => {
          if (globalThis.fetch === wrappedFetch) {
            globalThis.fetch = originalFetch
          }
        }
      },
      'astro:build:done'() {
        restoreFetch?.()
        restoreFetch = null
      },
    },
  }
}
