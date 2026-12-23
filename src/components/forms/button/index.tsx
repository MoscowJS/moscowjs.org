import React, { forwardRef } from 'react'
import {
  Button as ReakitButton,
  type ButtonProps as ReakitButtonProps,
} from 'reakit/Button'

import * as styles from './styles.module.css'

export const Button = forwardRef<HTMLButtonElement, ReakitButtonProps>(
  ({ className, ...props }, ref) => (
    <ReakitButton
      ref={ref}
      className={[styles.button, className].filter(Boolean).join(' ')}
      {...props}
    />
  )
)

Button.displayName = 'Button'
