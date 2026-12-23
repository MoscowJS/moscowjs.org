import React, { forwardRef } from 'react'

import { Badge, type BadgeProps } from '../badge'
import * as styles from './styles.module.css'

export type BadgeButtonProps = BadgeProps & {
  active?: boolean
}

export const BadgeButton = forwardRef<HTMLButtonElement, BadgeButtonProps>(
  ({ active, className, ...props }, ref) => (
    <Badge
      ref={ref}
      className={[styles.badgeButton, active ? styles.active : '', className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  )
)

BadgeButton.displayName = 'BadgeButton'
