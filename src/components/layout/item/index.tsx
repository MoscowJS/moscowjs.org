import React, {
  type ElementType,
  type FunctionComponent,
  type HTMLAttributes,
  type ReactNode,
} from 'react'

import {
  flexAlign,
  IconProps,
  ImageContainerProps,
  ImageProps,
  ItemContentProps,
} from './item.h'
import { getSize } from '../../../utils/typography'
import * as styles from './styles.module.css'

const ImageContainer: FunctionComponent<
  ImageContainerProps & HTMLAttributes<HTMLDivElement>
> = ({
  size,
  position,
  verticalAlign = 'auto',
  className,
  style,
  ...props
}) => {
  const floatClass =
    size === 'xxs' || size === 'xs'
      ? styles.floatXs
      : size === 's'
      ? styles.floatS
      : size === 'm'
      ? styles.floatM
      : ''

  return (
    <div
      className={[
        styles.imageContainer,
        position === 'right' ? styles.positionRight : '',
        floatClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        width: getSize(size),
        alignSelf: flexAlign[verticalAlign],
        ...style,
      }}
      {...props}
    />
  )
}

const ItemImage: FunctionComponent<ImageProps> = ({
  size,
  src,
  alt,
  verticalAlign,
  position,
}) => {
  return (
    <ImageContainer
      position={position}
      size={size}
      verticalAlign={verticalAlign}
    >
      <img src={src} alt={alt} />
    </ImageContainer>
  )
}

const ItemIcon: FunctionComponent<IconProps> = ({
  size,
  Icon,
  verticalAlign,
  position,
}) => {
  return (
    <ImageContainer
      position={position}
      size={size}
      verticalAlign={verticalAlign}
    >
      <Icon size={getSize(size)} />
    </ImageContainer>
  )
}

const ItemContent: FunctionComponent<
  ItemContentProps & HTMLAttributes<HTMLDivElement>
> = ({ verticalAlign = 'auto', className, style, ...props }) => (
  <div
    className={[styles.content, className].filter(Boolean).join(' ')}
    style={{ alignSelf: flexAlign[verticalAlign], ...style }}
    {...props}
  />
)

const ItemHeader: FunctionComponent<
  HTMLAttributes<HTMLElement> & { as?: ElementType }
> = ({ as: Component = 'h3', className, ...props }) => (
  <Component
    className={[styles.header, className].filter(Boolean).join(' ')}
    {...props}
  />
)

const ItemMeta: FunctionComponent<HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={[styles.meta, className].filter(Boolean).join(' ')}
    {...props}
  />
)

export const Item: FunctionComponent<
  { children: ReactNode } & HTMLAttributes<HTMLDivElement>
> & {
  Image: typeof ItemImage
  Content: typeof ItemContent
  Header: typeof ItemHeader
  Icon: typeof ItemIcon
  Meta: typeof ItemMeta
  ImageContainer: typeof ImageContainer
} = ({ className, ...props }) => (
  <div
    className={[styles.item, className].filter(Boolean).join(' ')}
    {...props}
  />
)

Item.Image = ItemImage
Item.Content = ItemContent
Item.Header = ItemHeader
Item.Icon = ItemIcon
Item.Meta = ItemMeta
Item.ImageContainer = ImageContainer
