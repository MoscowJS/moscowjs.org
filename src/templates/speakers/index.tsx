import React, { FunctionComponent } from 'react'

import type { Navigation, Page } from '../../models'
import type { SpeakerListItem } from '../../utils/directus'
import { Container, Footer, Header, Markdown } from '../../components/layout'
import { SpeakersGrid } from '../../features/speakers/speakersGrid'

export type SpeakersPageProps = {
  page: Pick<Page, 'title' | 'content'>
  speakers: Array<SpeakerListItem>
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const SpeakersPage: FunctionComponent<SpeakersPageProps> = ({
  page,
  speakers,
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
        <SpeakersGrid speakers={speakers} />
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default SpeakersPage
