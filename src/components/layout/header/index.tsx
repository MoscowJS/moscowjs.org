import React, { type FunctionComponent } from 'react'
import styled from 'styled-components'

import type { Navigation } from '../../../models'
import { pagePath } from '../../../utils/paths'
import { rhythm } from '../../../utils/typography'
import logoFallback from '../../../static/logo.png'
import { Container } from '../container'
import { HeaderMenu } from './headerMenu'
import { HeaderMobileMenu } from './headerMobileMenu'

const resolveAssetSrc = (asset: string | { src: string }): string =>
  typeof asset === 'string' ? asset : asset.src

const HeaderContainer = styled.header`
  border-bottom: 5px solid var(--color-primary);
  margin-bottom: ${rhythm(1)};
`

const Grid = styled(Container)`
  display: grid;
  grid-template-columns: auto max-content;
  grid-template-rows: auto;
  gap: 1rem;
  grid-template-areas: 'logo navigation';
  position: relative;

  margin-bottom: 0;
`

const HeaderLink = styled.a`
  color: var(--color-text);
  text-decoration: none;
  grid-area: logo;
`

const HeaderTitle = styled.div<{
  logo: string
}>`
  line-height: ${rhythm(2)};
  padding-left: ${rhythm(2.5)};
  background-image: url(${({ logo }) => logo});
  background-size: contain;
  background-position: 0 50%;
  background-repeat: no-repeat;
  margin: 0;
  font-size: ${rhythm(1)};
`

const MenuContainer = styled.nav<{
  $open: boolean
}>`
  grid-area: navigation;
`

const ThemeToggle = () => {
  return null
}

export const Header: FunctionComponent<{
  location?: { pathname: string }
  pathname?: string
  navigation?: Array<Navigation>
  logoSrc?: string
}> = ({ location, pathname, navigation = [], logoSrc }) => {
  const currentPathname = pathname ?? location?.pathname ?? '/'
  const resolvedLogo = logoSrc || resolveAssetSrc(logoFallback)

  const navigations = navigation.map(nav => ({
    external: !!nav.customUrl,
    url: nav.customUrl || pagePath(nav.slug[0]),
    title: nav.title,
    current: nav.customUrl ? false : pagePath(nav.slug[0]) === currentPathname,
  }))

  return (
    <HeaderContainer>
      <Grid>
        <HeaderLink href="/">
          <HeaderTitle
            as={currentPathname === '/' ? 'h1' : 'h2'}
            logo={resolvedLogo}
          >
            MoscowJS
          </HeaderTitle>
        </HeaderLink>
        <MenuContainer role="navigation" $open={false}>
          <ThemeToggle />
          <HeaderMenu navigation={navigations} />
          <HeaderMobileMenu navigation={navigations} />
        </MenuContainer>
      </Grid>
    </HeaderContainer>
  )
}
