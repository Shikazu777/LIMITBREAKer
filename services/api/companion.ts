import {
  focusFor,
  defaultCompanion,
  frequencies,
  intensities,
  type Companion,
} from '../../packages/characters.ts'
import { classes, sessions } from '../../packages/rules.ts'
import type { State, Body } from './game.ts'
import { guard, type Store } from './store.ts'
export function readCompanion(s: Store, id: string): Companion {
  const row = s.one('SELECT settings FROM companions WHERE uid=?', id)
  if (!row) return defaultCompanion()
  const saved = JSON.parse(row.settings)
  if ('rival' in saved) return saved
  // Legacy preset indexes do not identify a user-selected rival.
  const current = { ...defaultCompanion(), intensity: saved.intensity, frequency: saved.frequency }
  s.run('UPDATE companions SET settings=? WHERE uid=?', JSON.stringify(current), id)
  return current
}
export function context(v: State) {
  const { p, day, plan, estimate, battles, week, n, history, stats } = v
  const records = sessions([...p.trialDays, ...p.days])
  const r = records.at(-1)
  const same = records.filter((x) => x.exercise === r?.exercise)
  const prior = p.days.filter((d) => d.n < n).at(-1)
  const active = new Set(p.days.filter((d) => d.done.includes(0)).map((d) => d.n))
  let streak = 0
  while (active.has(n - streak)) streak++
  return {
    goal: p.profile.goal,
    exercise: plan.exercise,
    target: plan.targets[plan.exercise],
    recent: r,
    record: r?.receipt?.record,
    first: records.length === 1,
    trend: same.slice(-3).map((x) => x.count),
    missedQuests: n > 1 ? 8 - (p.days.find((x) => x.n === n - 1)?.done.length ?? 0) : 0,
    growth: stats.skills.filter((a) => a.recent > 0).map((a) => a.name),
    consistency: estimate.consistency,
    missed: n > 1 && !active.has(n - 1),
    returned: n > 2 && (!prior || n - prior.n > 1),
    recovery: day.done.includes(5),
    streak,
    rank: history[0]?.rank,
    promoted: history.length > 1 && classes.indexOf(history[0].rank) > classes.indexOf(history[1].rank),
    previous: battles[week - 1],
    readiness: battles[week].progress,
    plateau: same.length >= 3 && same.slice(-3).every((x) => x.count === r?.count),
    rest:
      day.recovery ||
      plan.rest ||
      day.review === 'Tired' ||
      day.sessions.some((r) => r.effort === 'Pain' || r.effort === 'Hard'),
  }
}
function event(v: State, action: string, b: Body, mode: string, rotation: number) {
  const c = context(v),
    r = c.recent,
    d = v.n,
    tag = (v.p.paid ?? v.p.start) + '-' + d
  const check = action === 'checkin' || action === 'companion'
  if (action === 'replay' || action === 'rival' || action === 'read') return
  if (c.rest)
    return {
      key: 'rest' + tag,
      body: 'Recovery comes first. If you feel pain, stop and seek qualified advice.',
      rest: true,
    }
  if (action === 'battle')
    return {
      key: 'win' + v.p.paid + '-' + b.week,
      body: v.battles[b.week].name + ' defeated. Your preparation earned this medal.',
    }
  if (!check && action !== 'finish' && action !== 'state' && v.day.done.length === 8)
    return { key: 'full' + tag, body: 'All eight quests are complete. Let today’s work settle.' }
  if (action === 'finish' && r && v.day.sessions.at(-1)?.id === r.id) {
    const headline = [
      v.day.done.length === 8 ? 'All eight quests are complete.' : '',
      c.first ? 'First verified session.' : '',
      c.record ? 'Personal record.' : '',
      r.count > r.target ? 'Target exceeded.' : '',
      c.returned ? 'Welcome back.' : '',
      c.plateau ? 'Three steady results. Keep the same pace.' : '',
      c.streak >= 3 ? c.streak + ' days on plan.' : '',
    ]
      .filter(Boolean)
      .join(' ')
    if (mode === 'Milestones' && !headline) return
    return {
      key: r.id,
      body:
        headline +
        ' ' +
        r.exercise +
        ' · ' +
        r.count +
        '/' +
        r.target +
        (r.exercise === 'Plank' ? ' seconds.' : ' reps.') +
        ' ' +
        (r.receipt?.gains.map((g) => g.name + ' +' + g.amount).join(' · ') || 'Session recorded.'),
    }
  }
  if (c.promoted && action === 'state' && v.now - v.history[0].at < 86400000)
    return {
      key: 'promotion' + v.history[0].at,
      body: 'Your official class rose to ' + c.rank + '. Take a moment to recognise that.',
    }
  if (c.recovery && action === 'quest' && b.index === 5)
    return {
      key: 'recovery' + tag,
      body: 'Recovery logged. Give yourself time to recharge.',
      rest: true,
    }
  if (action === 'state' && c.previous && !c.previous.ready && !c.previous.won)
    return {
      key: 'deferred' + v.p.paid + '-' + c.previous.week,
      body: 'Your last encounter is deferred. A later steady week can unlock a rematch.',
    }
  if (mode === 'Regular' && action === 'state' && v.active && !v.day.done.includes(0) && c.missed)
    return {
      key: 'miss' + tag,
      body: 'Yesterday’s movement quest was missed. Start fresh without making up missed reps.',
    }
  if (check) {
    const facts = [
      c.readiness + '% prepared for this week’s encounter.',
      c.consistency + '% provisional training consistency.',
      c.growth.length
        ? 'This period’s progress includes ' + c.growth.join(', ') + '.'
        : 'Your next check-in can be as simple as a daily review.',
      c.recent
        ? 'Last verified ' +
          c.recent.exercise.toLowerCase() +
          ' set · ' +
          c.recent.count +
          '/' +
          c.recent.target +
          (c.recent.exercise === 'Plank' ? ' seconds.' : ' reps.') +
          (c.plateau ? ' The last three sets were steady. No need to push harder.' : '')
        : 'Your first session can wait until you feel ready.',
      c.recovery
        ? 'Recovery logged. Leave time for rest today.'
        : 'How are you feeling? Switch to adapted rest if you need it.',
      c.rank
        ? 'You hold class ' + c.rank + '. Your next assessment is on the 13th.'
        : 'Your first official class needs seven programme days and three verified training days.',
    ]
    return { key: 'check' + v.now, body: facts[b.variant ?? rotation % facts.length] }
  }
}
export function companion(s: Store, id: string, v: State, action: string, b: Body) {
  let pref = readCompanion(s, id)
  if (action === 'rival') {
    guard(b.rival === null || focusFor(b.rival), 'Select a valid training focus.')
    pref = { ...pref, rival: b.rival, recent: pref.rival === b.rival ? pref.recent : [] }
  }
  if (action === 'companion') {
    guard(intensities.includes(b.intensity) && frequencies.includes(b.frequency))
    pref = {
      ...pref,
      frequency: b.frequency,
      intensity: b.intensity,
      recent: b.frequency === 'Off' ? [] : pref.recent,
    }
  }
  if (action === 'checkin') guard(pref.frequency !== 'Off', 'Enable companion messages first.')
  const rotation = (pref.recent[0]?.sequence ?? 0) + 1
  const e = pref.frequency !== 'Off' ? event(v, action, b, pref.frequency, rotation) : undefined
  if (
    e &&
    (!pref.recent.some((x) => x.key === e.key) || action === 'checkin' || action === 'companion')
  ) {
    const focus = focusFor(pref.rival)
    const prompts = e.rest
      ? [
          'Rest is part of training.',
          'Give yourself time.',
          'Pause for today.',
          'Check how you feel.',
          'It’s okay to stop.',
          'Take a break.',
        ]
      : pref.intensity === 'Strict'
        ? [
            'Stay precise.',
            'Hold the standard.',
            'Check your form.',
            'Respect your limits.',
            'Keep the plan simple.',
            'Control comes first.',
          ]
        : pref.intensity === 'Supportive'
          ? [
              'Take your time.',
              'Small steps count.',
              'Give yourself credit.',
              'Find a comfortable rhythm.',
              'You set the pace.',
              'Leave room for rest.',
            ]
          : [
              '',
              'Keep a steady pace.',
              'One step at a time.',
              'Focus on consistency.',
              'Take a moment to reflect.',
              'Keep it sustainable.',
            ]
    const variants = prompts.map((_, i) => {
      const j = (rotation - 1 + i) % prompts.length
      const tip =
        !e.rest && focus && action === 'finish' && v.day.sessions.at(-1)?.exercise === focus.exercise
          ? focus.cue
          : ''
      return [!e.rest && focus && j % 2 === 0 ? focus.opening : prompts[j], e.body.trim(), tip]
        .filter(Boolean)
        .join(' ')
    })
    const text = variants.find((t) => !pref.recent.some((m) => m.text === t)) ?? variants[0]
    pref.recent = [
      {
        sequence: rotation,
        key: e.key,
        at: v.now,
        text,
        source: action === 'checkin' && b.variant !== undefined ? 'Local AI' : 'Local rules',
      },
      ...pref.recent,
    ].slice(0, 5)
  }
  if (action === 'companion' || action === 'rival' || e)
    s.run('INSERT OR REPLACE INTO companions(uid,settings) VALUES(?,?)', id, JSON.stringify(pref))
  return pref
}
