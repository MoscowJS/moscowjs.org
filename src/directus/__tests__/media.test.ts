import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, it } from 'node:test'

import {
  DirectusError,
  HERO_ASSET_ID,
  LOGO_ASSET_ID,
  createDirectusAssetFetch,
  createDirectusMediaCache,
  isDirectusAssetUrl,
  resolveDirectusRemotePatterns,
  resolveLogoDimensions,
} from '../index'

const BASE_URL = 'https://cms.moscowjs.test'
const SECRET_TOKEN = 'super-secret-directus-token'

const tempDirs: string[] = []

async function createTempCacheDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'directus-media-test-'))
  tempDirs.push(dir)
  return dir
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    await fs.rm(dir, { recursive: true, force: true })
  }
})

describe('resolveDirectusRemotePatterns', () => {
  it('parses https DIRECTUS_URL into an Astro remotePattern for /assets/**', () => {
    assert.deepEqual(
      resolveDirectusRemotePatterns('https://cms.moscowjs.org/'),
      [
        {
          protocol: 'https',
          hostname: 'cms.moscowjs.org',
          pathname: '/assets/**',
        },
      ]
    )
  })

  it('preserves port and base path for local or proxied Directus instances', () => {
    assert.deepEqual(
      resolveDirectusRemotePatterns('http://127.0.0.1:8055/cms/'),
      [
        {
          protocol: 'http',
          hostname: '127.0.0.1',
          port: '8055',
          pathname: '/cms/assets/**',
        },
      ]
    )
  })

  it('returns empty array when DIRECTUS_URL is missing or invalid', () => {
    assert.deepEqual(resolveDirectusRemotePatterns(undefined), [])
    assert.deepEqual(resolveDirectusRemotePatterns(''), [])
    assert.deepEqual(resolveDirectusRemotePatterns('not-a-url'), [])
    assert.deepEqual(
      resolveDirectusRemotePatterns('ftp://cms.moscowjs.org'),
      []
    )
  })
})

describe('resolveLogoDimensions', () => {
  it('preserves aspect ratio from Directus file metadata at 120px width', () => {
    assert.deepEqual(resolveLogoDimensions({ width: 240, height: 120 }), {
      width: 120,
      height: 60,
    })
    assert.deepEqual(resolveLogoDimensions({ width: 512, height: 512 }), {
      width: 120,
      height: 120,
    })
  })

  it('omits height when metadata is absent so Astro can inferSize', () => {
    assert.deepEqual(resolveLogoDimensions(null), { width: 120 })
    assert.deepEqual(resolveLogoDimensions({ width: null, height: null }), {
      width: 120,
    })
  })
})

