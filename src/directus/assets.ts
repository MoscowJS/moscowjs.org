import type { DirectusAsset, DirectusFileRecord } from '../models'
import { normalizeDirectusUrl } from './config'

export const DIRECTUS_FILE_FIELDS = [
  'id',
  'filename_download',
  'title',
  'type',
  'width',
  'height',
  'description',
  'filesize',
] as const

export const DIRECTUS_ASSET_PRESETS = {
  portrait: 'portrait',
  preview: 'preview',
} as const

export type DirectusAssetPreset =
  | (typeof DIRECTUS_ASSET_PRESETS)[keyof typeof DIRECTUS_ASSET_PRESETS]
  | (string & {})

export function directusPhotoFields(prefix = 'photo'): string[] {
  return DIRECTUS_FILE_FIELDS.map(field => `${prefix}.${field}`)
}

export function buildDirectusAssetUrl(
  baseUrl: string,
  id: string,
  preset?: DirectusAssetPreset
): string {
  const assetUrl = `${normalizeDirectusUrl(baseUrl)}/assets/${encodeURIComponent(id)}`
  const normalizedPreset = preset?.trim()
  if (!normalizedPreset) {
    return assetUrl
  }
  return `${assetUrl}?key=${encodeURIComponent(normalizedPreset)}`
}

export function withDirectusAssetPreset(
  assetUrl: string,
  preset?: DirectusAssetPreset
): string {
  const normalizedPreset = preset?.trim()
  if (!normalizedPreset) {
    return assetUrl
  }

  try {
    const parsed = new URL(assetUrl)
    if (!/\/assets\/[^/]+$/.test(parsed.pathname)) {
      return assetUrl
    }
    parsed.searchParams.set('key', normalizedPreset)
    return parsed.toString()
  } catch {
    return assetUrl
  }
}

export type DirectusAssetPresetCache = Map<string, Promise<boolean | null>>

export type ResolveDirectusAssetPresetOptions = {
  fetch?: typeof fetch
  cache?: DirectusAssetPresetCache
}

const presetAvailabilityCache: DirectusAssetPresetCache = new Map()

export function clearDirectusAssetPresetCache(): void {
  presetAvailabilityCache.clear()
}

async function probeDirectusAssetPreset(
  presetUrl: string,
  fetchImpl: typeof fetch
): Promise<boolean | null> {
  try {
    let response = await fetchImpl(presetUrl, { method: 'HEAD' })
    if (response.status === 405) {
      response = await fetchImpl(presetUrl, { method: 'GET' })
      void response.body?.cancel?.()
    }
    if (response.ok) {
      return true
    }
    if (response.status === 400 || response.status === 403) {
      return false
    }
    return null
  } catch {
    return null
  }
}

export async function resolveDirectusAssetPresetUrl(
  assetUrl: string,
  preset?: DirectusAssetPreset,
  options?: ResolveDirectusAssetPresetOptions
): Promise<string> {
  const presetUrl = withDirectusAssetPreset(assetUrl, preset)
  if (presetUrl === assetUrl) {
    return assetUrl
  }

  const normalizedPreset = preset?.trim()
  if (!normalizedPreset) {
    return assetUrl
  }

  const fetchImpl = options?.fetch ?? globalThis.fetch
  if (typeof fetchImpl !== 'function') {
    return presetUrl
  }

  const cache = options?.cache ?? presetAvailabilityCache
  const cacheKey = `${new URL(presetUrl).origin}::${normalizedPreset}`

  let pending = cache.get(cacheKey)
  if (!pending) {
    pending = probeDirectusAssetPreset(presetUrl, fetchImpl)
    cache.set(cacheKey, pending)
  }

  const supported = await pending
  if (supported === null && cache.get(cacheKey) === pending) {
    cache.delete(cacheKey)
  }

  return supported ? presetUrl : assetUrl
}

export type RawDirectusAsset =
  DirectusFileRecord | DirectusAsset | string | null | undefined

export function normalizeDirectusAsset(
  raw: RawDirectusAsset,
  baseUrl: string,
  preset?: DirectusAssetPreset
): DirectusAsset | null {
  if (!raw) {
    return null
  }

  if (typeof raw === 'string') {
    return {
      id: raw,
      url: buildDirectusAssetUrl(baseUrl, raw, preset),
    }
  }

  if (typeof raw.id !== 'string' || raw.id.length === 0) {
    return null
  }

  const parsedFilesize =
    raw.filesize !== null && raw.filesize !== undefined
      ? Number(raw.filesize)
      : null

  return {
    id: raw.id,
    url: buildDirectusAssetUrl(baseUrl, raw.id, preset),
    filename_download: raw.filename_download ?? null,
    title: raw.title ?? null,
    type: raw.type ?? null,
    width: raw.width ?? null,
    height: raw.height ?? null,
    description: raw.description ?? null,
    filesize:
      parsedFilesize !== null && Number.isFinite(parsedFilesize)
        ? parsedFilesize
        : null,
  }
}
