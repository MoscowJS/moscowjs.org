import React, { FunctionComponent } from 'react'

import type { Navigation } from '../../models'
import type { IndexMeetup } from '../../utils/directus'
import { Event } from '../../features/events/event'
import { EventsFeed } from '../../features/events/eventsFeed'
import { Container, Hero, Panel, Header, Footer } from '../../components/layout'

export type HomePageProps = {
  meetups: Array<IndexMeetup>
  totalCount: number
  heroImageSrc: string
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const HomePage: FunctionComponent<HomePageProps> = ({
  meetups,
  totalCount,
  heroImageSrc,
  pathname,
  headerNavigation,
  footerNavigation,
  logoSrc,
}) => {
  const [latestEvent, ...otherEvents] = meetups

  return (
    <>
      <Hero image={heroImageSrc} height="800px">
        <Header
          pathname={pathname}
          navigation={headerNavigation}
          logoSrc={logoSrc}
        />
        {latestEvent && (
          <Hero.Container verticalAlign="center">
            <Event event={latestEvent as any} isIndexPage={true} short={true} />
          </Hero.Container>
        )}
      </Hero>

      <Container as="main">
        <Panel>
          <h3>Для докладчиков</h3>
          <p>
            Мы всегда рады новым докладам. Чтобы стать докладчиком на нашем
            митапе, нужно заполнить специальную форму. Подать заявку и
            ознакомиться с информацией для спикеров можно{' '}
            <a href="/cfp/">тут</a>.
          </p>
        </Panel>

        <h3>Предыдущие мероприятия</h3>

        <EventsFeed events={otherEvents as any} />

        <p>
          <a href="/events/">Все мероприятия ({totalCount})</a>
        </p>
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default HomePage
