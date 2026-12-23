import React, { forwardRef, type SelectHTMLAttributes } from 'react'

import * as styles from './styles.module.css'

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={[styles.select, className].filter(Boolean).join(' ')}
    {...props}
  />
))

Select.displayName = 'Select'
