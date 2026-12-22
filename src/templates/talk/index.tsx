import React, { FunctionComponent } from 'react'

import type { Meetup, Navigation } from '../../models'
import type { DetailedTalk } from '../../utils/directus'
import { Container, Header, Footer } from '../../components/layout'
import { Talk } from '../../features/talks/talk'

export type TalkPageProps = {
  talk: DetailedTalk
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const TalkPage: FunctionComponent<TalkPageProps> = ({
  talk,
  pathname,
  headerNavigation,
  footerNavigation,
  logoSrc,
}) => {
  const meetup = talk.meetup_id!

  const event: Pick<Meetup, 'id' | 'title' | 'slug' | 'date_start'> = {
    id: meetup.id,
    slug: meetup.slug,
    title: meetup.title,
    date_start: meetup.date_start,
  }

  return (
    <>
      <Header
        pathname={pathname}
        navigation={headerNavigation}
        logoSrc={logoSrc}
      />
      <Container as="main">
        <Talk event={event} talk={talk} level={1} />
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default TalkPage
