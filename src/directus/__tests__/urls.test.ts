import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { getEventVideoMeta } from '../../utils/events'
import { transformSpeakerContacts } from '../../utils/speakers'
import { sanitizeHref } from '../../utils/urls'
import { resolveNavigationItems } from '../siteChrome'

describe('sanitizeHref', () => {
  it('allows https, http, and single-slash relative paths while trimming outer spaces', () => {
    assert.equal(
      sanitizeHref('https://moscowjs.org/events/'),
      'https://moscowjs.org/events/'
    )
    assert.equal(
      sanitizeHref('http://example.com/path?a=1#b'),
      'http://example.com/path?a=1#b'
    )
    assert.equal(sanitizeHref('  https://ivan.dev  '), 'https://ivan.dev')
    assert.equal(sanitizeHref('/cfp/'), '/cfp/')
    assert.equal(sanitizeHref(' /events/moscowjs-70/ '), '/events/moscowjs-70/')
    assert.equal(sanitizeHref('/cfp/', { allowRelative: false }), undefined)
  })

  it('restricts mailto: to explicit allowMailto flag and rejects empty mailto', () => {
    assert.equal(sanitizeHref('mailto:team@moscowjs.org'), undefined)
    assert.equal(
      sanitizeHref('mailto:team@moscowjs.org', { allowMailto: true }),
      'mailto:team@moscowjs.org'
    )
    assert.equal(sanitizeHref('mailto:', { allowMailto: true }), undefined)
    assert.equal(sanitizeHref('mailto:   ', { allowMailto: true }), undefined)
  })

  it('rejects protocol-relative URLs, dangerous schemes, mixed-case schemes, and control characters', () => {
    const unsafeInputs = [
      '//evil.example/phish',
      '/\\evil.example/phish',
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      '   javascript:void(0)',
      '\u0000javascript:alert(1)',
      '\tjavascript:alert(1)',
      '\njavascript:alert(1)',
      'java\tscript:alert(1)',
      'java\nscript:alert(1)',
      'https://example.com/\r\nfoo',
      'data:text/html,<script>alert(1)</script>',
      'DATA:text/html;base64,PHNjcmlwdD4=',
      'vbscript:msgbox(1)',
      'VbScRiPt:msgbox(1)',
      'file:///etc/passwd',
      'not-a-valid-url',
    ]

    for (const input of unsafeInputs) {
      assert.equal(
        sanitizeHref(input),
        undefined,
        `expected default sanitizeHref to reject ${JSON.stringify(input)}`
      )
      assert.equal(
        sanitizeHref(input, { allowMailto: true }),
        undefined,
        `expected allowMailto sanitizeHref to reject ${JSON.stringify(input)}`
      )
    }
  })

  it('returns undefined for nullish or blank strings', () => {
    assert.equal(sanitizeHref(null), undefined)
    assert.equal(sanitizeHref(undefined), undefined)
    assert.equal(sanitizeHref(''), undefined)
    assert.equal(sanitizeHref('   '), undefined)
  })
})

describe('Shared data helpers enforce URL protocol allowlist', () => {
  it('resolveNavigationItems preserves valid pagePath and http/https customUrl and omits unsafe customUrl', () => {
    const items = resolveNavigationItems([
      {
        id: 'nav-page',
        status: 'published',
        navigation: 'header',
        title: 'CFP',
        slug: ['cfp'],
        customUrl: '',
        order: 1,
      },
      {
        id: 'nav-ext',
        status: 'published',
        navigation: 'header',
        title: 'YouTube',
        slug: ['ignored'],
        customUrl: 'https://youtube.com/c/moscowjs',
        order: 2,
      },
      {
        id: 'nav-xss-js',
        status: 'published',
        navigation: 'header',
        title: 'Bad JS',
        slug: ['cfp'],
        customUrl: 'javascript:alert(1)',
        order: 3,
      },
      {
        id: 'nav-xss-data',
        status: 'published',
        navigation: 'header',
        title: 'Bad Data',
        slug: ['cfp'],
        customUrl: 'data:text/html,<svg onload=alert(1)>',
        order: 4,
      },
      {
        id: 'nav-xss-mailto',
        status: 'published',
        navigation: 'header',
        title: 'Bad Mailto',
        slug: ['cfp'],
        customUrl: 'mailto:team@moscowjs.org',
        order: 5,
      },
      {
        id: 'nav-xss-proto-rel',
        status: 'published',
        navigation: 'header',
        title: 'Bad Proto Rel',
        slug: ['cfp'],
        customUrl: '//evil.example',
        order: 6,
      },
    ])

    assert.deepEqual(items, [
      {
        id: 'nav-page',
        external: false,
        url: '/cfp/',
        title: 'CFP',
        order: 1,
      },
      {
        id: 'nav-ext',
        external: true,
        url: 'https://youtube.com/c/moscowjs',
        title: 'YouTube',
        order: 2,
      },
    ])
  })

  it('transformSpeakerContacts drops unsafe speaker.link and control-char contact values', () => {
    assert.deepEqual(
      transformSpeakerContacts({
        telegram: 'ivan_js',
        email: 'ivan@example.com',
        github: 'ivanjs',
        link: 'javascript:alert(1)',
      }),
      [
        {
          title: 'telegram',
          href: 'https://t.me/ivan_js',
          text: 't.me/ivan_js',
        },
        {
          title: 'email',
          href: 'mailto:ivan@example.com',
          text: 'ivan@example.com',
        },
        {
          title: 'github',
          href: 'https://github.com/ivanjs',
          text: '@ivanjs',
        },
      ]
    )

    assert.deepEqual(
      transformSpeakerContacts({
        link: 'data:text/html,<script>alert(1)</script>',
      }),
      []
    )

    assert.deepEqual(
      transformSpeakerContacts({
        link: 'mailto:ivan@example.com',
      }),
      []
    )

    assert.deepEqual(
      transformSpeakerContacts({
        email: 'ivan@example.com\ncc:evil@example.com',
        link: '//evil.example',
      }),
      []
    )
  })

  it('getEventVideoMeta rejects unsafe stream_link/video_link and falls back to safe video_link', () => {
    assert.deepEqual(
      getEventVideoMeta({
        status: 'подготовка',
        stream_link: 'javascript:alert(1)',
        video_link: '',
      }),
      {
        title: 'Трансляция',
        href: undefined,
        label: 'Скоро будет',
      }
    )

    assert.deepEqual(
      getEventVideoMeta({
        status: 'завершен',
        stream_link: 'vbscript:msgbox(1)',
        video_link: 'https://youtu.be/safe',
      }),
      {
        title: 'Запись',
        href: 'https://youtu.be/safe',
        label: 'Смотреть запись на YouTube',
      }
    )

    assert.deepEqual(
      getEventVideoMeta({
        status: 'завершен',
        video_link: 'mailto:team@moscowjs.org',
      }),
      {
        title: 'Запись',
        href: undefined,
        label: 'Скоро будет',
      }
    )
  })
})
