import React, { FunctionComponent } from 'react'
import { Link } from 'gatsby'

import type { NavigationItem } from './index.h'
import * as styles from './headerMenu.module.css'

export const HeaderMenu: FunctionComponent<{
  navigation: Array<NavigationItem>
}> = ({ navigation }) => {
  return (
    <ul className={styles.container} role="navigation">
      {navigation.map(({ external, url, title, current }) => (
        <li
          className={[styles.item, current ? styles.itemCurrent : '']
            .filter(Boolean)
            .join(' ')}
          key={url}
        >
          {external ? <a href={url}>{title}</a> : <Link to={url}>{title}</Link>}
        </li>
      ))}
    </ul>
  )
}
