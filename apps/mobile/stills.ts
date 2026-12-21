import type { Focus } from '../../packages/characters'

// Four illustrations adapted from the supplied Rivals design. These are not episode stills.
export const illustrated: Partial<Record<Focus['id'], number>> = {
  drive: 0,
  brace: 1,
  balance: 2,
  posture: 3,
}
export const sheet = require('./assets/portraits.png')
type Still = { source: number; series: string; episode: string }
export const stills: Partial<Record<Focus['id'], Still>> = {}
