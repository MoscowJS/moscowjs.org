import React, { FunctionComponent } from 'react'
import styled from 'styled-components'
import { UserX } from 'react-feather'

import type { Navigation, Page as PageType } from '../../models'
import type { OrgPerson } from '../../utils/directus'
import {
  Container,
  Footer,
  Header,
  Item,
  Markdown,
} from '../../components/layout'
import { rhythm } from '../../utils/typography'

const Grid = styled.ul`
  --item-width: ${rhythm(4)};

  margin: 0 0 ${rhythm(2)};
  display: grid;
  grid-template-columns: repeat(auto-fill, var(--item-width));
  grid-gap: ${rhythm(0.5)};
  justify-content: space-between;
`

const GridItem = styled.li`
  display: inline-block;
  overflow: hidden;
  text-align: center;
  font-size: ${rhythm(0.5)};
  margin: 0;
`

const PersonImg = styled.img`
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

const AlumniName = styled.p`
  text-align: center;
  font-size: ${rhythm(0.4)};
`

export type ContactsPageProps = {
  page: Pick<PageType, 'title' | 'content'>
  persons: Array<OrgPerson>
  pathname: string
  headerNavigation: Array<Navigation>
  footerNavigation: Array<Navigation>
  logoSrc: string
}

export const ContactsPage: FunctionComponent<ContactsPageProps> = ({
  page,
  persons,
  pathname,
  headerNavigation,
  footerNavigation,
  logoSrc,
}) => {
  const orgs = persons.reduce(
    (accumulator, person) => {
      if (person.role === 'organizer') {
        accumulator.organizer.push(person)
      } else if (person.role === 'alumni_organizer') {
        accumulator.alumni.push(person)
      } else if (person.role === 'volunteer') {
        accumulator.volunteer.push(person)
      }
      return accumulator
    },
    {
      organizer: [],
      alumni: [],
      volunteer: [],
    } as Record<'organizer' | 'alumni' | 'volunteer', Array<OrgPerson>>
  )

  return (
    <>
      <Header
        pathname={pathname}
        navigation={headerNavigation}
        logoSrc={logoSrc}
      />
      <Container as="main">
        <Markdown>{page.content}</Markdown>

        <h3>Организаторы</h3>
        {orgs.organizer.map(data => {
          const photoSrc =
            data.photo?.url || data.photo?.imageFile?.childImageSharp.fluid.src

          return (
            <Item key={data.name}>
              <Item.ImageContainer size="s">
                {photoSrc ? (
                  <PersonImg src={photoSrc} alt={data.name} loading="lazy" />
                ) : (
                  <UserX size="100%" />
                )}
              </Item.ImageContainer>
              <Item.Content>
                <Item.Header>{data.name}</Item.Header>
                {data.about && <Markdown>{data.about}</Markdown>}
                <div>
                  telegram:{' '}
                  <a href={`https://t.me/${data.telegram}`}>
                    t.me/{data.telegram}
                  </a>
                </div>
                <div>
                  email: <a href={`mailto:${data.email}`}>{data.email}</a>
                </div>
              </Item.Content>
            </Item>
          )
        })}

        <h3>Бывшие организаторы</h3>
        <Grid>
          {orgs.alumni.map(data => {
            const photoSrc =
              data.photo?.url ||
              data.photo?.imageFile?.childImageSharp.fluid.src

            return (
              <GridItem key={data.name}>
                <div>
                  {photoSrc ? (
                    <PersonImg src={photoSrc} alt={data.name} loading="lazy" />
                  ) : (
                    <FallbackIcon>
                      <UserX size="100%" />
                    </FallbackIcon>
                  )}
                  <AlumniName>{data.name}</AlumniName>
                </div>
              </GridItem>
            )
          })}
        </Grid>

        <h3>Волонтеры</h3>
        <ul>
          {orgs.volunteer.map(data => (
            <li key={data.name}>{data.name}</li>
          ))}
        </ul>
      </Container>
      <Footer navigation={footerNavigation} />
    </>
  )
}

export default ContactsPage
