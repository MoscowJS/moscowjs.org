import React, { FunctionComponent } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import slug from 'remark-slug'
import toc from 'remark-toc'

export const Markdown: FunctionComponent<{
  children?: string
  markdown?: string
}> = ({ children, markdown }) => {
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
      {children || markdown || ''}
    </ReactMarkdown>
  )
}
