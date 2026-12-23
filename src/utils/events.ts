import { format } from 'date-fns'
import ru from 'date-fns/locale/ru/index.js'

import { eventPath } from './paths'
import { sanitizeHref } from './urls'

export const SCENE_ORDER: Readonly<Record<string, number>> = {
  'Главный зал': 0,
  'Основная сцена': 0,
  'Первый зал': 10,
  'Дополнительная сцена': 10,
  'Малая сцена': 10,
  'Второй зал': 20,
  'Третий зал': 30,
}

export function formatEventDate(date: string): string {
  return format(new Date(date), 'd MMMM y, HH:mm', { locale: ru })
}

export function formatHoursMins(date: string): string {
  return format(new Date(date), 'HH:mm')
}

export function formatTalkTime(time: string): string {
  return time.replace(/:00$/, '')
}

export function eventSlugParam(slug: string): string {
  return eventPath(slug)
    .replace(/^\/events\//, '')
    .replace(/\/$/, '')
}

export function sortEventTalks<T extends { start_time?: string }>(
  talks: ReadonlyArray<T>
): T[] {
  return [...talks].sort((a, b) => {
    const aStartTime = a.start_time
    const bStartTime = b.start_time
    if (!(aStartTime && bStartTime)) {
      return 0
    }
    return aStartTime > bStartTime ? 1 : -1
  })
}

export type TimeTableRow<TTalk> =
  | {
      keynote: false
      talks: Record<string, TTalk>
    }
  | {
      keynote: true
      talk: TTalk
    }

export type TimeTableData<TTalk> = {
  scenes: string[]
  times: string[]
  tableRows: Record<string, TimeTableRow<TTalk>>
}

export function buildEventTimeTable<
  TTalk extends { scene?: string | null; start_time?: string | null }
>(talks: ReadonlyArray<TTalk>): TimeTableData<TTalk> {
  const scenes = [...new Set(talks.map(talk => talk.scene))].filter(
    (scene): scene is string => Boolean(scene)
  )

  scenes.sort((a, b) => {
    const ao = SCENE_ORDER[a] || 0
    const bo = SCENE_ORDER[b] || 0
    return ao - bo
  })

  const times = [...new Set(talks.map(talk => talk.start_time))]
    .filter((time): time is string => Boolean(time))
    .sort((a, b) => {
      const [ah, am] = a.split(':').map(x => +x)
      const [bh, bm] = b.split(':').map(x => +x)
      return ah - bh || am - bm
    })

  const tableRows: Record<string, TimeTableRow<TTalk>> = {}

  for (const talk of talks) {
    const time = talk.start_time
    if (!time) {
      continue
    }

    const scene = talk.scene
    if (!scene) {
      tableRows[time] = { keynote: true, talk }
      continue
    }

    const existing = tableRows[time]
    if (!existing || existing.keynote) {
      tableRows[time] = {
        keynote: false,
        talks: { [scene]: talk },
      }
    } else {
      existing.talks[scene] = talk
    }
  }

  return { scenes, times, tableRows }
}

function isYouTubeUrl(href: string): boolean {
  try {
    const hostname = new URL(href).hostname
    return /(^|\.)(youtube\.com|youtu\.be)$/i.test(hostname)
  } catch {
    return false
  }
}

export function getEventVideoMeta(event: {
  status: string
  stream_link?: string
  video_link?: string
}): { title: string; href: string | undefined; label: string } {
  const href =
    sanitizeHref(event.stream_link, { context: 'event.stream_link' }) ??
    sanitizeHref(event.video_link, { context: 'event.video_link' })
  const isCompleted = event.status === 'завершен'
  const title = isCompleted ? 'Запись' : 'Трансляция'

  if (!href) {
    const emptyFallback =
      event.stream_link || event.video_link
        ? undefined
        : event.stream_link ?? event.video_link
    return { title, href: emptyFallback, label: 'Скоро будет' }
  }

  const baseLabel = isCompleted ? 'Смотреть запись' : 'Смотреть трансляцию'
  const label = isYouTubeUrl(href) ? `${baseLabel} на YouTube` : baseLabel

  return { title, href, label }
}

export function shouldShowRegistration(event: {
  status: string
  type: string
}): boolean {
  return event.status !== 'завершен' && event.type !== 'online'
}
