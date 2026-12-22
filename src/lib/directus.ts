import type { Config, Page } from '../models'
import { transformConfig } from '../utils/transformConfig'

export type CfpFormType = 'directus' | 'airtable' | 'typeform'

type QnaConfigResult = {
  config: Array<Pick<Config, 'name' | 'value'>>
}

type PageByTemplateResult = {
  pages: Array<Pick<Page, 'title' | 'content'>>
}

const getDirectusEnv = () => {
  const url = import.meta.env.DIRECTUS_URL || process.env.DIRECTUS_URL
  const token = import.meta.env.DIRECTUS_TOKEN || process.env.DIRECTUS_TOKEN
  return { url, token }
}

async function queryDirectus<T>(query: string): Promise<T | null> {
  const { url, token } = getDirectusEnv()

  if (!url || !token) {
    return null
  }

  try {
    const endpoint = `${url.replace(/\/$/, '')}/graphql`
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query }),
    })

    if (!response.ok) {
      console.warn(
        `[directus] GraphQL request failed (${response.status}), using fallback config`
      )
      return null
    }

    const json = (await response.json()) as { data?: T; errors?: unknown[] }
    if (json.errors?.length) {
      console.warn('[directus] GraphQL errors:', json.errors)
      return null
    }

    return json.data ?? null
  } catch (error) {
    console.warn('[directus] GraphQL request error, using fallback:', error)
    return null
  }
}

export async function getQnaConfig(): Promise<{
  sessionId?: string
  cfpFormType: CfpFormType
}> {
  const envFormType = import.meta.env.CFP_FORM_TYPE || process.env.CFP_FORM_TYPE
  const envSessionId =
    import.meta.env.QNA_SESSION_ID || process.env.QNA_SESSION_ID

  const data = await queryDirectus<QnaConfigResult>(`
    query {
      config(filter: { type: { _eq: "qna" } }) {
        name
        value
      }
    }
  `)

  const transformed = transformConfig(data?.config ?? [])
  const rawFormType = envFormType || transformed?.cfpform?.value || 'directus'
  const cfpFormType: CfpFormType =
    rawFormType === 'airtable' || rawFormType === 'typeform'
      ? rawFormType
      : 'directus'

  const sessionId = envSessionId ?? transformed?.session?.value

  return { sessionId, cfpFormType }
}

export async function getPageByTemplate(
  template: 'cfp' | 'qna',
  fallbackTitle: string
): Promise<{ title: string; content: string }> {
  const data = await queryDirectus<PageByTemplateResult>(`
    query {
      pages(
        filter: {
          _and: [
            { template: { _eq: "${template}" } }
            { status: { _eq: "published" } }
          ]
        }
        limit: 1
      ) {
        title
        content
      }
    }
  `)

  const page = data?.pages?.[0]
  return {
    title: page?.title || fallbackTitle,
    content: page?.content || '',
  }
}
