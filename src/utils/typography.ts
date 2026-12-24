export const BASE_LINE_HEIGHT = 1.5

export const rhythm = (value: number = 1): string =>
  `${parseFloat((value * BASE_LINE_HEIGHT).toFixed(5))}rem`

export const sizes: { [K: string]: string } = {
  xxxs: rhythm(1.2),
  xxs: rhythm(1.5),
  xs: rhythm(2),
  s: rhythm(4),
  m: rhythm(6),
  l: rhythm(8),
  xl: rhythm(10),
  xxl: rhythm(12),
}

export const getSize = (size: string = 'xs') => sizes[size] || size
