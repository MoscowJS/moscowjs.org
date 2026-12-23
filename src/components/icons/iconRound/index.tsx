import React, {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'

import { getSize } from '../../../utils/typography'
import * as styles from './styles.module.css'

const getFontSize = (children: ReactNode, size?: string) => {
  if (typeof children !== 'string') {
    return `calc(${getSize(size)} / 1.7)`
  }

  if (children.length < 3) return `calc(${getSize(size)} / 1.7)`
  if (children.length === 3) return `calc(${getSize(size)} / 2.4)`
  return `calc(${getSize(size)} / 3)`
}

export const IconRound = ({
  size,
  children,
  className,
  style,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  size?: string
}) => (
  <span
    className={[styles.iconRound, className].filter(Boolean).join(' ')}
    style={
      {
        '--icon-size': getSize(size),
        fontSize: getFontSize(children, size),
        ...style,
      } as CSSProperties
    }
    {...props}
  >
    {children}
  </span>
)
