import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { compatible, levels, muscles } from '../../packages/rivalry.ts'
import { methods } from '../../packages/programme.ts'
import { library } from '../../packages/library.ts'
import { type Player } from '../../packages/rules.ts'
import { guard } from './store.ts'
const short = z.string().trim().min(1).max(160)
const draft = z.object({
  name: short.max(32),
  bio: short,
  archetype: short,
  philosophy: short,
  personality: short,
  method: z.enum(methods),
  preferred: short,
  difficulty: z.enum(levels),
  primary: z.array(z.enum(muscles)).min(1).max(16),
  secondary: z.array(z.enum(muscles)).max(16),
  portrait: z
    .string()
    .max(180000)
    .regex(/^\/9j\/[A-Za-z0-9+/]+=*$/)
    .optional(),
})
export function manage(p: Player, n: number, action: string, b: Record<string, any>) {
  const active = (p.activeRivals ??= [])
  if (action === 'createRival') {
    const r = draft.safeParse(b)
    guard(r.success, 'Complete all rival fields and choose a primary muscle.')
    guard((p.custom?.length ?? 0) < 10 && library.some((x) => x.name === r.data.preferred))
    const data = r.data
    guard(!data.primary.some((x) => data.secondary.includes(x)))
    const legs = data.primary.some((x) => muscles.indexOf(x) >= 12)
    const press = data.primary.some((x) => muscles.indexOf(x) < 7)
    ;(p.custom ??= []).push({
      ...data,
      id: randomUUID(),
      exercise: legs ? 'Squat' : press ? 'Push-up' : 'Plank',
    })
  } else if (action === 'activate') {
    const reason = compatible(p, n, b.id)
    guard(!reason, reason)
    guard(!active.length || b.confirm === true, 'Confirm the additional training load.')
    active.push(b.id)
  } else {
    guard(active.includes(b.id))
    p.activeRivals = active.filter((x) => x !== b.id)
  }
}
