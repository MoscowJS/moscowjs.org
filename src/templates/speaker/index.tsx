import React, { FunctionComponent } from 'react'
import { UserX } from 'react-feather'
import styled from 'styled-components'

import type { Meetup, Navigation } from '../../models'
import type { DetailedSpeaker } from '../../utils/directus'
import {
  Container,
  Footer,
  Header,
  Item,
  Markdown,
} from '../../components/layout'
import { EventLogo } from '../../features/events/eventLogo'
import { Talk } from '../../features/talks/talk'

const SpeakerImg = styled.img`
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  filter: grayscale(100%);
  display: block;
  margin: 0;
`

const transformContacts = (speaker: DetailedSpeaker) => {
  const result = []

  if (
    typeof speaker.telegram === 'string' &&
    !speaker.telegram.startsWith('no-tg_')
  ) {
    result.push({
      title: 'telegram',
      href: `https://t.me/${speaker.telegram}`,
      text: `t.me/${speaker.telegram}`,
    })
  }

  if (speaker.email) {
    result.push({
      title: 'email',
      href: `mailto:${speaker.email}`,
      text: speaker.email,
    })
  }

  if (speaker.github) {
    result.push({
      title: 'github',
      href: `https://github.com/${speaker.github}`,
      text: `@${speaker.github}`,
    })
  }

  if (speaker.link) {
    result.push({
      title: 'personal',
      href: speaker.link,
      text: speaker.link,
    })
  }

  return result
}

export type SpeakerPageProps = {
  speaker: DetailedSpeaker
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const SpeakerPage: FunctionComponent<SpeakerPageProps> = ({
  speaker,
  pathname,
  headerNavigation,
  footerNavigation,
  logoSrc,
}) => {
  const contacts = transformContacts(speaker)

  const talks = (speaker.talks ?? [])
    .filter(talk => Boolean(talk.talks_id?.meetup_id))
    .sort((talkA, talkB) => {
      return (
        new Date(talkB.talks_id.meetup_id!.date_start).valueOf() -
        new Date(talkA.talks_id.meetup_id!.date_start).valueOf()
      )
    })

  const photoSrc =
    speaker.photo?.url || speaker.photo?.imageFile?.childImageSharp.fluid.src

  return (
    <>
      <Header
        pathname={pathname}
        navigation={headerNavigation}
        logoSrc={logoSrc}
      />
      <Container as="main">
        <Item>
          <Item.ImageContainer size="xl">
            {photoSrc ? (
              <SpeakerImg src={photoSrc} alt={speaker.name} />
            ) : (
              <UserX size="100%" />
            )}
          </Item.ImageContainer>
          <Item.Content>
            <h1>{speaker.name}</h1>
            <Markdown>{speaker.about}</Markdown>
            {contacts.length > 0 && (
              <>
                {contacts.map(({ title, href, text }) => {
                  return (
                    <div key={title}>
                      {title}: <a href={href}>{text}</a>
                    </div>
                  )
                })}
              </>
            )}
          </Item.Content>
        </Item>
        <h2>Доклады</h2>
        {talks.map(meetupData => {
          const talk = meetupData['talks_id']
          const meetup = talk.meetup_id!

          const event: Pick<Meetup, 'id' | 'title' | 'slug' | 'date_start'> = {
            id: meetup.id,
            slug: meetup.slug,
            title: meetup.title,
            date_start: meetup.date_start,
          }

          return (
            <Item key={talk.id}>
              <Item.ImageContainer size="xs">
                <EventLogo size="xs" title={talk.meetup_id?.title ?? ''} />
              </Item.ImageContainer>
              <Item.Content verticalAlign="center">
                <Talk.Description event={event} talk={talk} level={2} />
              </Item.Content>
            </Item>
          )
        })}
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default SpeakerPage
