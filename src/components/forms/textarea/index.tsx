import React, {
  SyntheticEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
  FunctionComponent,
} from 'react'
import { Input } from 'reakit/Input'

import * as styles from './styles.module.css'

export const Textarea: FunctionComponent<{
  className?: string
  onChange?: (event: SyntheticEvent<HTMLTextAreaElement>) => void
  onClick?: (event: SyntheticEvent<HTMLTextAreaElement>) => void
  rows?: number
  required?: boolean
  name?: string
  placeholder?: string
  disabled?: boolean
  autosize?: boolean
  value?: string
  defaultValue?: string
}> = ({
  className,
  onChange,
  rows = 1,
  autosize,
  value,
  defaultValue,
  ...props
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [rowHeight, setRowHeight] = useState<number | null>(null)

  useEffect(() => {
    if (textareaRef?.current) {
      setRowHeight((textareaRef.current?.scrollHeight - 4) / rows)
    }
  }, [textareaRef, textareaRef.current])

  const handleChange = useCallback(
    (event: any) => {
      onChange && onChange(event)

      if (!autosize) {
        return
      }

      event.target.rows = rows
      const currentRows = ~~(event.target.scrollHeight / rowHeight!)
      event.target.rows = currentRows
    },
    [onChange, rowHeight]
  )

  return (
    <Input {...(props as any)} onChange={handleChange}>
      {/* @ts-ignore */}
      {inputProps => (
        <textarea
          {...inputProps}
          className={[styles.textarea, inputProps.className, className]
            .filter(Boolean)
            .join(' ')}
          ref={textareaRef}
          rows={rows}
          value={value}
          defaultValue={defaultValue}
        />
      )}
    </Input>
  )
}
