import React, { FunctionComponent } from 'react'
import { Calendar, MapPin, PenTool, Video } from 'react-feather'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

import type {
  Company,
  Meetup,
  Paper,
  Partner,
  Speaker,
  Talk as TalkType,
} from '../../../models'
import { Markdown, Meta } from '../../../components/layout'
import { PartnerLink } from '../../partners'
import { Talk } from '../../talks'
import { EventTimeTable } from '../eventTimeTable'
import { EventLink } from '../eventLink'
import * as styles from './styles.module.css'

type EventProps = {
  event: Pick<
    Meetup<
      Pick<
        TalkType<
          Pick<Meetup, 'id' | 'slug' | 'title' | 'date_start'>,
          Pick<Speaker, 'id' | 'name' | 'photo' | 'talks'>,
          Pick<Paper, 'id' | 'title' | 'theses'>
        >,
        | 'id'
        | 'paper'
        | 'company'
        | 'scene'
        | 'start_time'
        | 'speakers'
        | 'meetup_id'
        | 'slides_url'
        | 'record'
      >,
      never,
      Pick<Company, 'id' | 'name'>,
      Pick<Partner, 'id' | 'name' | 'link' | 'description'>
    >,
    | 'id'
    | 'type'
    | 'slug'
    | 'title'
    | 'title_formatted'
    | 'talks'
    | 'status'
    | 'address'
    | 'partners'
    | 'date_start'
    | 'date_end'
    | 'companies'
    | 'timetable'
    | 'stream_link'
    | 'video_link'
    | 'registration_link'
    | 'announcement_short'
    | 'announcement_long'
  >
  short?: boolean
  isIndexPage?: boolean
}

const MetaDate = ({ event }: EventProps) => {
  const date = new Date(event.date_start)
  const formattedDate = format(date, 'd MMMM y, HH:mm', {
    locale: ru,
  })

  return (
    <Meta Icon={Calendar} title="Когда">
      <p>
        <time dateTime={formattedDate}>{formattedDate}</time>
      </p>
    </Meta>
  )
}

const MetaAddress = ({ event }: EventProps) => {
  if (!event.address) {
    return null
  }

  return (
    <Meta Icon={MapPin} title="Где">
      <p>
        {event.address}
        {event.companies && (
          <>
            <br />
            <em>
              {event.companies
                .map(({ companies_id: company }) => company.name)
                .join(', ')}
            </em>
          </>
        )}
      </p>
    </Meta>
  )
}

const MetaVideo = ({ event }: EventProps) => {
  const videoLink = event.stream_link || event.video_link
  const videoTitle = event.status === 'завершен' ? 'Запись' : 'Трансляция'

  return (
    <Meta Icon={Video} title={videoTitle}>
      <p>
        {videoLink ? (
          <a href={videoLink}>{videoLink!.replace('https://', '')}</a>
        ) : (
          'Скоро будет'
        )}
      </p>
    </Meta>
  )
}

const MetaRegistration = ({ event }: EventProps) => {
  if (event.status === 'завершен') {
    return null
  }

  if (event.type === 'online') {
    return null
  }

  if (!event.registration_link) {
    return (
      <Meta Icon={PenTool} title="Регистрация">
        <p>Скоро будет</p>
      </Meta>
    )
  }

  return (
    <Meta Icon={PenTool} title="Регистрация">
      <p>
        <Markdown>{event.registration_link}</Markdown>
      </p>
    </Meta>
  )
}

const TalksList = ({ event }: EventProps) => {
  if (event.talks) {
    return (
      <>
        <h3>
          {event.status === 'завершен'
            ? 'О чём говорили'
            : 'О чём будем говорить'}
        </h3>
        {event.talks
          .sort((a, b) => {
            const aStartTime = a.start_time
            const bStartTime = b.start_time
            if (!(aStartTime && bStartTime)) {
              return 0
            }
            return aStartTime > bStartTime ? 1 : -1
          })
          .map(talk => {
            return (
              <Talk
                event={event}
                talk={talk}
                level={2}
                key={talk.paper.title}
              />
            )
          })}
      </>
    )
  }

  return null
}

export const Event: FunctionComponent<EventProps> = ({
  event,
  short,
  isIndexPage,
}) => {
  const TitleTag = isIndexPage ? 'h2' : 'h1'

  return (
    <article>
      <TitleTag className={styles.eventTitle}>
        <EventLink event={event} />
      </TitleTag>

      <section className={styles.section}>
        <Markdown>{event.announcement_short}</Markdown>
      </section>

      <section className={styles.section}>
        <MetaDate event={event} />
        <MetaAddress event={event} />
        <MetaVideo event={event} />
        <MetaRegistration event={event} />
      </section>

      {!short && (
        <>
          {event.announcement_long && (
            <section className={styles.section}>
              <Markdown>{event.announcement_long}</Markdown>
            </section>
          )}
          {event.timetable && (
            <section className={styles.section}>
              <EventTimeTable event={event} />
            </section>
          )}
          {event.talks && (
            <section className={styles.section}>
              <TalksList event={event} />
            </section>
          )}
        </>
      )}

      {!short && event.partners && event.partners.length !== 0 && (
        <section className={styles.section}>
          <h3>Партнеры мероприятия</h3>
          {event.partners.map(({ partners_id: partner }) => (
            <PartnerLink partner={partner} />
          ))}
        </section>
      )}
    </article>
  )
}
