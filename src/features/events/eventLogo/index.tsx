import React, { FunctionComponent } from 'react'

import logo from '../../../static/logo.png'
import starry from '../../../static/starry_background.png'
import { getSize } from '../../../utils/typography'
import * as styles from './styles.module.css'

export const EventLogo: FunctionComponent<{
  size: string
  title: string
}> = ({ size, title }) => {
  const number = title.match(/\d+/)?.[0]
  const resolvedSize = getSize(size)

  return (
    <div
      className={styles.background}
      style={{
        height: resolvedSize,
        width: resolvedSize,
        backgroundImage: `url(${number ? starry : logo})`,
      }}
    >
      {number && (
        <span
          className={styles.number}
          style={{
            fontSize: `calc(${resolvedSize} / ${
              number.length > 2 ? '2' : '1.7'
            })`,
            right: `calc(${resolvedSize} / 30)`,
          }}
        >
          {number}
        </span>
      )}
    </div>
  )
}
