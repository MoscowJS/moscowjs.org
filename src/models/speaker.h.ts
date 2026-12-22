import type { DirectusAsset } from './asset.h'

export type Speaker<TTalk = never, TPhoto = DirectusAsset | null> = {
  id: string
  status: string
  telegram: string
  name: string
  role: string
  phone?: string
  email?: string
  about?: string
  github?: string
  link?: string
  photo: TPhoto
  talks: Array<{
    talks_id: TTalk
  }>
}
