import React, { type FunctionComponent, type ReactNode } from 'react'
import { X } from 'react-feather'
import { Dialog, DialogStateReturn, DialogBackdrop } from 'reakit/Dialog'
import styled from 'styled-components'

const BackdropStyled = styled(DialogBackdrop)`
  background: rgba(0, 0, 0, 0.7);
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  opacity: 0;
  transition: opacity 250ms ease-in-out;

  &[data-enter] {
    opacity: 1;
  }
`

const DialogContainer = styled.div`
  height: 100%;
  overflow-x: hidden;
  overflow-y: auto;
  text-align: center;

  &:after {
    width: 0;
    height: 100%;
    content: '';
    display: inline-block;
    vertical-align: middle;
  }
`

const DialogStyled = styled(Dialog)`
  width: calc(100vw - 2.4rem);
  max-width: 20rem;
  max-height: calc(100vh - 2.4rem);
  display: inline-block;
  text-align: left;
  vertical-align: middle;
  background: var(--color-background);
  border: 1px solid rgba(255, 255, 255, 0.45);
  box-shadow:
    0 12px 24px 0 rgba(0, 0, 0, 0.6),
    0 0 0 1px rgba(255, 255, 255, 0.12);
  margin: 1.2rem;
  padding: 1.2rem;
  position: relative;
  overflow-y: auto;

  body.light-mode & {
    border-color: rgba(0, 0, 0, 0.45);
    box-shadow: 0 12px 15px 0 rgba(0, 0, 0, 0.25);
  }

  &[data-enter] {
    opacity: 1;
    /* transform: translate3d(-50%, 0, 0); */
  }
`

const CloseButton = styled.button`
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  background: transparent;
  color: var(--color-text);
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background: rgba(125, 125, 125, 0.25);
    border-color: var(--color-text);
  }

  &:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-outer);
    outline-offset: var(--focus-ring-offset);
    box-shadow: 0 0 0 var(--focus-ring-offset) var(--focus-ring-inner);
  }
`

type ModalAccessibleNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }

export type ModalProps = ModalAccessibleNameProps & {
  dialog: DialogStateReturn
  children: ReactNode
  closeLabel?: string
}

export const Modal: FunctionComponent<ModalProps> = ({
  dialog,
  children,
  closeLabel = 'Закрыть',
  ...props
}) => {
  return (
    <>
      <BackdropStyled {...dialog}>
        <DialogContainer>
          <DialogStyled {...dialog} {...props}>
            <CloseButton
              type="button"
              aria-label={closeLabel}
              title={closeLabel}
              onClick={() => dialog.hide()}
            >
              <X size={18} aria-hidden="true" focusable="false" />
            </CloseButton>
            {children}
          </DialogStyled>
        </DialogContainer>
      </BackdropStyled>
    </>
  )
}
