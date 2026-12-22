import React, { FunctionComponent } from 'react'

import type { Navigation, Page as PageType } from '../../models'
import { Container, Footer, Header, Markdown } from '../../components/layout'

export type StaticPageProps = {
  page: Pick<PageType, 'title' | 'slug' | 'content'>
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const Page: FunctionComponent<StaticPageProps> = ({
  page,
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
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default Page
