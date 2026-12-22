import React, { FunctionComponent } from 'react'

import type { Navigation, Page } from '../../models'
import type { IndexMeetup } from '../../utils/directus'
import { Container, Footer, Header, Markdown } from '../../components/layout'
import { EventsFeed } from '../../features/events/eventsFeed'

export type EventsPageProps = {
  page: Pick<Page, 'title' | 'content'>
  meetups: Array<IndexMeetup>
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const EventsPage: FunctionComponent<EventsPageProps> = ({
  page,
  meetups,
  pathname,
  headerNavigation,
  footerNavigation,
  logoSrc,
}) => {
  return (
    <>
      <Header
        pathname={pathname}
        navigation={headerNavigation}
        logoSrc={logoSrc}
      />
      <Container as="main">
        <Markdown>{page.content}</Markdown>
        <EventsFeed events={meetups as any} />
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default EventsPage