describe('DirectusMediaCache and createDirectusAssetFetch', () => {
  it('downloads assets with Authorization Bearer token, caches on disk, and deduplicates concurrent requests', async () => {
    const cacheDir = await createTempCacheDir()
    const payload = Buffer.from('fake-png-bytes-hero')
    let fetchCount = 0
    const receivedAuthHeaders: Array<string | null> = []

    const mockFetch = (async (
      _input: string | URL | Request,
      init?: RequestInit
    ) => {
      fetchCount++
      const headers = new Headers(init?.headers)
      receivedAuthHeaders.push(headers.get('Authorization'))
      await new Promise(resolve => setTimeout(resolve, 15))
      return new Response(new Uint8Array(payload), {
        status: 200,
        headers: {
          'Content-Type': 'image/png',
          ETag: '"hero-etag-1"',
        },
      })
    }) as typeof fetch

    const cache = createDirectusMediaCache({
      url: BASE_URL,
      token: SECRET_TOKEN,
      cacheDir,
      fetch: mockFetch,
    })

    // Concurrent calls should share one network request
    const [first, second] = await Promise.all([
      cache.getAssetById(HERO_ASSET_ID),
      cache.getAssetById(HERO_ASSET_ID),
    ])

    assert.equal(fetchCount, 1)
    assert.deepEqual(receivedAuthHeaders, [`Bearer ${SECRET_TOKEN}`])
    assert.deepEqual(first.data, payload)
    assert.equal(first.contentType, 'image/png')
    assert.equal(first.etag, '"hero-etag-1"')
    assert.deepEqual(second.data, payload)

    // New cache instance pointing at same disk cache should serve offline
    const offlineFetch = (async () => {
      throw new Error('Directus is offline')
    }) as unknown as typeof fetch

    const offlineCache = createDirectusMediaCache({
      url: BASE_URL,
      token: SECRET_TOKEN,
      cacheDir,
      fetch: offlineFetch,
    })

    const cachedEntry = await offlineCache.getAssetById(HERO_ASSET_ID)
    assert.deepEqual(cachedEntry.data, payload)
    assert.equal(cachedEntry.contentType, 'image/png')
    assert.equal(cachedEntry.etag, '"hero-etag-1"')
  })

  it('intercepts only Directus /assets/* URLs and never leaks DIRECTUS_TOKEN', async () => {
    const cacheDir = await createTempCacheDir()
    const logoBytes = Buffer.from('fake-logo-bytes')
    const seenUrls: Array<{ url: string; auth: string | null }> = []

    const mockFetch = (async (
      input: string | URL | Request,
      init?: RequestInit
    ) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
          ? input.toString()
          : input.url
      const headers = new Headers(init?.headers)
      seenUrls.push({ url, auth: headers.get('Authorization') })

      if (url.startsWith(`${BASE_URL}/assets/`)) {
        return new Response(new Uint8Array(logoBytes), {
          status: 200,
          headers: { 'Content-Type': 'image/png' },
        })
      }

      return new Response('passthrough-ok', {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
      })
    }) as typeof fetch

    const wrappedFetch = createDirectusAssetFetch({
      url: BASE_URL,
      token: SECRET_TOKEN,
      cacheDir,
      fetch: mockFetch,
    })

    // 1. Directus asset via Request object (matches Astro loadRemoteImage)
    const assetResponse = await wrappedFetch(
      new Request(`${BASE_URL}/assets/${LOGO_ASSET_ID}`)
    )
    assert.equal(assetResponse.status, 200)
    assert.equal(assetResponse.headers.get('Content-Type'), 'image/png')
    assert.equal(assetResponse.headers.get('Authorization'), null)
    assert.deepEqual(Buffer.from(await assetResponse.arrayBuffer()), logoBytes)

    // 2. Non-asset Directus endpoint passes through untouched
    const apiResponse = await wrappedFetch(`${BASE_URL}/items/meetups`)
    assert.equal(await apiResponse.text(), 'passthrough-ok')

    // 3. External URL passes through untouched
    const extResponse = await wrappedFetch('https://example.com/assets/foo.png')
    assert.equal(await extResponse.text(), 'passthrough-ok')

    assert.equal(seenUrls.length, 3)
    assert.equal(seenUrls[0].auth, `Bearer ${SECRET_TOKEN}`)
    assert.equal(seenUrls[1].auth, null)
    assert.equal(seenUrls[2].auth, null)
  })

  it('sanitizes errors and does not expose DIRECTUS_TOKEN on download failure', async () => {
    const cacheDir = await createTempCacheDir()
    const mockFetch = (async () => {
      return new Response('Forbidden', { status: 403 })
    }) as unknown as typeof fetch

    const cache = createDirectusMediaCache({
      url: BASE_URL,
      token: SECRET_TOKEN,
      cacheDir,
      fetch: mockFetch,
    })

    await assert.rejects(
      () => cache.getAssetById(HERO_ASSET_ID),
      (err: unknown) => {
        assert(err instanceof DirectusError)
        assert.equal(err.status, 403)
        assert.equal(err.message.includes(SECRET_TOKEN), false)
        return true
      }
    )
  })

  it('matches Directus asset URLs accurately', () => {
    assert.equal(
      isDirectusAssetUrl(
        new URL(`${BASE_URL}/assets/${HERO_ASSET_ID}`),
        BASE_URL
      ),
      true
    )
    assert.equal(
      isDirectusAssetUrl(new URL(`${BASE_URL}/items/persons`), BASE_URL),
      false
    )
    assert.equal(
      isDirectusAssetUrl(
        new URL(`https://other.host/assets/${HERO_ASSET_ID}`),
        BASE_URL
      ),
      false
    )
  })
})
