import React, { FunctionComponent } from 'react'

import type { Meetup } from '../../../models'
import { eventPath } from '../../../utils/paths'
import { Markdown } from '../../../components/layout'

export const EventLink: FunctionComponent<{
  event: Pick<Meetup, 'id' | 'slug' | 'title' | 'title_formatted'>
}> = ({ event }) => {
  const path = eventPath(event.slug)

  return event.title_formatted ? (
    <a key="title" href={path}>
      <Markdown>{event.title_formatted}</Markdown>
    </a>
  ) : (
    <a href={path}>{event.title}</a>
  )
}
