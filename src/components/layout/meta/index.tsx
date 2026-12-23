import React, { type FunctionComponent, type ReactNode } from 'react'
import { Icon } from 'react-feather'
import styled from 'styled-components'

import { rhythm } from '../../../utils/typography'
import { Item } from '../item'

const SmallHeader = styled(Item.Header)`
  font-family: 'Source Sans Pro', sans-serif;
  font-size: ${rhythm(0.75)};
  line-height: 1.1;
  margin-bottom: 0;
`
export const Meta: FunctionComponent<{
  children: ReactNode
  Icon?: Icon
  image?: string
  imageAlt?: string
  title: string
  titleLink?: string
}> = ({ Icon, image, imageAlt = '', title, children }) => {
  return (
    <Item>
      {Icon && <Item.Icon verticalAlign="center" size="xxs" Icon={Icon} />}
      {image && <Item.Image src={image} alt={imageAlt} />}
      <Item.Content $verticalAlign="center">
        <SmallHeader as="p">{title}</SmallHeader>
        {children}
      </Item.Content>
    </Item>
  )
}
