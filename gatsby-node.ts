import path from 'node:path'
import assert from 'node:assert/strict'
import type { CreatePagesArgs, GatsbyNode } from 'gatsby'

import { config } from './config'
import { talkPath } from './src/utils/paths'
import type { Paper, Talk } from './src/models'
import type { WrappedWithDirectus } from './src/gatsby/types'

const FETCH_GRAPHQL_QUERY_LIMIT = config.isBuildMode ? 100 : 10

export const onCreateWebpackConfig: GatsbyNode['onCreateWebpackConfig'] = ({
  actions,
  stage,
  plugins,
}) => {
  if (stage === 'build-javascript' || stage === 'develop') {
    actions.setWebpackConfig({
      plugins: [plugins.provide({ process: 'process/browser' })],
    })
  }
}

type GraphqlDirectusTalks = {
  talks: Array<Pick<Talk<never, never, Pick<Paper, 'title'>>, 'id' | 'paper'>>
}

type GraphqlDirectusData = {
  [key: string]: Array<unknown>
}

async function* fetchGraphqlQuery<TQueryResult extends GraphqlDirectusData>(
  graphql: CreatePagesArgs['graphql'],
  buildQueryFunction: Function,
  arrayField: keyof TQueryResult,
  buildMode = config.isBuildMode
): AsyncGenerator<TQueryResult[keyof TQueryResult]> {
  let hasNextPage = true
  let currentPage = 0

  while (hasNextPage) {
    const query = buildQueryFunction(FETCH_GRAPHQL_QUERY_LIMIT, currentPage)
    const result = await graphql<WrappedWithDirectus<TQueryResult>>(query)

    assert(result.data, 'GraphqlDataError')
    const arrayFieldData = result.data.directus[arrayField]
    assert(Array.isArray(arrayFieldData), 'GraphqlDataArrayFieldError')

    yield arrayFieldData

    console.log(`fetched ${arrayFieldData.length} ${String(arrayField)}`)

    if (!buildMode) {
      hasNextPage = false
      continue
    }

    if (arrayFieldData.length < FETCH_GRAPHQL_QUERY_LIMIT) {
      hasNextPage = false
      continue
    } else {
      currentPage += arrayFieldData.length
    }
  }
}

export const createPages: GatsbyNode['createPages'] = async ({
  graphql,
  actions,
}) => {
  const { createPage } = actions

  function talksQuery(limit: number, offset: number): string {
    const query = `
      query {
        directus {
          talks(limit: ${limit}, offset: ${offset}) {
            id
            paper {
			        title
		        }
          }
        }
      }
    `
    return query
  }

  for await (const talks of fetchGraphqlQuery<GraphqlDirectusTalks>(
    graphql,
    talksQuery,
    'talks'
  )) {
    talks.forEach(talk => {
      if (!talk.paper?.title) {
        console.error('Talk wrong format', talk.id)
        return
      }

      createPage({
        path: talkPath(talk.paper.title),
        component: path.resolve(config.gatsby.src, 'templates/talk/index.tsx'),
        context: { id: talk.id },
      })
    })
  }
}
