import type { Player, Signal } from '../../packages/rules.ts'
import { classes, stats, tasks } from '../../packages/rules.ts'
import type { State } from './game.ts'

export function checkpoint(p: Player, n: number) {
  return { xp: stats(p).xp, done: p.days.find((d) => d.n === n)?.done.slice() ?? [] }
}
// Every notice is tied to accepted state. A retry cannot issue a second award.
export function notify(state: State, action: string, before: ReturnType<typeof checkpoint>) {
  const { p, n, day, history, now, plan } = state
  if (action === 'replay') return
  if (action === 'read') {
    for (const notice of p.signals ?? []) notice.read = true
    return
  }
  const send = (key: string, title: string, detail: string, route: Signal['route']) => {
    p.signals ??= []
    if (p.signals.some((x) => x.key === key)) return
    p.signals.unshift({ key, title, detail, route, at: now, read: false })
    p.signals.length = Math.min(16, p.signals.length)
  }
  const dayKey = (p.paid ?? p.start) + '-' + n
  if (state.active && p.lastBrief !== dayKey) {
    p.lastBrief = dayKey
    send(
      'daily' + dayKey,
      'Daily quests available',
      plan.rest || day.recovery
        ? 'Today’s movement is adapted for recovery.'
        : 'Your next objective is ready.',
      'Quests',
    )
  }
  if (history[0] && p.lastAssessment !== history[0].at) {
    const latest = history[0]
    p.lastAssessment = latest.at
    const up = history[1] && classes.indexOf(latest.rank) > classes.indexOf(history[1].rank)
    send(
      'class' + latest.at,
      up ? 'Class promotion' : 'Assessment published',
      'Official class ' + latest.rank + (latest.listed ? ' · #' + latest.position : ''),
      'Assessment',
    )
  }
  const xp = state.stats.xp - before.xp
  const newTasks = day.done.filter((i) => !before.done.includes(i))
  const r = day.sessions.at(-1)
  if (action === 'battle') send('win' + now, 'Encounter cleared', 'Medal unlocked · +500 XP', 'Story')
  else if (action === 'rest')
    send('rest' + dayKey, 'Recovery logged', 'Your movement goals have been adapted.', 'Quests')
  else if (action === 'finish' && r?.verified)
    send(
      'set' + r.id,
      r.receipt?.record ? 'Personal record' : 'Session verified',
      r.exercise +
        ' · ' +
        r.count +
        '/' +
        r.target +
        (r.exercise === 'Plank' ? ' s' : ' reps') +
        (xp ? ' · +' + xp + ' XP' : ''),
      'Records',
    )
  else if (newTasks.length)
    send(
      'quest' + dayKey + '-' + newTasks[0],
      'Quest complete',
      tasks[newTasks[0]] + ' · +' + xp + ' XP',
      'Quests',
    )
  else if (['activate', 'deactivate'].includes(action))
    send('focus' + now, 'Rival updated', 'Your training progress is preserved.', 'Rivals')
  if (day.opportunities?.length && day.opportunities.every((q) => q.status === 'Earned'))
    send(
      'clear' + dayKey,
      'Daily quests cleared',
      'All quests complete. Take time to recover.',
      'Quests',
    )
  if (state.challenge.eligible)
    send(
      'sunday' + dayKey,
      'Sunday challenge available',
      'Review the stages and warm up first.',
      'Story',
    )
  const currentBattle = state.battles[state.week]
  if (currentBattle?.ready && !currentBattle.won)
    send(
      'ready' + (p.paid ?? p.start) + '-' + state.week,
      'Weekly boss ready',
      currentBattle.name + ' · ' + currentBattle.progress + '% ready for week ' + (state.week + 1),
      'Story',
    )
  if (Math.floor(before.xp / 250) < state.stats.level - 1)
    send(
      'level' + state.stats.level,
      'Level ' + state.stats.level + ' reached',
      '+' + xp + ' XP · View your progress',
      'Progress',
    )
}
