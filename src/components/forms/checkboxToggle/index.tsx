import React, { type CSSProperties, FunctionComponent } from 'react'
import { Checkbox, CheckboxProps } from 'reakit/Checkbox'

import * as styles from './styles.module.css'

export const CheckboxToggle: FunctionComponent<
  {
    imageOn?: string
    imageOff?: string
  } & CheckboxProps
> = ({ children, imageOn, imageOff, className, ...props }) => {
  const imageVars = {
    '--image-off': imageOff ? `url(${imageOff})` : 'none',
    '--image-on': imageOn ? `url(${imageOn})` : 'none',
  } as CSSProperties

  return (
    <label
      className={[styles.container, className].filter(Boolean).join(' ')}
      style={imageVars}
    >
      <Checkbox className={styles.input} {...props} />
      <span className={styles.faux} />
      {children && <span className={styles.label}>{children}</span>}
    </label>
  )
}
