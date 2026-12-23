import React, { FunctionComponent } from 'react'
import { Link } from 'gatsby'

import type { Meetup, Paper, Speaker, Talk as TalkType } from '../../../models'
import { eventPath, talkPath } from '../../../utils/paths'
import { Item, Markdown } from '../../../components/layout'

import { SpeakerPhoto } from '../../speakers/speakerPhoto'
import { SpeakersGrid } from '../../speakers/speakersGrid'
import * as styles from './styles.module.css'

const TalkDescription: FunctionComponent<{
  event: Pick<Meetup, 'id' | 'title' | 'slug' | 'date_start'>
  talk: Pick<
    TalkType<
      Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
      Pick<Speaker, 'id' | 'name' | 'photo' | 'talks'>,
      Pick<Paper, 'id' | 'title' | 'theses'>
    >,
    'meetup_id' | 'speakers' | 'paper' | 'company' | 'slides_url' | 'record'
  >
  level: 1 | 2 | 3
}> = ({ event, talk, level }) => {
  const tag = (['h1', 'h2', 'h3'] as const)[level - 1]

  return (
    <>
      <Item.Meta>
        <Link to={eventPath(event.slug)}>{event.title}</Link>,{' '}
        <time dateTime={event.date_start}>
          {new Date(event.date_start).toLocaleDateString()}
        </time>
      </Item.Meta>
      <Item.Header as={tag}>
        <Link to={talkPath(talk.paper.title)}>{talk.paper.title}</Link>
      </Item.Header>
      <Markdown>{talk.paper.theses}</Markdown>
      <p>
        {talk.slides_url && (
          <a className={styles.meta} href={talk.slides_url}>
            Слайды
          </a>
        )}
        {talk.record && (
          <a className={styles.meta} href={talk.record}>
            Запись
          </a>
        )}
      </p>
    </>
  )
}

export const Talk: FunctionComponent<{
  event: Pick<Meetup, 'id' | 'title' | 'slug' | 'date_start'>
  talk: Pick<
    TalkType<
      Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
      Pick<Speaker, 'id' | 'name' | 'photo' | 'talks'>,
      Pick<Paper, 'id' | 'title' | 'theses'>
    >,
    'meetup_id' | 'speakers' | 'paper' | 'company' | 'slides_url' | 'record'
  >
  level: 1 | 2 | 3
}> & {
  Description: typeof TalkDescription
} = ({ event, talk, level }) => {
  const speakers = talk.speakers.map(speaker => speaker.persons_id)

  if (speakers.length === 0) {
    return null
  }

  return speakers.length > 1 ? (
    <>
      <TalkDescription event={event} talk={talk} level={level} />
      <SpeakersGrid speakers={speakers} />
    </>
  ) : (
    <Item key={talk.paper.title}>
      <Item.ImageContainer size="s">
        <SpeakerPhoto
          speaker={talk.speakers[0]?.persons_id}
          companies={talk.company}
        />
      </Item.ImageContainer>
      <Item.Content>
        <TalkDescription event={event} talk={talk} level={level} />
      </Item.Content>
    </Item>
  )
}

Talk.Description = TalkDescription
