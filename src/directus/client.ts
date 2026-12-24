import type { DirectusAsset, DirectusFileRecord } from '../models'
import {
  DIRECTUS_FILE_FIELDS,
  type DirectusAssetPreset,
  buildDirectusAssetUrl,
  normalizeDirectusAsset,
} from './assets'
import {
  type DirectusClientConfig,
  assertServerRuntime,
  normalizeDirectusUrl,
  resolveDirectusConfig,
  resolveDirectusPageLimit,
} from './config'

export type DirectusFilter = Record<string, unknown>
export type DirectusDeepQuery = Record<string, unknown>
export type DirectusAggregate = Record<string, string | readonly string[]>

export type DirectusQueryParams = {
  fields?: readonly string[]
  filter?: DirectusFilter
  deep?: DirectusDeepQuery
  sort?: readonly string[]
  limit?: number
  offset?: number
  aggregate?: DirectusAggregate
}

export type DirectusPaginationOptions = {
  buildMode?: boolean
  pageLimit?: number
}

export class DirectusError extends Error {
  readonly status: number
  readonly endpoint: string
  readonly details?: unknown

  constructor(
    message: string,
    status: number,
    endpoint: string,
    details?: unknown
  ) {
    super(message)
    this.name = 'DirectusError'
    this.status = status
    this.endpoint = endpoint
    this.details = details
  }
}

export function buildDirectusQueryParams(
  params?: DirectusQueryParams
): URLSearchParams {
  const searchParams = new URLSearchParams()
  if (!params) {
    return searchParams
  }

  if (params.fields && params.fields.length > 0) {
    searchParams.set('fields', params.fields.join(','))
  }

  if (params.filter && Object.keys(params.filter).length > 0) {
    searchParams.set('filter', JSON.stringify(params.filter))
  }

  if (params.deep && Object.keys(params.deep).length > 0) {
    searchParams.set('deep', JSON.stringify(params.deep))
  }

  if (params.sort && params.sort.length > 0) {
    searchParams.set('sort', params.sort.join(','))
  }

  if (typeof params.limit === 'number') {
    searchParams.set('limit', String(params.limit))
  }

  if (typeof params.offset === 'number') {
    searchParams.set('offset', String(params.offset))
  }

  if (params.aggregate) {
    for (const [fn, field] of Object.entries(params.aggregate)) {
      const value = typeof field === 'string' ? field : field.join(',')
      searchParams.set(`aggregate[${fn}]`, value)
    }
  }

  return searchParams
}

export type DirectusClient = {
  readonly url: string
  readonly isBuildMode: boolean
  readonly pageLimit: number
  getItems: <T>(
    collection: string,
    params?: DirectusQueryParams
  ) => Promise<T[]>
  getItemById: <T>(
    collection: string,
    id: string,
    params?: Omit<
      DirectusQueryParams,
      'limit' | 'offset' | 'sort' | 'aggregate'
    >
  ) => Promise<T>
  getAggregate: <T>(
    collection: string,
    params: DirectusQueryParams & { aggregate: DirectusAggregate }
  ) => Promise<T[]>
  getFileById: (id: string) => Promise<DirectusAsset>
  getAssetUrl: (id: string, preset?: DirectusAssetPreset) => string
  paginateItems: <T>(
    collection: string,
    params?: Omit<DirectusQueryParams, 'limit' | 'offset'>,
    options?: DirectusPaginationOptions
  ) => AsyncGenerator<T[]>
  fetchAllPaginated: <T>(
    collection: string,
    params?: Omit<DirectusQueryParams, 'limit' | 'offset'>,
    options?: DirectusPaginationOptions
  ) => Promise<T[]>
}

type DirectusResponseEnvelope<T> = {
  data: T
  errors?: Array<{ message: string; extensions?: Record<string, unknown> }>
}

