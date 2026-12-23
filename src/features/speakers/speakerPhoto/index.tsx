import React, { FunctionComponent } from 'react'
import { Link } from 'gatsby'
import Img from 'gatsby-image'
import { UserX } from 'react-feather'

import type { Speaker } from '../../../models'
import { speakerPath } from '../../../utils/paths'
import * as styles from './styles.module.css'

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

  return (
    <div>
      {speaker.photo ? (
        <Img
          fluid={speaker.photo.imageFile.childImageSharp.fluid}
          alt={speaker.name}
        />
      ) : (
        <div className={styles.placeholderIcon}>
          <UserX size="100%" />
        </div>
      )}
      <p className={styles.caption}>
        <Link to={speakerPath(speaker.name)}>{speaker.name}</Link>
        {company}
      </p>
    </div>
  )
}
