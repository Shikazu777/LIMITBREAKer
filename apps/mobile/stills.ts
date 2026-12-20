import type { Focus } from '../../packages/characters'

// Built-in rivals accept only user-supplied, verified original anime stills.
// Record the series and episode with each static Metro asset. No fallback art.
type Still = { source: number; series: string; episode: string }
export const stills: Partial<Record<Focus['id'], Still>> = {}
