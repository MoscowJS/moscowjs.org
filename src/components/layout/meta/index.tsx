import React, { type FunctionComponent, type ReactNode } from 'react'
import { Icon } from 'react-feather'

import { Item } from '../item'
import * as styles from './styles.module.css'

export const Meta: FunctionComponent<{
  children: ReactNode
  Icon?: Icon
  image?: string
  title: string
  titleLink?: string
}> = ({ Icon, image, title, children }) => {
  return (
    <Item>
      {Icon && <Item.Icon verticalAlign="center" size="xxs" Icon={Icon} />}
      {image && <Item.Image src={image} alt="Логотип партнера" />}
      <Item.Content verticalAlign="center">
        <Item.Header as="h5" className={styles.smallHeader}>
          {title}
        </Item.Header>
        {children}
      </Item.Content>
    </Item>
  )
}
