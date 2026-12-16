import React, { useState, useEffect, useRef } from 'react'
import { View, Animated, AccessibilityInfo } from 'react-native'
import {
  Medal,
  ChevronRight,
  Dumbbell,
  Utensils,
  GlassWater,
  PersonStanding,
  Footprints,
  Leaf,
  Moon,
  NotebookPen,
  Timer,
} from 'lucide-react-native'
import {
  T,
  Note,
  Label,
  Head,
  Card,
  Tap,
  Bar,
  Item,
  Btn,
  RankBadge,
  Window,
  Title,
  row,
  between,
  center,
  line,
  white,
  border,
  gray,
  useTheme,
} from './ui'
import { tasks, calendar } from '../../packages/rules'
import { readinessThreshold, walkReferenceMetres } from '../../packages/scoring'
import { surface } from './theme'

import Svg, { Circle, Line } from 'react-native-svg'
import { MessageBox } from './Character'
import { hours } from './device'
import type { Props, State } from './client'
function Countdown({ s }: { s: State }) {
  const { ink } = useTheme()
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
    <Label size={15} color={ink}>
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
function QuestDial({ done }: { done: number }) {
  const { ink, accent } = useTheme()
  const percent = (done / 8) * 100
  return (
    <View style={{ ...center, width: 100, height: 100 }}>
      <Svg width={100} height={100} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Circle cx={50} cy={50} r={42} stroke="#242A35" strokeWidth={5} fill="none" />
        {done > 0 && (
          <Circle
            cx={50}
            cy={50}
            r={42}
            stroke={accent}
            strokeWidth={5}
            fill="none"
            strokeDasharray={[(Math.PI * 84 * done) / 8, 264]}
            transform="rotate(-90 50 50)"
          />
        )}
        {Array.from({ length: 40 }, (_, i) => (
          <Line
            key={i}
            x1={50}
            x2={50}
            y1={i === 30 ? 1 : 2}
            y2={i === 30 ? 12 : 4}
            stroke={i === 30 ? ink : '#49556A'}
            strokeWidth={i === 30 ? 2 : 1}
            transform={'rotate(' + i * 9 + ' 50 50)'}
          />
        ))}
      </Svg>
      <Head size={24} color={percent >= readinessThreshold ? ink : white}>
        {Math.round(percent)}%
      </Head>
      <Label size={10}>{done} / 8</Label>
    </View>
  )
}
export function Home({ s, go }: Props) {
  const { day, plan, p, stats } = s
  const { ink, tint, edge } = useTheme()
  const rest = plan.rest || day.recovery,
    own = s.history[0],
    fight = s.battles[s.week]
  const earned = s.wallet.entries
    .filter(
      (x) => x.source === 'Budget' && calendar(x.at, p.profile.zone) === calendar(s.now, p.profile.zone),
    )
    .reduce((v, x) => v + x.amount, 0)
  const tasksLeft = tasks.findIndex((_, i) => !day.done.includes(i))
  const amount = (n: number) => '₹' + (n / 100).toLocaleString('en-IN')
  return (
    <>
      <View style={{ ...between, paddingVertical: 4, flexWrap: 'wrap' }}>
        <Tap label="Global rank" style={{ ...row, flex: 1 }} on={() => go('Rank')}>
          <RankBadge rank={own?.rank ?? '–'} size={55} />
          <View style={{ gap: 3, flex: 1 }}>
            <Head size={17}>
              {own ? own.rank + '-CLASS' : 'UNPLACED'}
              {own?.listed ? '  •  #' + own.position : ''}
            </Head>
            <Label>
              {p.profile.name} · Day {s.n}
            </Label>
          </View>
        </Tap>
        <Tap label="Open progression" on={() => go('Progress')} style={{ width: '36%', gap: 5 }}>
          <View style={between}>
            <Label color={ink}>LV {stats.level}</Label>
            <Label size={9}>XP</Label>
          </View>
          <Bar value={(stats.xp % 250) / 2.5} />
          <Label size={10} style={{ textAlign: 'right' }}>
            {stats.xp % 250} / 250
          </Label>
        </Tap>
      </View>
      <Window
        title="Daily quest"
        aside={
          <Tap label="All quests" on={() => go('Quests')} style={{ ...row, gap: 2, marginVertical: -9 }}>
            <Label>All quests</Label>
            <ChevronRight color={ink} size={15} />
          </Tap>
        }
      >
        <View style={{ ...row, gap: 15, paddingVertical: 4 }}>
          <QuestDial done={day.done.length} />
          <View style={{ flex: 1, gap: 6 }}>
            <Label color={ink}>
              {(day.done.length * 100) / tasks.length >= readinessThreshold
                ? 'Threshold reached'
                : readinessThreshold + '% threshold'}
            </Label>
            <Head size={22}>
              {tasksLeft < 0
                ? 'Day cleared'
                : tasksLeft === 0 && rest
                  ? 'Recovery day'
                  : tasks[tasksLeft]}
            </Head>
            <Note>
              {tasksLeft === -1
                ? 'All eight quests complete.'
                : tasksLeft === 0 && !rest
                  ? 'Choose one movement.'
                  : details(s)[tasksLeft]}
            </Note>
          </View>
        </View>
        <View>
          {(['Push-up', 'Squat', 'Plank'] as const).map((ex) => {
            const valid = day.sessions.filter((x) => x.exercise === ex && x.verified)
            const count = Math.max(0, ...valid.map((v) => v.count))
            const target = plan.targets[ex],
              unit = ex === 'Plank' ? 's' : ''
            return (
              <Tap
                key={ex}
                label={'Train ' + ex}
                on={() => go(rest ? 'Train' : 'Train/' + ex)}
                style={{ ...row, ...line }}
              >
                <View style={{ flex: 1 }}>
                  <Label color={ex === plan.exercise && !rest ? ink : white} size={12}>
                    {ex === 'Plank' ? ex : ex + 's'}
                  </Label>
                </View>
                {valid.length > 0 ? (
                  <Label color={ink}>[ CV ]</Label>
                ) : !rest && ex === plan.exercise ? (
                  <Label color={ink}>Today</Label>
                ) : null}
                <Label color={count >= target ? ink : gray} size={13}>
                  {rest && !count ? 'Rest' : count + unit + ' / ' + target + unit}
                </Label>
                <ChevronRight size={14} color={gray} />
              </Tap>
            )
          })}
          <Tap on={() => go('Take a Walk')} style={{ ...between, ...line }}>
            <Label color={white} size={12}>
              Walk
            </Label>
            <View style={row}>
              <Label size={12} color={day.done.includes(4) ? ink : gray}>
                {day.recovery
                  ? 'Adapted'
                  : ((day.walkMetres ?? 0) / 1000).toFixed(1) +
                    ' / ' +
                    (walkReferenceMetres / 1000).toFixed(1) +
                    ' km'}
              </Label>
              <ChevronRight color={gray} size={14} />
            </View>
          </Tap>
        </View>
        <Btn on={() => go(tasksLeft < 0 ? 'Progress' : questRoute(tasksLeft))}>
          {tasksLeft < 0
            ? '[ VIEW STATS ]'
            : tasksLeft === 0
              ? rest
                ? '[ RECOVERY ]'
                : '[ START TRAINING ]'
              : '[ OPEN QUEST ]'}
        </Btn>
      </Window>
      <Tap style={{ ...between, paddingHorizontal: 4 }} on={() => go('Reminders')}>
        <View style={row}>
          <Timer size={16} color={ink} />
          <Label>Next hourly quest</Label>
        </View>
        <Countdown s={s} />
      </Tap>
      <View style={row}>
        {['Weekly boss', 'Cashback'].map((name, i) => (
          <Tap
            key={name}
            on={() => go(i ? 'Rewards' : 'Story')}
            style={{
              flex: 1,
              paddingHorizontal: 10,
              paddingVertical: 10,
              minHeight: 84,
              gap: 5,
              backgroundColor: i ? surface : tint,
              borderColor: i ? border : edge,
              borderWidth: 1,
              borderRadius: 12,
            }}
          >
            <View style={between}>
              <Label size={10}>{i ? 'Cashback · Sim' : name}</Label>
              <ChevronRight size={15} color={gray} />
            </View>
            <Head size={18} color={i ? white : ink}>
              {i ? '+' + amount(earned) + ' / ' + amount(s.wallet.earned) : fight.progress + '% ready'}
            </Head>
            <Label size={9}>
              {i ? 'Today / total' : 'Week ' + (s.week + 1) + ' · ' + fight.threshold + '% goal'}
            </Label>
          </Tap>
        ))}
      </View>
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
  const { ink } = useTheme()
  const [index, set] = useState(s.week)
  const v = s.battles[index],
    left = index * 7 + v.length - s.n
  const available = v.available
  const [expanded, expand] = useState(false)
  return (
    <>
      <View style={between}>
        <Tap on={() => set(index - 1)} disabled={!index}>
          <Label>‹ Prev</Label>
        </Tap>
        <Label color={ink}>
          Week {index + 1} · {v.arc}
        </Label>
        <Tap on={() => set(index + 1)} disabled={index === s.week}>
          <Label>Next ›</Label>
        </Tap>
      </View>
      <Window
        title={v.won ? 'Cleared' : 'Weekly boss'}
        aside={<Label>{left < 0 ? 'Closed week' : left + 1 + ' days incl. today'}</Label>}
      >
        <View style={between}>
          <Head size={24} style={{ flex: 1 }}>
            {v.name}
          </Head>
          <Head color={ink} size={26}>
            {v.progress}%
          </Head>
        </View>
        <Bar large value={v.progress} />
        {v.breakdown.map((f) => (
          <View key={f.name} style={between}>
            <T size={14}>{f.name}</T>
            <Label color={ink} size={12}>
              {f.points} / {f.max}
            </Label>
          </View>
        ))}
        <Note>
          Reach {v.threshold}% in both readiness and weekly completion ({v.completion}%). Rest counts
          toward practice.
        </Note>
        <Tap on={() => expand(!expanded)} expanded={expanded} style={{ ...between, ...line }}>
          <Label color={ink}>Weekly goals</Label>
          <Label>{expanded ? '−' : '+'}</Label>
        </Tap>
        {expanded && (
          <>
            {v.goals.map((n, i) => (
              <View key={i} style={between}>
                <Note>{['Training or adapted rest', 'Meal', 'Review', 'Recovery'][i]}</Note>
                <Label>
                  {n} / {v.length}
                </Label>
              </View>
            ))}
            <Note>
              Practice uses your best verified fraction of one target each day. Adapted rest earns full
              practice credit.
            </Note>
          </>
        )}
      </Window>
      <Window title="Attribute match" aside={<Label>Boss / You</Label>}>
        {['Strength', 'Endurance', 'Mobility', 'Discipline', 'Recovery'].map((name, i) => {
          const them = v.enemy[i],
            you = s.stats.attributes[i],
            max = Math.max(you, them, 1)
          return (
            <View key={name} style={row}>
              <T size={13} style={{ width: 80 }}>
                {name}
              </T>
              <View style={{ flex: 1, gap: 3 }}>
                <Bar height={3} color={gray} value={(100 * them) / max} />
                <Bar height={3} value={(100 * you) / max} />
              </View>
              <Label>
                {them} / {you}
              </Label>
            </View>
          )
        })}
        <Note>Boss stats are frozen at entry. Win a medal, 500 XP and ₹30 simulated credit.</Note>
      </Window>
      {v.won ? (
        <>
          <Victory />
          {s.companion.recent[0]?.key.startsWith('win') && <MessageBox s={s} />}
        </>
      ) : (
        <>
          <Btn disabled={!available} on={() => save('battle', { week: index })}>
            {available && !v.ready ? '[ REMATCH ]' : '[ ENGAGE ]'}
          </Btn>
          <Note>
            {left >= 0
              ? 'Engage after the last day of this week.'
              : !available
                ? 'A later successful week unlocks one rematch.'
                : !v.ready
                  ? 'Use one later successful week for this rematch.'
                  : 'Preparation complete. No extra exercise required.'}
          </Note>
        </>
      )}
    </>
  )
}
