import React from 'react'
import styled from 'styled-components'

import { rhythm } from '../../../utils/typography'
import { Badge } from '../badge'

const BadgeButtonStyled = styled(Badge)<{ active?: boolean }>`
  border-color: var(--color-text);
  background-color: ${({ active }) =>
    active ? `var(--color-primary)` : `transparent`};
  color: ${({ active }) =>
    active ? `var(--color-text-black)` : `var(--color-text)`};
  font-weight: ${({ active }) => (active ? 700 : 'normal')};

  margin: 0 0 ${rhythm(0.4)} ${rhythm(0.4)};

  &[aria-disabled='true'] {
    cursor: initial;
  }

  &[disabled]:hover,
  &[disabled]:active,
  &[aria-disabled='true']:hover,
  &[aria-disabled='true']:active {
    background-color: ${({ active }) =>
      active ? `var(--color-primary)` : `transparent`};
    cursor: initial;
  }
`

export const BadgeButton: typeof BadgeButtonStyled = ((props: any) => {
  return <BadgeButtonStyled type="button" {...props} />
}) as any
