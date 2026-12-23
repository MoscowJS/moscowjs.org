import React, { type ElementType, type HTMLAttributes } from 'react'

import * as styles from './styles.module.css'

export type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType
}

export const Container = ({
  as: Component = 'div',
  className,
  ...props
}: ContainerProps) => (
  <Component
    className={[styles.container, className].filter(Boolean).join(' ')}
    {...props}
  />
)
