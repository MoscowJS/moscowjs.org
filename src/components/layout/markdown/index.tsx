import React, { FunctionComponent } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import slug from 'remark-slug'
import toc from 'remark-toc'

const renderers: any = {
  a: ({
    href = '',
    children,
    node: _node,
    ...rest
  }: {
    href?: string
    children?: any
    node?: any
    [key: string]: any
  }) => {
    if (href.startsWith('/')) {
      return (
        <a href={href} {...rest}>
          {children}
        </a>
      )
    }

    // dirtiest hack evar
    if (href.includes('moscowjs.org')) {
      const [, path] = href.split('moscowjs.org')

      return (
        <a href={path || '/'} {...rest}>
          {children}
        </a>
      )
    }

    return (
      <a href={href} {...rest}>
        {children}
      </a>
    )
  },
}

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
    <ReactMarkdown
      remarkPlugins={plugins}
      rehypePlugins={[rehypeRaw as any]}
      components={renderers}
    >
      {children || markdown || ''}
    </ReactMarkdown>
  )
}
