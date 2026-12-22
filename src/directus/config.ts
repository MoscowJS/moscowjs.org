export const HERO_ASSET_ID = '76bc020e-4b39-45d5-8eb6-b6f72066dff9'
export const LOGO_ASSET_ID = 'ba4413cc-8879-4786-b325-dc6ceca4ae41'

export const DEFAULT_BUILD_PAGE_LIMIT = 100
export const DEFAULT_PR_PAGE_LIMIT = 10

export type DirectusClientConfig = {
  url: string
  token: string
  isBuildMode: boolean
  fetch?: typeof fetch
}

export type DirectusEnv = Record<string, string | undefined>

export function assertServerRuntime(): void {
  if ('window' in globalThis) {
    throw new Error(
      'Directus REST client must only run server-side or at build time to keep DIRECTUS_TOKEN private'
    )
  }
}

export function resolveIsBuildMode(env: DirectusEnv = process.env): boolean {
  return env['GITHUB_ACTIONS_PR'] === '1' ? false : true
}

export function resolveDirectusPageLimit(isBuildMode: boolean): number {
  return isBuildMode ? DEFAULT_BUILD_PAGE_LIMIT : DEFAULT_PR_PAGE_LIMIT
}

export function normalizeDirectusUrl(url: string): string {
  return url.trim().replace(/\/+$/, '')
}

export function resolveDirectusConfig(
  env: DirectusEnv = process.env
): DirectusClientConfig {
  assertServerRuntime()

  const rawUrl = env['DIRECTUS_URL']
  if (typeof rawUrl !== 'string' || rawUrl.trim().length === 0) {
    throw new Error('ENV DIRECTUS_URL is required')
  }

  const token = env['DIRECTUS_TOKEN']
  if (typeof token !== 'string' || token.trim().length === 0) {
    throw new Error('ENV DIRECTUS_TOKEN is required')
  }

  return {
    url: normalizeDirectusUrl(rawUrl),
    token: token.trim(),
    isBuildMode: resolveIsBuildMode(env),
  }
}
