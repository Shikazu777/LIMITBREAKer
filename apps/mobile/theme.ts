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
export const black = '#050A10',
  white = '#F3F4F9',
  gray = '#99B3C3',
  border = '#29475B',
  surface = '#0E1A25',
  track = '#223949'
export const cyan = '#47C9FB'
export const hud = { accent: cyan, ink: cyan, tint: '#17374B', edge: '#336D8B' }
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
export const display = 'RajdhaniBold',
  body = 'RajdhaniSemiBold',
  mono = 'JetBrainsMedium',
  monoBold = 'JetBrainsBold'

export const radius = {
  window: 6,
  card: 6,
  control: 6,
  chip: 6,
  badge: 4,
  pill: 999,
} as const
