import React, { type FunctionComponent } from 'react'
import { graphql, Link, PageProps, useStaticQuery } from 'gatsby'
import { FixedObject } from 'gatsby-image'

import type { WrappedWithDirectus, Navigation } from '../../../models'
import { pagePath } from '../../../utils/paths'
import { Container } from '../container'
import { HeaderMenu } from './headerMenu'
import { HeaderMobileMenu } from './headerMobileMenu'
import * as styles from './styles.module.css'

const ThemeToggle = () => {
  return null
}

export const Header: FunctionComponent<{
  location: PageProps['location']
}> = ({ location }) => {
  const {
    directus: { navigation },
    directus_system: { files_by_id: logo },
  } = useStaticQuery<
    WrappedWithDirectus<
      { navigation: Array<Navigation> },
      {
        files_by_id: { imageFile: { childImageSharp: { fixed: FixedObject } } }
      }
    >
  >(graphql`
    query {
      directus {
        navigation(
          filter: {
            status: { _eq: "published" }
            navigation: { _eq: "header" }
          }
          sort: ["order"]
        ) {
          id
          customUrl
          slug
          title
          order
        }
      }
      directus_system {
        files_by_id(id: "ba4413cc-8879-4786-b325-dc6ceca4ae41") {
          id
          imageFile {
            childImageSharp {
              fixed(width: 120, quality: 100) {
                ...GatsbyImageSharpFixed
              }
            }
          }
        }
      }
    }
  `)

  const navigations = navigation.map(nav => ({
    external: !!nav.customUrl,
    url: nav.customUrl || pagePath(nav.slug[0]),
    title: nav.title,
    current: nav.customUrl
      ? false
      : pagePath(nav.slug[0]) === location.pathname,
  }))

  const TitleTag = location.pathname === '/' ? 'h1' : 'h2'

  return (
    <header className={styles.headerContainer}>
      <Container className={styles.grid}>
        <Link className={styles.headerLink} to="/">
          <TitleTag
            className={styles.headerTitle}
            style={{
              backgroundImage: `url(${logo.imageFile.childImageSharp.fixed.src})`,
            }}
          >
            MoscowJS
          </TitleTag>
        </Link>
        <nav className={styles.menuContainer} role="navigation">
          <ThemeToggle />
          <HeaderMenu navigation={navigations} />
          <HeaderMobileMenu navigation={navigations} />
        </nav>
      </Container>
    </header>
  )
}
