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

export function directusPhotoFields(prefix = 'photo'): string[] {
  return DIRECTUS_FILE_FIELDS.map(field => `${prefix}.${field}`)
}

export function buildDirectusAssetUrl(baseUrl: string, id: string): string {
  return `${normalizeDirectusUrl(baseUrl)}/assets/${encodeURIComponent(id)}`
}

export type RawDirectusAsset =
  | DirectusFileRecord
  | DirectusAsset
  | string
  | null
  | undefined

export function normalizeDirectusAsset(
  raw: RawDirectusAsset,
  baseUrl: string
): DirectusAsset | null {
  if (!raw) {
    return null
  }

  if (typeof raw === 'string') {
    return {
      id: raw,
      url: buildDirectusAssetUrl(baseUrl, raw),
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
    url: buildDirectusAssetUrl(baseUrl, raw.id),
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