export function createDirectusClient(
  configOverride?: Partial<DirectusClientConfig>
): DirectusClient {
  assertServerRuntime()

  const resolvedConfig: DirectusClientConfig =
    configOverride?.url && configOverride?.token
      ? {
          url: normalizeDirectusUrl(configOverride.url),
          token: configOverride.token.trim(),
          isBuildMode: configOverride.isBuildMode ?? true,
          fetch: configOverride.fetch,
        }
      : {
          ...resolveDirectusConfig(),
          ...configOverride,
          url: normalizeDirectusUrl(
            configOverride?.url ?? resolveDirectusConfig().url
          ),
        }

  const fetchImpl = resolvedConfig.fetch ?? globalThis.fetch
  if (typeof fetchImpl !== 'function') {
    throw new Error('Global fetch is unavailable; provide config.fetch')
  }

  const baseUrl = resolvedConfig.url
  const token = resolvedConfig.token
  const isBuildMode = resolvedConfig.isBuildMode
  const defaultPageLimit = resolveDirectusPageLimit(isBuildMode)

  async function request<T>(
    endpointPath: string,
    params?: DirectusQueryParams
  ): Promise<T> {
    const query = buildDirectusQueryParams(params)
    const queryString = query.toString()
    const fullUrl = `${baseUrl}${endpointPath}${
      queryString ? `?${queryString}` : ''
    }`

    const response = await fetchImpl(fullUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })

    let payload: DirectusResponseEnvelope<T> | undefined
    const rawText = await response.text()
    if (rawText.length > 0) {
      try {
        payload = JSON.parse(rawText) as DirectusResponseEnvelope<T>
      } catch {
        if (!response.ok) {
          throw new DirectusError(
            `Directus request failed with status ${response.status}`,
            response.status,
            endpointPath,
            rawText
          )
        }
        throw new DirectusError(
          `Directus returned invalid JSON for ${endpointPath}`,
          response.status,
          endpointPath,
          rawText
        )
      }
    }

    if (!response.ok) {
      const errorMessage =
        payload?.errors?.[0]?.message ??
        `Directus request failed with status ${response.status}`
      throw new DirectusError(
        errorMessage,
        response.status,
        endpointPath,
        payload?.errors ?? payload
      )
    }

    if (!payload || !('data' in payload)) {
      throw new DirectusError(
        `Directus response missing data envelope for ${endpointPath}`,
        response.status,
        endpointPath,
        payload
      )
    }

    return payload.data
  }

  async function getItems<T>(
    collection: string,
    params?: DirectusQueryParams
  ): Promise<T[]> {
    const data = await request<T[]>(
      `/items/${encodeURIComponent(collection)}`,
      params
    )
    if (!Array.isArray(data)) {
      throw new DirectusError(
        `Expected array response for collection "${collection}"`,
        500,
        `/items/${collection}`,
        data
      )
    }
    return data
  }

  async function getItemById<T>(
    collection: string,
    id: string,
    params?: Omit<
      DirectusQueryParams,
      'limit' | 'offset' | 'sort' | 'aggregate'
    >
  ): Promise<T> {
    return request<T>(
      `/items/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
      params
    )
  }

  async function getAggregate<T>(
    collection: string,
    params: DirectusQueryParams & { aggregate: DirectusAggregate }
  ): Promise<T[]> {
    const data = await request<T[]>(
      `/items/${encodeURIComponent(collection)}`,
      params
    )
    return Array.isArray(data) ? data : []
  }

  async function getFileById(id: string): Promise<DirectusAsset> {
    const record = await request<DirectusFileRecord>(
      `/files/${encodeURIComponent(id)}`,
      {
        fields: DIRECTUS_FILE_FIELDS,
      }
    )

    const asset = normalizeDirectusAsset(record, baseUrl)
    if (!asset) {
      throw new DirectusError(
        `Directus file "${id}" returned invalid asset metadata`,
        500,
        `/files/${id}`,
        record
      )
    }
    return asset
  }

  function getAssetUrl(id: string, preset?: DirectusAssetPreset): string {
    return buildDirectusAssetUrl(baseUrl, id, preset)
  }

  async function* paginateItems<T>(
    collection: string,
    params?: Omit<DirectusQueryParams, 'limit' | 'offset'>,
    options?: DirectusPaginationOptions
  ): AsyncGenerator<T[]> {
    const buildMode = options?.buildMode ?? isBuildMode
    const limit = options?.pageLimit ?? defaultPageLimit

    let hasNextPage = true
    let offset = 0

    while (hasNextPage) {
      const page = await getItems<T>(collection, {
        ...params,
        limit,
        offset,
      })

      if (page.length > 0 || offset === 0) {
        yield page
      }

      if (!buildMode) {
        hasNextPage = false
        continue
      }

      if (page.length < limit) {
        hasNextPage = false
        continue
      }

      offset += page.length
    }
  }

  async function fetchAllPaginated<T>(
    collection: string,
    params?: Omit<DirectusQueryParams, 'limit' | 'offset'>,
    options?: DirectusPaginationOptions
  ): Promise<T[]> {
    const allItems: T[] = []
    for await (const page of paginateItems<T>(collection, params, options)) {
      allItems.push(...page)
    }
    return allItems
  }

  return {
    url: baseUrl,
    isBuildMode,
    pageLimit: defaultPageLimit,
    getItems,
    getItemById,
    getAggregate,
    getFileById,
    getAssetUrl,
    paginateItems,
    fetchAllPaginated,
  }
}
