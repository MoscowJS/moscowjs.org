import { speakerPath } from './paths'
import { sanitizeHref } from './urls'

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

function formatPersonalLinkLabel(link: string): string {
  try {
    const hostname = new URL(link).hostname.replace(/^www\./i, '')
    if (hostname) {
      return `Личный сайт (${hostname})`
    }
  } catch {
    // Fall back to generic readable label for non-standard URLs.
  }

  return 'Личный сайт'
}

export function transformSpeakerContacts(speaker: {
  telegram?: string | null
  email?: string | null
  github?: string | null
  link?: string | null
}): SpeakerContact[] {
  const result: SpeakerContact[] = []

  const telegram =
    typeof speaker.telegram === 'string' ? speaker.telegram.trim() : ''
  if (telegram.length > 0 && !telegram.startsWith('no-tg_')) {
    const href = sanitizeHref(`https://t.me/${telegram}`, {
      allowRelative: false,
      context: 'speaker.telegram',
    })
    if (href) {
      result.push({
        title: 'telegram',
        href,
        text: `t.me/${telegram}`,
      })
    }
  }

  const email = typeof speaker.email === 'string' ? speaker.email.trim() : ''
  if (email.length > 0) {
    const href = sanitizeHref(`mailto:${email}`, {
      allowMailto: true,
      allowRelative: false,
      context: 'speaker.email',
    })
    if (href) {
      result.push({
        title: 'email',
        href,
        text: email,
      })
    }
  }

  const github = typeof speaker.github === 'string' ? speaker.github.trim() : ''
  if (github.length > 0) {
    const href = sanitizeHref(`https://github.com/${github}`, {
      allowRelative: false,
      context: 'speaker.github',
    })
    if (href) {
      result.push({
        title: 'github',
        href,
        text: `@${github}`,
      })
    }
  }

  const safeLink = sanitizeHref(speaker.link, {
    context: 'speaker.link',
  })
  if (safeLink) {
    result.push({
      title: 'personal',
      href: safeLink,
      text: formatPersonalLinkLabel(safeLink),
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
  TTalk extends { meetup_id?: { date_start: string } | null },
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
