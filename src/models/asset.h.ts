export type DirectusFileRecord = {
  id: string
  filename_download?: string | null
  title?: string | null
  type?: string | null
  width?: number | null
  height?: number | null
  description?: string | null
  filesize?: number | string | null
}

export type DirectusAsset = {
  id: string
  url: string
  filename_download?: string | null
  title?: string | null
  type?: string | null
  width?: number | null
  height?: number | null
  description?: string | null
  filesize?: number | null
}
