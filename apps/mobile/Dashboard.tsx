import {
  Check,
  ChevronRight,
  Dumbbell,
  Footprints,
  GlassWater,
  Leaf,
  Medal,
  Moon,
  NotebookPen,
  PersonStanding,
  Timer,
  Utensils,
} from 'lucide-react-native'
import React, { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, View, useWindowDimensions } from 'react-native'
import { classes, tasks } from '../../packages/rules'
import { walkReferenceMetres } from '../../packages/scoring'
import { NextSlot, Status, eta, money } from './Hud'
import { cyan } from './theme'
import {
  Bar,
  Btn,
  Card,
  Dot,
  Head,
  Item,
  Label,
  Note,
  T,
  Tap,
  Title,
  between,
  black,
  center,
  gray,
  line,
  row,
  usePageHeight,
  useTheme,
  white,
} from './ui'
// Three weeks per threat tier, with SSS held through the final encounter.
const threat = (week: number) => classes[Math.min(classes.length - 1, Math.floor(week / 3))]

import { MessageBox } from './Character'
import type { Props, State } from './client'
import { hours } from './device'
function Countdown({ s }: { s: State }) {
  const [elapsed, E] = useState(0)
  useEffect(() => {
    E(0)
    const start = Date.now()
    const timer = setInterval(() => E(Date.now() - start), 1000)
    return () => clearInterval(timer)
  }, [s.now])
  const now = new Date(s.now + elapsed),
    slots = hours(s.p.profile)
  if (!slots.length) return <Note>No slots set</Note>
  const next = new Date(now)
  next.setHours(slots.find((h) => h > now.getHours()) ?? slots[0] + 24, 0, 0, 0)
  const sec = Math.ceil((+next - +now) / 1000)
  return (
    <Label size={10} strong color={white}>
      {[Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
        .map((x) => String(x).padStart(2, '0'))
        .join(':')}
    </Label>
  )
}
const icons = [Dumbbell, Utensils, GlassWater, PersonStanding, Footprints, Leaf, Moon, NotebookPen]
function questRoute(i: number) {
  return ['Train', 'Meals', 'Water'][i] ?? tasks[i]
}
function details({ day, plan }: State) {
  return [
    plan.rest || day.recovery
      ? 'Recovery day'
      : plan.exercise +
        ' · ' +
        plan.targets[plan.exercise] +
        (plan.exercise === 'Plank' ? ' seconds' : ' reps'),
    day.meals.length + ' logged today',
    day.water / 1000 + ' / 2 L',
    'Gentle movement',
    'At your own pace',
    'Check in with your body',
    'Prepare for sleep',
    'Reflect on your day',
  ]
}
export function Home({ s, go }: Props) {
  const { day, plan, wallet } = s,
    v = s.battles[s.week],
    rest = plan.rest || day.recovery,
    cap = s.p.paid === null ? 34200 : 300000
  const small = useWindowDimensions().width < 370
  const page = usePageHeight(s.demo)
  const [expanded, expand] = useState(false)
  const rows = (['Push-up', 'Squat', 'Plank'] as const).map((ex) => {
    const valid = day.sessions.filter((x) => x.verified && x.exercise === ex),
      count = Math.max(0, ...valid.map((x) => x.count)),
      target = plan.targets[ex],
      xp = valid.reduce((sum, x) => sum + (x.receipt?.xp ?? 0), 0)
    return {
      name: ex === 'Plank' ? ex : ex + 's',
      label: 'Train ' + ex,
      route: rest ? 'Train' : 'Train/' + ex,
      done: count >= target,
      sub: rest
        ? 'Recovery day'
        : count +
          ' / ' +
          target +
          (ex === 'Plank' ? ' sec' : ' reps') +
          (count > target ? '  •  +' + (count - target) + ' extra' : ''),
      info: valid.length
        ? (xp ? '+' + xp + ' XP  •  ' : '') + 'Verified'
        : rest
          ? 'Rest'
          : plan.exercise === ex
            ? 'Today’s set'
            : 'Optional',
    }
  })
  rows.push({
    name: 'Walking',
    label: 'Take a Walk',
    route: 'Take a Walk',
    done: day.done.includes(4),
    sub:
      ((day.walkMetres ?? 0) / 1000).toFixed(1) +
      ' / ' +
      (walkReferenceMetres / 1000).toFixed(1) +
      ' km',
    info: day.done.includes(4) ? 'Logged' : 'Log walk',
  })
  return (
    <>
      <View style={{ minHeight: page, justifyContent: 'space-between', gap: 17 }}>
        <Status s={s} go={go} />
        <Tap label="Quest reminders" on={() => go('Reminders')}>
          <Card
            style={{
              gap: 6,
              paddingVertical: 15,
              minHeight: page * 0.211,
              justifyContent: 'space-between',
            }}
          >
            <Label strong>System readiness</Label>
            <Head size={27}>
              {v.progress}% {v.won ? 'Cleared' : v.ready ? 'Ready' : 'Prepared'}
            </Head>
            <T size={small ? 11 : 10} style={{ letterSpacing: -0.13 }} color={gray}>
              Threshold: {v.threshold}% required •{' '}
              {v.won
                ? 'Boss defeated'
                : v.available
                  ? 'Battle open'
                  : v.ready
                    ? 'Boss battle eligible'
                    : 'In progress'}{' '}
              • <NextSlot s={s} />
            </T>
            <View style={{ marginTop: 8 }}>
              <Bar large threshold={v.threshold} value={v.progress} />
            </View>
          </Card>
        </Tap>
        <View style={{ gap: 10 }}>
          <Tap label="All quests" on={() => go('Quests')} style={{ ...between }}>
            <View style={{ gap: 5 }}>
              <Label strong>Daily quests</Label>
              <T color={gray} size={12}>
                {rows.filter((x) => x.done).length} of {rows.length} complete
              </T>
            </View>
          </Tap>
          <Card style={{ padding: 0, gap: 0 }}>
            {rows
              .filter((_, i) => expanded || i !== (plan.exercise === 'Plank' ? 1 : 2))
              .map((r, i) => (
                <Tap
                  key={r.label}
                  label={r.label}
                  on={() => go(r.route)}
                  style={{
                    ...row,
                    ...(i ? line : {}),
                    minHeight: Math.max(57, page * 0.105),
                    paddingVertical: 10,
                    paddingHorizontal: 13,
                    gap: 11,
                  }}
                >
                  <View
                    style={{
                      ...center,
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      borderWidth: 1.5,
                      borderColor: r.done ? cyan : gray,
                      backgroundColor: r.done ? cyan : 'transparent',
                    }}
                  >
                    {r.done && <Check size={13} strokeWidth={3} color={black} />}
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <T bold size={14}>
                      {r.name}
                    </T>
                    <T color={gray} size={12}>
                      {r.sub}
                    </T>
                  </View>
                  <T size={11.5} color={gray} style={{ maxWidth: '42%', textAlign: 'right' }}>
                    {r.info}
                  </T>
                </Tap>
              ))}
          </Card>
        </View>
        <View style={{ ...row, alignItems: 'stretch', gap: 12 }}>
          {[
            [
              'Boss',
              v.name +
                (v.won
                  ? ' cleared'
                  : v.available
                    ? ' ready'
                    : v.remainingHours
                      ? ' in ' +
                        (v.remainingHours >= 24
                          ? Math.floor(v.remainingHours / 24) + 'd'
                          : eta(v.remainingHours))
                      : ''),
              'Threat Tier ' + threat(s.week) + ' • ' + v.progress + '% prepped',
              'Story',
              'Weekly boss',
            ],
            [
              'Cashback',
              money(wallet.earned),
              'Goal: ' + money(cap) + ' (' + Math.floor((100 * wallet.earned) / cap) + '%)',
              'Rewards',
              'Cashback',
            ],
          ].map(([title, value, sub, route, label]) => (
            <Tap key={title} label={label} on={() => go(route)} style={{ flex: 1 }}>
              <Card style={{ flex: 1, gap: 6, padding: small ? 10 : 13 }}>
                <Label strong>{title}</Label>
                <Head size={small ? 15 : 17}>{value}</Head>
                <T color={gray} size={10} style={{ letterSpacing: -0.12 }}>
                  {sub}
                </T>
              </Card>
            </Tap>
          ))}
        </View>
      </View>
      <Tap style={between} on={() => expand(!expanded)} expanded={expanded}>
        <T color={cyan} size={14}>
          {expanded ? 'Show summary' : 'Show all four quests'}
        </T>
        <ChevronRight
          size={16}
          color={cyan}
          style={{ transform: [{ rotate: expanded ? '-90deg' : '90deg' }] }}
        />
      </Tap>
      <Tap label="Nutrition" style={{ ...between, ...line }} on={() => go('Meals')}>
        <View style={row}>
          <Utensils color={cyan} size={17} />
          <T bold size={14}>
            Nutrition
          </T>
        </View>
        <View style={row}>
          <Note>{day.meals.length} meals</Note>
          <ChevronRight color={gray} size={16} />
        </View>
      </Tap>
    </>
  )
}
export function Quests({ s, go }: Props) {
  const { ink } = useTheme(),
    { day } = s
  const descriptions = details(s)
  return (
    <>
      <View style={between}>
        <Head size={23}>Today’s Quests</Head>
        <Label size={12} color={ink}>
          {day.done.length} / 8
        </Label>
      </View>
      <Bar value={(day.done.length / 8) * 100} />
      <Card style={{ gap: 0, paddingVertical: 3 }}>
        {tasks.map((name, i) => {
          const Icon = icons[i]
          return (
            <Item
              key={name}
              name={name}
              icon={<Icon color={gray} size={16} />}
              sub={day.done.includes(i) ? 'Complete' : descriptions[i]}
              done={day.done.includes(i)}
              on={() => go(questRoute(i))}
            />
          )
        })}
      </Card>
      <Tap style={between} on={() => go('Reminders')}>
        <View style={row}>
          <Timer size={16} color={ink} />
          <T size={14}>Reminder slots</T>
        </View>
        <Countdown s={s} />
      </Tap>
    </>
  )
}
function Victory() {
  const { ink } = useTheme()
  const scale = useRef(new Animated.Value(1)).current
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!reduced) {
        scale.setValue(0.55)
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()
      }
    })
  }, [])
  return (
    <Animated.View style={{ ...center, gap: 12, paddingVertical: 14, transform: [{ scale }] }}>
      <Medal size={50} color="#ffcf74" />
      <Title>Victory · Medal unlocked</Title>
      <T color={ink}>+500 XP · ₹30 simulated</T>
    </Animated.View>
  )
}
export function Story({ s, save }: Props) {
  const [index, set] = useState(s.week),
    [expanded, expand] = useState(false)
  const page = usePageHeight(s.demo)
  const v = s.battles[index],
    margins = s.stats.attributes.map((n, i) => n - v.enemy[i]),
    best = margins.indexOf(Math.max(...margins))
  return (
    <>
      <View style={{ minHeight: page, gap: 17, justifyContent: 'space-between' }}>
        <Head size={29}>Weekly Boss</Head>
        <Card style={{ gap: 6, paddingVertical: 17 }}>
          <Head size={19}>{v.name}</Head>
          <Note>
            Threat Tier {threat(index)} •{' '}
            {v.won
              ? 'Defeated'
              : v.available
                ? 'Battle open'
                : v.remainingHours
                  ? 'Arrives in ' + eta(v.remainingHours)
                  : 'Closed'}
          </Note>
          <Head size={16} style={{ marginTop: 15 }}>
            {v.progress}% Readiness
          </Head>
          <Note>
            ({v.threshold}% required) • {v.won ? 'Victory' : v.ready ? 'Ready' : 'Preparing'}
          </Note>
          <View style={{ marginTop: 7 }}>
            <Bar large value={v.progress} threshold={v.threshold} />
          </View>
        </Card>
        <Label strong>You vs Boss</Label>
        <Card style={{ gap: 0, paddingVertical: 5, marginTop: -6 }}>
          {['Stat', 'Strength', 'Endurance', 'Mobility', 'Discipline', 'Recovery'].map((name, i) => (
            <View
              key={name}
              style={{ ...row, ...(i ? line : {}), minHeight: Math.max(32, page * 0.061) }}
            >
              <T size={14} bold={!i} color={i ? white : gray} style={{ flex: 1 }}>
                {name}
              </T>
              <View style={{ ...row, width: '22%', justifyContent: 'flex-end' }}>
                {i - 1 === best && margins[best] > 0 && <Dot size={7} />}
                <T bold size={14}>
                  {i ? s.stats.attributes[i - 1] : 'You'}
                </T>
              </View>
              <T size={14} bold={!i} color={gray} style={{ width: '23%', textAlign: 'right' }}>
                {i ? v.enemy[i - 1] : 'Boss'}
              </T>
            </View>
          ))}
        </Card>
        {v.won ? (
          <>
            <Victory />
            {s.companion.recent[0]?.key.startsWith('win') && <MessageBox s={s} />}
          </>
        ) : (
          <Btn lightText disabled={!v.available} on={() => save('battle', { week: index })}>
            {v.available && !v.ready ? 'Rematch' : 'Start Battle'}
          </Btn>
        )}
      </View>
      <View style={{ ...between, marginVertical: -9 }}>
        <Tap on={() => set(index - 1)} disabled={!index}>
          <Label>‹ Prev</Label>
        </Tap>
        <Tap label="Weekly goals" on={() => expand(!expanded)} expanded={expanded}>
          <Label color={cyan}>
            Week {index + 1} goals {expanded ? '−' : '+'}
          </Label>
        </Tap>
        <Tap on={() => set(index + 1)} disabled={index === s.week}>
          <Label>Next ›</Label>
        </Tap>
      </View>
      {expanded && (
        <>
          <Note>
            {v.arc} • {v.length} days • {v.completion}% goals complete
          </Note>
          {v.breakdown.map((f) => (
            <View key={f.name} style={between}>
              <T size={14}>{f.name}</T>
              <Label>
                {f.points} / {f.max}
              </Label>
            </View>
          ))}
          {v.goals.map((n, i) => (
            <View key={i} style={between}>
              <Note>{['Training or adapted rest', 'Meal', 'Review', 'Recovery'][i]}</Note>
              <Label>
                {n} / {v.length}
              </Label>
            </View>
          ))}
          <Note>
            Enemy stats freeze at entry. Meet both thresholds by the end of the week or use a later
            successful week for one rematch. Adapted rest counts as practice.
          </Note>
          <Note>Victory earns a medal, 500 XP and ₹30 simulated credit.</Note>
        </>
      )}
    </>
  )
}
