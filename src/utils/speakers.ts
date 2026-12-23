import { speakerPath } from './paths'

export type SpeakerContact = {
  title: 'telegram' | 'email' | 'github' | 'personal'
  href: string
  text: string
}

export function speakerSlugParam(name: string): string {
  return speakerPath(name)
    .replace(/^\/speakers\//, '')
    .replace(/\/$/, '')
}

export function transformSpeakerContacts(speaker: {
  telegram?: string | null
  email?: string | null
  github?: string | null
  link?: string | null
}): SpeakerContact[] {
  const result: SpeakerContact[] = []

  if (
    typeof speaker.telegram === 'string' &&
    speaker.telegram.length > 0 &&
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

export function getSpeakerCompanies(
  talks?: ReadonlyArray<{
    talks_id?: { company?: string | null } | null
  }> | null
): string[] {
  return Array.from(
    new Set(
      (talks ?? [])
        .map(entry =>
          entry?.talks_id?.company
            ? String(entry.talks_id.company).normalize().trim()
            : ''
        )
        .filter(Boolean)
    )
  )
}

export function getSpeakerTalks<
  TTalk extends { meetup_id?: { date_start: string } | null }
>(
  talks?: ReadonlyArray<{ talks_id?: TTalk | null }> | null
): Array<TTalk & { meetup_id: NonNullable<TTalk['meetup_id']> }> {
  return (talks ?? [])
    .map(entry => entry?.talks_id)
    .filter(
      (talk): talk is TTalk & { meetup_id: NonNullable<TTalk['meetup_id']> } =>
        Boolean(talk?.meetup_id)
    )
    .sort(
      (talkA, talkB) =>
        new Date(talkB.meetup_id.date_start).valueOf() -
        new Date(talkA.meetup_id.date_start).valueOf()
    )
}
