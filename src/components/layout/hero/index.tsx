import React, { type FunctionComponent, type ReactNode } from 'react'
import { FluidObject } from 'gatsby-image'
import Img from 'gatsby-image/withIEPolyfill'

import { Container, type ContainerProps } from '../container'
import * as styles from './styles.module.css'

enum flexAlign {
  auto = 'auto',
  top = 'flex-start',
  bottom = 'flex-end',
  center = 'center',
}

type HeroContainerProps = ContainerProps & {
  verticalAlign?: keyof typeof flexAlign
}

const defaultHeight = '800px'

const HeroContainer: FunctionComponent<HeroContainerProps> = ({
  verticalAlign = 'auto',
  className,
  style,
  ...props
}) => (
  <Container
    className={[styles.container, className].filter(Boolean).join(' ')}
    style={{ justifyContent: flexAlign[verticalAlign], ...style }}
    {...props}
  />
)

export const Hero: FunctionComponent<{
  children: ReactNode
  height?: string
  image?: FluidObject | FluidObject[]
}> & {
  Container: typeof HeroContainer
} = ({ children, height, image }) => {
  const minHeight = height || defaultHeight

  return (
    <article className={styles.background} style={{ minHeight }}>
      <div className={styles.image}>
        {image && (
          <Img
            className={styles.heroImg}
            fluid={image}
            objectFit="cover"
            objectPosition="50% 50%"
          />
        )}
      </div>

      <div className={styles.backdrop} style={{ minHeight }}>
        {children}
      </div>
    </article>
  )
}

Hero.Container = HeroContainer
