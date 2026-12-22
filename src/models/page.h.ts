export type PageStatus = 'published' | 'draft' | 'archived'

export const ALLOWED_PAGE_TEMPLATES = [
  'speakers',
  'page',
  'events',
  'contacts',
  'cfp',
  'qna',
] as const

export type AllowedPageTemplate = (typeof ALLOWED_PAGE_TEMPLATES)[number]

export type PageTemplate = AllowedPageTemplate | 'podcastlist'

export type Page = {
  id: string
  title: string
  slug: string
  status: PageStatus
  content: string
  template: PageTemplate
  date_created: string | Date
}
