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
export const black = '#08090D',
  white = '#F3F4F9',
  gray = '#A2A8B8',
  border = '#2B2E39',
  surface = '#111319',
  track = '#272A34'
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
  return { accent, ink, tint: accent + '1A', edge: accent + '70' }
}
export const Theme = createContext(themeFor())
export const useTheme = () => useContext(Theme)
export const display = 'Chakra',
  mono = 'Plex',
  wordmark = 'ChakraItalic'
