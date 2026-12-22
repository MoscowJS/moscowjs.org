import React, { FunctionComponent } from 'react'

import type { Navigation } from '../../models'
import type { DetailedMeetup } from '../../utils/directus'
import { Container, Footer, Header } from '../../components/layout'
import { Event } from '../../features/events/event'

export type MeetupPageProps = {
  meetup: DetailedMeetup
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const MeetupPage: FunctionComponent<MeetupPageProps> = ({
  meetup,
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
        <Event event={meetup as any} />
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default MeetupPage
