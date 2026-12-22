import React, { FunctionComponent } from 'react'
import { Menu as MenuIcon } from 'react-feather'
import styled from 'styled-components'

import { rhythm } from '../../../utils/typography'
import { NavigationItem } from './index.h'

const HMMBurger = styled.button`
  cursor: pointer;
  display: inline-block;
  padding: 0 ${rhythm(0.5)};
  line-height: ${rhythm(2)};
  border: 0;
  color: inherit;
  background: none;

  &[aria-expanded='true'] {
    background: var(--color-primary);
    color: var(--color-text-black);
  }

  svg {
    vertical-align: middle;
  }

  &:focus {
    box-shadow: var(--color-outline);
  }

  @media screen and (min-width: 45rem) {
    display: none;
  }
`

const HMMTOuterContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  transform: translate3d(0px, 66px, 0px);

  &[hidden] {
    display: none;
  }

  @media screen and (min-width: 45rem) {
    display: none;
  }
`

const HMMContainer = styled.div`
  display: flex;
  flex-direction: column;
  background: var(--color-primary);
  width: 100vw;

  transition: opacity 250ms ease-in-out, transform 250ms ease-in-out;
  opacity: 0;
  transform-origin: top center;
  transform: scaleY(0);

  [data-enter] & {
    opacity: 1;
    transform: scaleY(1);
  }

  a {
    display: block;
    width: 100%;
    padding: ${rhythm(0.5)};
    color: var(--color-text-black);
    text-decoration: none;

    &:hover,
    &:focus {
      background-color: var(--color-primary-darker);
    }
  }
`

export const HeaderMobileMenu: FunctionComponent<{
  navigation: NavigationItem[]
}> = ({ navigation }) => {
  return (
    <>
      <HMMBurger
        type="button"
        aria-label="Меню"
        aria-expanded="false"
        aria-controls="header-mobile-menu"
        data-mobile-menu-toggle=""
      >
        <MenuIcon size={rhythm(1)} />
      </HMMBurger>
      <HMMTOuterContainer
        id="header-mobile-menu"
        role="menu"
        hidden
        data-mobile-menu=""
      >
        <HMMContainer>
          {navigation.map(({ url, title }) => (
            <div key={url} role="menuitem">
              <a href={url}>{title}</a>
            </div>
          ))}
        </HMMContainer>
      </HMMTOuterContainer>
    </>
  )
}
