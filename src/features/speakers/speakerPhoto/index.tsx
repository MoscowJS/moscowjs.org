import React, { FunctionComponent } from 'react'
import { UserX } from 'react-feather'
import styled from 'styled-components'

import type { Speaker } from '../../../models'
import { rhythm } from '../../../utils/typography'
import { speakerPath } from '../../../utils/paths'

const PhotoImg = styled.img`
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  filter: grayscale(100%);
  display: block;
  margin: 0;
`

const FallbackIcon = styled.div`
  line-height: 0;
`

const Caption = styled.p`
  text-align: center;
  font-size: ${rhythm(0.5)};
`

export const SpeakerPhoto: FunctionComponent<{
  speaker: Pick<Speaker, 'name' | 'photo'>
  companies?: Array<string> | string
}> = ({ speaker, companies }) => {
  companies = Array.isArray(companies)
    ? companies
    : typeof companies === 'string'
    ? [companies]
    : []

  const company = companies.length ? (
    <>
      {', '}
      <br />
      <em>{companies.join(', ')}</em>
    </>
  ) : null

  const photoSrc =
    speaker.photo?.url || speaker.photo?.imageFile?.childImageSharp.fluid.src

  return (
    <div>
      {photoSrc ? (
        <PhotoImg src={photoSrc} alt={speaker.name} loading="lazy" />
      ) : (
        <FallbackIcon>
          <UserX size="100%" />
        </FallbackIcon>
      )}
      <Caption>
        <a href={speakerPath(speaker.name)}>{speaker.name}</a>
        {company}
      </Caption>
    </div>
  )
}
