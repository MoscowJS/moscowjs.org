export interface SanitizeHrefOptions {
  allowMailto?: boolean
  allowRelative?: boolean
  context?: string
}

// Reject ASCII control characters (including NUL, tab, CR, LF, DEL).
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f]/

function warnRejectedHref(raw: string, reason: string, context?: string): void {
  const location = context ? ` in ${context}` : ''
  console.warn(
    `[sanitizeHref] Rejected unsafe URL${location} (${reason}): ${JSON.stringify(
      raw
    )}`
  )
}

export function sanitizeHref(
  raw: string | null | undefined,
  options: SanitizeHrefOptions = {}
): string | undefined {
  if (typeof raw !== 'string') {
    return undefined
  }

  const { allowMailto = false, allowRelative = true, context } = options

  if (CONTROL_CHARS_RE.test(raw)) {
    warnRejectedHref(raw, 'control characters', context)
    return undefined
  }

  const trimmed = raw.trim()
  if (!trimmed) {
    return undefined
  }

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
      warnRejectedHref(raw, 'protocol-relative URL', context)
      return undefined
    }
    if (!allowRelative) {
      warnRejectedHref(raw, 'relative path not allowed', context)
      return undefined
    }
    return trimmed
  }

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    warnRejectedHref(raw, 'invalid URL', context)
    return undefined
  }

  const allowedProtocols = allowMailto
    ? ['http:', 'https:', 'mailto:']
    : ['http:', 'https:']

  if (!allowedProtocols.includes(parsed.protocol)) {
    warnRejectedHref(raw, `disallowed protocol "${parsed.protocol}"`, context)
    return undefined
  }

  if (parsed.protocol === 'mailto:' && parsed.pathname.trim().length === 0) {
    warnRejectedHref(raw, 'empty mailto address', context)
    return undefined
  }

  return trimmed
}
