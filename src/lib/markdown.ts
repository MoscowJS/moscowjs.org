function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatInline(text: string): string {
  return escapeHtml(text)
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,
      '<a href="$2">$1</a>'
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
}

export function renderMarkdownToHtml(markdown: string): string {
  if (!markdown.trim()) {
    return ''
  }

  return markdown
    .split(/\n{2,}/)
    .map(block => {
      const trimmed = block.trim()
      if (!trimmed) return ''

      const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/)
      if (headingMatch) {
        const level = headingMatch[1].length
        return `<h${level}>${formatInline(headingMatch[2])}</h${level}>`
      }

      const lines = trimmed.split('\n')
      if (lines.every(line => /^[-*]\s+/.test(line.trim()))) {
        const items = lines
          .map(
            line =>
              `<li>${formatInline(line.trim().replace(/^[-*]\s+/, ''))}</li>`
          )
          .join('')
        return `<ul>${items}</ul>`
      }

      return `<p>${lines.map(formatInline).join('<br />')}</p>`
    })
    .filter(Boolean)
    .join('\n')
}
