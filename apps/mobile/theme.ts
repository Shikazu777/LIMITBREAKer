import { createContext, useContext } from 'react'
export const accents: Record<string, string> = {
  E: '#479B65',
  D: '#39FF88',
  C: '#00E5DF',
  B: '#2979FF',
  A: '#AD46FF',
  S: '#FF652F',
  SS: '#FF204E',
  SSS: '#FFD700',
}
export const black = '#0B0B0E',
  white = '#FAFAFC',
  gray = '#9B9BA4',
  border = '#2B2B32',
  surface = '#15151A',
  track = '#26262C'
export const cyan = '#35B9F3'
export const hud = { accent: cyan, ink: cyan, tint: '#192C37', edge: '#34586B' }
export const semantic = [
  '#FDAE56',
  '#4BD8A2',
  '#6AA6FF',
  '#BA8CFF',
  '#55D8E3',
  '#FF8185',
  '#F1CF69',
  '#8793FF',
]
export function themeFor(rank?: string) {
  const accent = accents[rank ?? 'E'] ?? accents.E
  const rgb = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16))
  const ink =
    '#' +
    rgb
      .map((c) =>
        Math.round(c * 0.66 + 255 * 0.34)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  // Bright classes already have enough contrast on the dark canvas.
  return {
    accent,
    ink: ['D', 'C', 'S', 'SSS'].includes(rank ?? '') ? accent : ink,
    tint: accent + '1A',
    edge: accent + '70',
  }
}
export const Theme = createContext(themeFor())
export const useTheme = () => useContext(Theme)
// Each weight is registered separately so native clients never synthesize bold.
export const display = 'InterBold',
  body = 'InterRegular',
  mono = 'InterMedium',
  monoBold = 'InterSemiBold'

export const radius = {
  window: 13,
  card: 12,
  control: 10,
  chip: 22,
  badge: 4,
  pill: 999,
} as const
