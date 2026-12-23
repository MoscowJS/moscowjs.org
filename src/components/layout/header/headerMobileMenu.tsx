import React, { FunctionComponent } from 'react'
import { useMenuState, Menu, MenuItem, MenuButton } from 'reakit/Menu'
import { Menu as MenuIcon } from 'react-feather'
import { Link } from 'gatsby'

import { rhythm } from '../../../utils/typography'
import { NavigationItem } from './index.h'
import * as styles from './headerMobileMenu.module.css'

export const HeaderMobileMenu: FunctionComponent<{
  navigation: NavigationItem[]
}> = ({ navigation }) => {
  const menu = useMenuState({ animated: 250 })

  return (
    <>
      <MenuButton
        className={[styles.burger, menu.visible ? styles.burgerVisible : '']
          .filter(Boolean)
          .join(' ')}
        {...menu}
      >
        <MenuIcon size={rhythm(1)} />
      </MenuButton>
      <Menu className={styles.outerContainer} {...menu}>
        <div className={styles.container}>
          {navigation.map(({ external, url, title }) => (
            <MenuItem key={url} as="div">
              {external ? (
                <a href={url}>{title}</a>
              ) : (
                <Link to={url}>{title}</Link>
              )}
            </MenuItem>
          ))}
        </div>
      </Menu>
    </>
  )
}
