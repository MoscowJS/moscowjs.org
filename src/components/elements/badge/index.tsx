import React, {
  forwardRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
} from 'react'

import { getSize } from '../../../utils/typography'
import * as styles from './styles.module.css'

export type BadgeProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: string
}

export const Badge = forwardRef<HTMLButtonElement, BadgeProps>(
  ({ size, className, style, ...props }, ref) => (
    <button
      ref={ref}
      className={[styles.badge, className].filter(Boolean).join(' ')}
      style={
        {
          '--badge-size': getSize(size || 'xxxs'),
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  )
)

Badge.displayName = 'Badge'
