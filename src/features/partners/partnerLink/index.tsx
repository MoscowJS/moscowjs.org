import React, { FunctionComponent } from 'react'
// import Img from 'gatsby-image'

import { Telegram } from '../../../components/icons'
import { Item, Markdown } from '../../../components/layout'
import type { Partner } from '../../../models'
import * as styles from './styles.module.css'

export const PartnerLink: FunctionComponent<{
  partner: Pick<Partner, 'id' | 'name' | 'link' | 'description'>
}> = ({ partner }) => {
  return (
    <Item>
      {partner.link === 'logo' ? (
        <Item.ImageContainer verticalAlign="center" size="xs">
          {/* <Img
            fixed={Logo.localFiles[0].childImageSharp.fixed}
            alt={`${Name} logo`}
          /> */}
        </Item.ImageContainer>
      ) : (
        <Item.Icon verticalAlign="center" size="xs" Icon={Telegram} />
      )}

      <Item.Content verticalAlign="center">
        <Item.Header as="h5" className={styles.smallHeader}>
          <a href={partner.link}>{partner.name}</a>
        </Item.Header>
        <Markdown>{partner.description}</Markdown>
      </Item.Content>
    </Item>
  )
}
