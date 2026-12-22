import { getImage } from 'astro:assets'

import type { DirectusAsset } from '../../src/models'
import {
  HERO_ASSET_ID,
  HERO_IMAGE_OPTIONS,
  HEADER_LOGO_OPTIONS,
  LOGO_ASSET_ID,
  PORTRAIT_IMAGE_OPTIONS,
  buildDirectusAssetUrl,
  resolveLogoDimensions,
} from '../../src/directus'

export type DirectusAssetRef =
  | DirectusAsset
  | {
      id: string
      url?: string
      width?: number | null
      height?: number | null
    }
  | string

/**
 * Resolves a Directus asset reference (`DirectusAsset`, `{ id }`, or asset ID
 * string) into a token-free `${DIRECTUS_URL}/assets/:id` URL for `astro:assets`.
 */
export function resolveDirectusAssetUrl(
  asset: DirectusAssetRef,
  directusUrl: string | undefined = process.env.DIRECTUS_URL
): string {
  if (typeof asset === 'object' && asset !== null && asset.url) {
    return asset.url
  }

  const id = typeof asset === 'string' ? asset : asset.id
  if (typeof directusUrl !== 'string' || directusUrl.trim().length === 0) {
    throw new Error(
      'ENV DIRECTUS_URL is required to resolve Directus asset URLs'
    )
  }

  return buildDirectusAssetUrl(directusUrl, id)
}

export async function getHeroImage(
  asset: DirectusAssetRef = HERO_ASSET_ID,
  directusUrl?: string
) {
  const src = resolveDirectusAssetUrl(asset, directusUrl)
  return getImage({
    src,
    width: HERO_IMAGE_OPTIONS.width,
    height: HERO_IMAGE_OPTIONS.height,
    fit: HERO_IMAGE_OPTIONS.fit,
    position: HERO_IMAGE_OPTIONS.position,
    format: HERO_IMAGE_OPTIONS.format,
  })
}

export async function getHeaderLogoImage(
  asset: DirectusAssetRef = LOGO_ASSET_ID,
  directusUrl?: string
) {
  const src = resolveDirectusAssetUrl(asset, directusUrl)
  const metadata = typeof asset === 'object' ? asset : null
  const dimensions = resolveLogoDimensions(metadata, HEADER_LOGO_OPTIONS.width)

  if (dimensions.height) {
    return getImage({
      src,
      width: dimensions.width,
      height: dimensions.height,
      quality: HEADER_LOGO_OPTIONS.quality,
      format: HEADER_LOGO_OPTIONS.format,
    })
  }

  return getImage({
    src,
    width: dimensions.width,
    inferSize: true,
    quality: HEADER_LOGO_OPTIONS.quality,
    format: HEADER_LOGO_OPTIONS.format,
  })
}

export async function getPortraitImage(
  photo: DirectusAssetRef,
  directusUrl?: string
) {
  const src = resolveDirectusAssetUrl(photo, directusUrl)
  return getImage({
    src,
    width: PORTRAIT_IMAGE_OPTIONS.width,
    height: PORTRAIT_IMAGE_OPTIONS.height,
    fit: PORTRAIT_IMAGE_OPTIONS.fit,
    position: PORTRAIT_IMAGE_OPTIONS.position,
    format: PORTRAIT_IMAGE_OPTIONS.format,
    quality: PORTRAIT_IMAGE_OPTIONS.quality,
  })
}
