import type { Speaker } from '../models'

/**
 * Legacy Gatsby GraphQL response wrapper for @directus/gatsby-source-directus.
 * Kept isolated under src/gatsby/ so shared domain models remain framework-neutral
 * during incremental migration to Astro.
 */
export type WrappedWithDirectus<TDirectusType, TDirectusSystemType = never> = {
  directus: TDirectusType
  directus_system: TDirectusSystemType
}

/**
 * Legacy Gatsby Sharp fluid photo shape used by unmigrated Gatsby components.
 */
export type GatsbySharpPhoto = {
  id: string
  imageFile: {
    childImageSharp: {
      fluid: {
        base64: string
        aspectRatio: number
        src: string
        srcSet: string
        sizes: string
      }
    }
  }
}

export type GatsbySpeaker<TTalk = never> = Speaker<
  TTalk,
  GatsbySharpPhoto | null
>
