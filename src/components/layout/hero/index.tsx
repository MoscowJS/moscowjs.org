import React, { type FunctionComponent, type ReactNode } from 'react'
import styled from 'styled-components'

import { rhythm } from '../../../utils/typography'
import { Container } from '../container'

enum flexAlign {
  auto = 'auto',
  top = 'flex-start',
  bottom = 'flex-end',
  center = 'center',
}

type HeroBackdropProps = {
  height?: string
  mode?: 'dark' | 'light'
}

type HeroContainerProps = {
  verticalAlign?: keyof typeof flexAlign
}

const defaultHeight = '800px'
const darkFilter = 'blur(4px) brightness(0.3)'

const HeroBackground = styled.article<{
  height?: string
}>`
  min-height: ${({ height }) => height || defaultHeight};
  margin-bottom: ${rhythm(1)};
  position: relative;

  /* Hero is always dark */
  --color-text: var(--color-text-white);
  --color-links: var(--color-primary);
  color: var(--color-text);
`

const HeroImage = styled.div`
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  overflow: hidden;
`

const HeroImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 50%;
  filter: grayscale(100%);
  margin: 0;
`

const HeroBackdrop = styled.div<HeroBackdropProps>`
  min-height: ${({ height }) => height || defaultHeight};
  backdrop-filter: ${darkFilter};
  position: relative;

  display: flex;
  flex-direction: column;
`

const HeroContainer = styled(Container)<HeroContainerProps>`
  padding-top: ${rhythm(1)};
  display: flex;
  flex-direction: column;

  flex: 1 1 auto;

  justify-content: ${({ verticalAlign = 'auto' }) => flexAlign[verticalAlign]};
`

export const Hero: FunctionComponent<{
  children: ReactNode
  height?: string
  image?: string | { src: string }
}> & {
  Container: typeof HeroContainer
} = ({ children, height, image }) => {
  const imageSrc = typeof image === 'string' ? image : image?.src

  return (
    <HeroBackground height={height}>
      <HeroImage>
        {imageSrc && <HeroImg src={imageSrc} alt="" loading="eager" />}
      </HeroImage>

      <HeroBackdrop height={height}>{children}</HeroBackdrop>
    </HeroBackground>
  )
}

Hero.Container = HeroContainer
