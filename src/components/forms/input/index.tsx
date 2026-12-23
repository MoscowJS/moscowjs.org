import React, { forwardRef } from 'react'
import {
  Input as ReakitInput,
  type InputProps as ReakitInputProps,
} from 'reakit/Input'

import * as styles from './styles.module.css'

export const Input = forwardRef<HTMLInputElement, ReakitInputProps>(
  ({ className, ...props }, ref) => (
    <ReakitInput
      ref={ref}
      className={[styles.input, className].filter(Boolean).join(' ')}
      {...props}
    />
  )
)

Input.displayName = 'Input'
