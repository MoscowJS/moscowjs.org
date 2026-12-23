import React, { type FunctionComponent, type ReactNode } from 'react'
import { Dialog, DialogStateReturn, DialogBackdrop } from 'reakit/Dialog'

import * as styles from './styles.module.css'

export const Modal: FunctionComponent<{
  dialog: DialogStateReturn
  children: ReactNode
}> = ({ dialog, ...props }) => {
  return (
    <DialogBackdrop className={styles.backdrop} {...dialog}>
      <div className={styles.dialogContainer}>
        <Dialog className={styles.dialog} {...dialog} {...props} />
      </div>
    </DialogBackdrop>
  )
}
