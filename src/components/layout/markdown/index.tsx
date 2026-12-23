import React, { FunctionComponent } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import slug from 'remark-slug'
import toc from 'remark-toc'

const INLINE_ALLOWED_ELEMENTS = [
  'strong',
  'em',
  'code',
  'del',
  's',
  'b',
  'i',
  'u',
  'sub',
  'sup',
  'mark',
  'small',
  'span',
  'abbr',
  'br',
]

export const Markdown: FunctionComponent<{
  children?: string
  markdown?: string
  inline?: boolean
}> = ({ children, markdown, inline = false }) => {
  const content = children || markdown || ''

  if (inline) {
    return (
      <ReactMarkdown
        rehypePlugins={[rehypeRaw as any]}
        allowedElements={INLINE_ALLOWED_ELEMENTS}
        unwrapDisallowed={true}
      >
        {content}
      </ReactMarkdown>
    )
  }

  const plugins: any[] = [
    slug,
    [
      toc,
      {
        heading: 'Содержание',
        tight: true,
      },
    ],
  ]

  return (
    <ReactMarkdown remarkPlugins={plugins} rehypePlugins={[rehypeRaw as any]}>
      {content}
    </ReactMarkdown>
  )
}
