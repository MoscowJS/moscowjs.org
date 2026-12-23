import React, { type HTMLAttributes } from 'react'

import * as styles from './styles.module.css'

export const Panel = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={[styles.panel, className].filter(Boolean).join(' ')}
    {...props}
  />
)
