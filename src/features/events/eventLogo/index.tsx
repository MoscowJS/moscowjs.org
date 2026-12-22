import React, { FunctionComponent } from 'react'
import styled from 'styled-components'

import logo from '../../../static/logo.png'
import starry from '../../../static/starry_background.png'
import { getSize } from '../../../utils/typography'

const resolveAssetSrc = (asset: string | { src: string }): string =>
  typeof asset === 'string' ? asset : asset.src

const logoSrc = resolveAssetSrc(logo)
const starrySrc = resolveAssetSrc(starry)

const Number = styled.span<{
  size: string
  number: string
}>`
  display: inline-block;
  line-height: 1;
  font-size: calc(
    ${({ size, number }) =>
      `${getSize(size)} / ${number.length > 2 ? '2' : '1.7'}`}
  );
  font-weight: 700;
  color: black;
  user-select: none;

  position: absolute;
  bottom: 0;
  right: calc(${({ size }) => getSize(size)} / 30);
`

const Background = styled.div<{
  size: string
  number?: string
}>`
  display: inline-block;
  height: ${({ size }) => getSize(size)};
  width: ${({ size }) => getSize(size)};
  background: url(${({ number }) => (number ? starrySrc : logoSrc)});
  background-size: cover;
  position: relative;
`

export const EventLogo: FunctionComponent<{
  size: string
  title: string
}> = ({ size, title }) => {
  const number = title.match(/\d+/)?.[0]

  return (
    <Background size={size} number={number}>
      {number && (
        <Number size={size} number={number}>
          {number}
        </Number>
      )}
    </Background>
  )
}
