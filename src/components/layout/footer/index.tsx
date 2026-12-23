import React from 'react'
import { Twitter, Youtube } from 'react-feather'
import { graphql, Link, useStaticQuery } from 'gatsby'

import type {
  Navigation as NavigationType,
  WrappedWithDirectus,
} from '../../../models'
import { pagePath } from '../../../utils/paths'
import { rhythm } from '../../../utils/typography'
import { Telegram } from '../../icons/telegram'
import { Container } from '../container'
import * as styles from './styles.module.css'

export const Footer = () => {
  const {
    directus: { navigation },
  } = useStaticQuery<
    WrappedWithDirectus<{ navigation: Array<NavigationType> }>
  >(graphql`
    query {
      directus {
        navigation(
          filter: {
            status: { _eq: "published" }
            navigation: { _eq: "footer-left" }
          }
          sort: ["order"]
        ) {
          id
          customUrl
          slug
          title
        }
      }
    }
  `)

  const navigations = navigation.map(nav => ({
    external: !!nav.customUrl,
    url: nav.customUrl || pagePath(nav.slug[0]),
    title: nav.title,
  }))

  return (
    <Container as="footer" className={styles.footerContainer}>
      <div className={styles.column}>
        <div>© 2011 — {new Date().getFullYear()}, MoscowJS Team</div>
        <nav className={styles.navigation}>
          {navigations.map(({ external, url, title }) => {
            return (
              <div key={url}>
                {external ? (
                  <a href={url}>{title}</a>
                ) : (
                  <Link to={url}>{title}</Link>
                )}
              </div>
            )
          })}
        </nav>
      </div>

      <div className={styles.column}>
        <nav>
          <a
            className={styles.iconLink}
            href="https://t.me/moscowjs"
            title="Telegram MoscowJS"
          >
            <Telegram size={rhythm(1)} />
          </a>
          <a
            className={styles.iconLink}
            href="https://www.youtube.com/c/moscowjs"
            title="YouTube MoscowJS"
          >
            <Youtube size={rhythm(1)} />
          </a>
          <a
            className={styles.iconLink}
            href="https://twitter.com/moscowjs"
            title="Twitter MoscowJS"
          >
            <Twitter size={rhythm(1)} />
          </a>
        </nav>
        <p>
          <a href="mailto:team@moscowjs.org">team@moscowjs.org</a>
        </p>
      </div>
    </Container>
  )
}
