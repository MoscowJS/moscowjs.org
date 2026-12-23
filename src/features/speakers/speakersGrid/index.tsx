import React, { FunctionComponent } from 'react'

import type { Speaker, Talk } from '../../../models'
import { SpeakerPhoto } from '../speakerPhoto'
import * as styles from './styles.module.css'

export const SpeakersGrid: FunctionComponent<{
  speakers: Array<
    Pick<Speaker<Pick<Talk, 'id' | 'company'>>, 'name' | 'photo' | 'talks'>
  >
}> = ({ speakers }) => {
  return (
    <ul className={styles.container}>
      {speakers.map(speaker => {
        const companies: Array<string> = Array.from(
          new Set(
            speaker.talks
              .map(({ talks_id }) =>
                String(talks_id.company).normalize().trim()
              )
              .filter(company => Boolean(company))
          ).keys()
        )
        return (
          <li className={styles.speaker} key={speaker.name}>
            <SpeakerPhoto speaker={speaker} companies={companies} />
          </li>
        )
      })}
    </ul>
  )
}
