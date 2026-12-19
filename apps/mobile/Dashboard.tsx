import { Status } from './Hud'
import { glow } from './Glass'
import { cyan } from './theme'
import { Frame } from './ui'
import { useWindowDimensions } from 'react-native'
import React, { useState, useEffect, useRef } from 'react'
import { View, Animated, AccessibilityInfo } from 'react-native'
import {
  Medal,
  Check,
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
import { tasks } from '../../packages/rules'
import { walkReferenceMetres } from '../../packages/scoring'
import { monoBold } from './theme'

import Svg, { Circle } from 'react-native-svg'
import { MessageBox } from './Character'
import { hours } from './device'
import type { Props, State } from './client'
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
function Gauge({ value }: { value: number }) {
  const size = useWindowDimensions().width < 370 ? 96 : 134
  return (
    <View style={{ ...center, width: size, height: size }}>
      <Svg viewBox="0 0 140 140" width={size} height={size} style={{ position: 'absolute' }}>
        {[68, 59, 49].map((r, i) => {
          const dash = 2 * Math.PI * r
          return (
            <React.Fragment key={r}>
              <Circle cx={70} cy={70} r={r} fill="none" stroke="#223b4d" strokeWidth={i === 1 ? 9 : 2} />
              {value > 0 && (
                <Circle
                  cx={70}
                  cy={70}
                  r={r}
                  fill="none"
                  stroke={i === 2 ? '#2e85b0' : cyan}
                  strokeWidth={i === 1 ? 9 : 2}
                  strokeDasharray={[(dash * value) / 100, dash]}
                  transform="rotate(-90 70 70)"
                />
              )}
            </React.Fragment>
          )
        })}
      </Svg>
      <T size={size * 0.235} color={cyan} style={{ fontFamily: monoBold, ...glow }}>
        {value}%
      </T>
    </View>
  )
}
function QuestRow({
  name,
  count,
  target,
  verified = false,
  rest = false,
  walk = false,
  done,
  on,
  label,
  today = false,
}: {
  name: string
  count: number
  target: number
  verified?: boolean
  rest?: boolean
  walk?: boolean
  done: boolean
  on: () => void
  label: string
  today?: boolean
}) {
  const small = useWindowDimensions().width < 370,
    hold = name === 'Plank'
  const extra = count - target,
    pct = Math.min(100, Math.floor((100 * count) / target))
  const value = walk
    ? (count / 1000).toFixed(1) + ' / ' + (target / 1000).toFixed(1) + ' km'
    : hold
      ? count + 's / ' + target + 's'
      : count + ' / ' + target + ' REPS'
  return (
    <Tap
      label={label}
      on={on}
      style={{
        ...row,
        minHeight: 44,
        gap: 8,
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderWidth: 1.3,
        borderRadius: 6,
        borderColor: done ? '#346d8c' : border,
        backgroundColor: done ? '#173448' : '#132431',
      }}
    >
      <View
        style={{
          ...center,
          width: 16,
          height: 16,
          borderWidth: 1.4,
          borderRadius: 3,
          borderColor: done ? cyan : '#577585',
        }}
      >
        {done && <Check color={cyan} size={13} strokeWidth={3} />}
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ ...between, gap: 3 }}>
          <View style={{ ...row, flex: 1, gap: 5, flexWrap: 'wrap' }}>
            <Head size={15} style={{ textTransform: 'uppercase' }}>
              {name}
            </Head>
            {((verified && name === 'Push-ups') || (today && !rest && !verified)) && (
              <Label size={10}>{verified ? (small ? '[CV]' : '[CV VERIFIED]') : '[TODAY]'}</Label>
            )}
          </View>
          <Label size={small ? 10 : 12} color={white} style={{ textTransform: 'none' }}>
            {rest && !count ? 'REST' : value}
          </Label>
        </View>
        {(walk || extra > 0 || (count > 0 && !done)) && (
          <View style={row}>
            <View style={{ flex: 1 }}>
              <Bar value={pct} height={5} />
            </View>
            <Label size={9}>
              {walk ? pct + '%' : extra > 0 ? '+' + extra + (hold ? 's' : '') + ' EXTRA' : pct + '%'}
            </Label>
          </View>
        )}
      </View>
    </Tap>
  )
}
export function Home({ s, go }: Props) {
  const { day, plan } = s,
    v = s.battles[s.week],
    rest = plan.rest || day.recovery
  const small = useWindowDimensions().width < 370
  return (
    <>
      <Status s={s} go={go} />
      <Frame style={{ ...row, gap: small ? 11 : 16, paddingVertical: 16 }}>
        <Gauge value={v.progress} />
        <View style={{ flex: 1, gap: 3 }}>
          <Head size={small ? 16 : 19}>SYSTEM READINESS</Head>
          <Label size={small ? 9 : 10}>[ Victory threshold: {v.threshold}% ]</Label>
          <Label size={small ? 9 : 10}>
            [{' '}
            {v.won
              ? 'Raid cleared'
              : v.ready
                ? 'Deterministic ready'
                : 'Preparation ' + v.completion + '% complete'}{' '}
            ]
          </Label>
          <Tap
            on={() => go('Reminders')}
            label="Quest reminders"
            style={{ alignItems: 'flex-start', marginTop: 6 }}
          >
            <View
              style={{
                ...row,
                gap: 4,
                padding: 5,
                borderWidth: 1,
                borderColor: border,
                borderRadius: 5,
                backgroundColor: '#152633',
                flexWrap: 'wrap',
              }}
            >
              <Label size={small ? 9 : 10}>Next quest in</Label>
              <Countdown s={s} />
            </View>
          </Tap>
        </View>
      </Frame>
      <Frame style={{ gap: 6 }}>
        <Tap
          label="All quests"
          on={() => go('Quests')}
          style={{ ...between, minHeight: 32, marginTop: -6 }}
        >
          <Label size={14} strong color={white}>
            [ DAILY QUESTS – {rest ? 'REST' : 'ACTIVE'} ]
          </Label>
          <ChevronRight size={16} color={gray} />
        </Tap>
        {(['Push-up', 'Squat', 'Plank'] as const).map((ex) => {
          const valid = day.sessions.filter((x) => x.verified && x.exercise === ex)
          const count = Math.max(0, ...valid.map((x) => x.count)),
            target = plan.targets[ex]
          return (
            <QuestRow
              key={ex}
              label={'Train ' + ex}
              name={ex === 'Plank' ? ex : ex + 's'}
              rest={rest}
              count={count}
              target={target}
              done={count >= target}
              verified={valid.length > 0}
              today={plan.exercise === ex}
              on={() => go(rest ? 'Train' : 'Train/' + ex)}
            />
          )
        })}
        <QuestRow
          walk
          name="Walking"
          count={day.walkMetres ?? 0}
          target={walkReferenceMetres}
          done={day.done.includes(4)}
          on={() => go('Take a Walk')}
          label="Take a Walk"
          rest={day.recovery}
        />
      </Frame>
      <Tap on={() => go('Story')} label="Weekly boss">
        <Window title="! System alert: Weekly boss">
          <View style={between}>
            <View style={{ flex: 1, gap: 2 }}>
              <Label strong color={white} size={12}>
                {v.name} [ WK {s.week + 1} ]
              </Label>
              <Label size={10}>
                {v.won
                  ? 'Cleared'
                  : v.available
                    ? 'Engage now'
                    : v.remainingHours > 0
                      ? Math.floor(v.remainingHours / 24) +
                        'D ' +
                        (v.remainingHours % 24) +
                        'H remaining'
                      : 'Encounter closed'}
              </Label>
            </View>
            <View style={{ gap: 5 }}>
              <Label size={10}>Preparation: {v.progress}%</Label>
              <Bar value={v.progress} />
            </View>
          </View>
        </Window>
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
  const v = s.battles[index],
    limit = Math.max(...s.stats.attributes, ...v.enemy, 1)
  return (
    <Window title={'Boss raid: ' + v.name}>
      <View style={{ gap: 4 }}>
        <Label>
          Week {index + 1} // {v.length}D encounter • {v.arc}
        </Label>
        <Label>
          Battle time:{' '}
          {v.won
            ? 'Cleared'
            : v.available
              ? 'Ready'
              : v.remainingHours
                ? v.remainingHours + 'h remaining'
                : 'Closed'}
        </Label>
      </View>
      <View
        style={{ ...row, ...line, paddingVertical: 12, borderBottomColor: border, borderBottomWidth: 1 }}
      >
        {[s.stats.attributes, v.enemy].map((values, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              gap: 7,
              ...(i ? { paddingLeft: 9, borderLeftWidth: 1, borderLeftColor: border } : {}),
            }}
          >
            <Label>[ {i ? 'Boss' : 'Player'} stats ]</Label>
            {values.map((n, j) => (
              <View key={j} style={{ ...row, gap: 5 }}>
                <Label size={10}>{['STR', 'END', 'MOB', 'DIS', 'REC'][j]}</Label>
                <View style={{ ...row, gap: 2, flex: 1 }}>
                  {Array.from({ length: 10 }, (_, k) => (
                    <View
                      key={k}
                      style={{
                        flex: 1,
                        borderColor: k < Math.round((n * 10) / limit) ? cyan : '#385060',
                        borderTopWidth: 2,
                        borderBottomWidth: 2,
                        height: 6,
                      }}
                    />
                  ))}
                </View>
                <Label color={white} size={12} strong>
                  {n}
                </Label>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View style={{ gap: 4 }}>
        <Label color={white}>
          Outcome:{' '}
          {v.won
            ? 'Victory'
            : v.ready
              ? 'Deterministic win'
              : v.available
                ? 'Rematch available'
                : 'Preparing'}
        </Label>
        <Label size={10}>
          {v.progress}% readiness • {v.completion}% goals // {v.threshold}% required
        </Label>
      </View>
      {v.won ? (
        <>
          <Victory />
          {s.companion.recent[0]?.key.startsWith('win') && <MessageBox s={s} />}
        </>
      ) : (
        <Btn disabled={!v.available} on={() => save('battle', { week: index })}>
          {v.available && !v.ready ? '[ REMATCH ]' : '[ ENGAGE BOSS RAID ]'}
        </Btn>
      )}
      <View style={{ ...between, marginVertical: -9 }}>
        <Tap on={() => set(index - 1)} disabled={!index}>
          <Label>‹ Prev</Label>
        </Tap>
        <Tap label="Weekly goals" on={() => expand(!expanded)} expanded={expanded}>
          <Label color={cyan}>Weekly goals {expanded ? '−' : '+'}</Label>
        </Tap>
        <Tap on={() => set(index + 1)} disabled={index === s.week}>
          <Label>Next ›</Label>
        </Tap>
      </View>
      {expanded && (
        <>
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
    </Window>
  )
}
