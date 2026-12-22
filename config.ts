const siteUrl = process.env['SITE_URL']
const directusUrl = process.env['DIRECTUS_URL']
const directusToken = process.env['DIRECTUS_TOKEN']
const bffApiUrl =
  process.env['BFF_API_URL'] ?? process.env['GATSBY_BFF_API_URL']

if (typeof siteUrl !== 'string') {
  throw new Error('ENV SITE_URL is required')
}
if (typeof directusUrl !== 'string') {
  throw new Error('ENV DIRECTUS_URL is required')
}
if (typeof directusToken !== 'string') {
  throw new Error('ENV DIRECTUS_TOKEN is required')
}
if (typeof bffApiUrl !== 'string') {
  throw new Error('ENV BFF_API_URL or GATSBY_BFF_API_URL is required')
}

export const config = {
  isBuildMode: process.env['GITHUB_ACTIONS_PR'] === '1' ? false : true,
  siteUrl,
  bffApiUrl,
  directus: {
    url: directusUrl,
    token: directusToken,
  },
}

export function getGatsbyConfig() {
  const src = process.env['GATSBY_SRC_ROOT']
  if (typeof src !== 'string') {
    throw new Error('ENV GATSBY_SRC_ROOT is required')
  }

  return {
    ...config,
    gatsby: {
      src,
      siteUrl: config.siteUrl,
    },
  }
}

function obfuscateString(key?: string, count = 6): string | undefined {
  const obfuscateRegexp = new RegExp(`.{${count}}$`)
  return key?.replace(obfuscateRegexp, '*'.repeat(count))
}

if (
  typeof process.env['GATSBY_PRINT_CONFIG'] === 'string' &&
  process.env['GATSBY_PRINT_CONFIG'] === 'true'
) {
  const obfuscatedConfig = {
    ...config,
    directus: {
      url: obfuscateString(config.directus.url, 8),
      token: obfuscateString(config.directus.token, 10),
    },
    ...(typeof process.env['GATSBY_SRC_ROOT'] === 'string'
      ? {
          gatsby: {
            src: process.env['GATSBY_SRC_ROOT'],
            siteUrl: config.siteUrl,
          },
        }
      : {}),
  }
  console.log('config: ', JSON.stringify(obfuscatedConfig, null, 2))
}
