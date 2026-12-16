import React, { useState, useEffect, useRef } from 'react'
import { View, Animated, AccessibilityInfo } from 'react-native'
import {
  Medal,
  Layers,
  Wallet,
  Check,
  Square,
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
  ChartNoAxesCombined,
} from 'lucide-react-native'
import {
  T,
  Note,
  Title,
  Label,
  Head,
  Card,
  Tap,
  Bar,
  Item,
  Btn,
  Metric,
  Rival,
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
import { RankStrip, Matrix } from './Progression'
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
    <Label size={11}>
      Next{' '}
      {[Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
        .map((x) => String(x).padStart(2, '0'))
        .join(':')}
    </Label>
  )
}
export function Home({ s, go }: Props) {
  const { day, plan, p } = s
  const { ink } = useTheme()
  const battle = s.battles[s.week]
  const earned = s.wallet.entries
    .filter(
      (x) => x.source === 'Budget' && calendar(x.at, p.profile.zone) === calendar(s.now, p.profile.zone),
    )
    .reduce((v, x) => v + x.amount, 0)
  const rest = plan.rest || day.recovery
  const descriptions = [
    rest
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
  return (
    <>
      <View style={between}>
        <Head style={{ flex: 1 }} size={22}>
          {p.profile.name}
        </Head>
        <Label color={ink}>
          Day {String(s.n).padStart(2, '0')} / {p.profile.path}
        </Label>
      </View>
      <RankStrip s={s} go={go} />
      <Card style={{ paddingVertical: 6, gap: 1 }}>
        <Tap on={() => go('Progress')} style={{ ...between, minHeight: 44 }}>
          <View style={row}>
            <ChartNoAxesCombined size={17} color={ink} />
            <Head size={17}>Attributes</Head>
          </View>
          <View style={row}>
            <Label>Progression</Label>
            <ChevronRight size={16} color={gray} />
          </View>
        </Tap>
        <Matrix s={s} />
        <View style={{ ...row, ...line, marginTop: 8, paddingVertical: 6 }}>
          <Tap style={{ flex: 1 }} on={() => go('Assessment')}>
            <Metric name="Consistency" sub="This period" value={s.estimate.consistency + '%'} />
          </Tap>
          <Tap style={{ flex: 1 }} label="Today’s simulated cashback" on={() => go('Rewards')}>
            <Metric name="Cashback" sub="Today · sim." value={'₹' + (earned / 100).toFixed(2)} />
          </Tap>
          <Tap style={{ flex: 1 }} on={() => go('Story')}>
            <Metric name={'Week ' + (s.week + 1) + ' prep'} color={ink} value={battle.progress + '%'} />
            <Bar value={battle.progress} />
          </Tap>
        </View>
      </Card>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <View style={between}>
          <Head size={17}>Today’s Quests</Head>
          <Tap style={row} on={() => go('Reminders')}>
            <Timer color={ink} size={15} />
            <Countdown s={s} />
          </Tap>
        </View>
        <View style={{ ...row, marginBottom: 10 }}>
          <View style={{ flex: 1 }}>
            <Bar value={(day.done.length / 8) * 100} />
          </View>
          <Label color={ink}>{day.done.length} / 8</Label>
        </View>
        {tasks.map((name, i) => {
          const Icon = [
            Dumbbell,
            Utensils,
            GlassWater,
            PersonStanding,
            Footprints,
            Leaf,
            Moon,
            NotebookPen,
          ][i]
          return (
            <Item
              key={name}
              name={name}
              icon={<Icon color={gray} size={16} />}
              sub={day.done.includes(i) ? 'Complete' : descriptions[i]}
              done={day.done.includes(i)}
              on={() => go(['Train', 'Meals', 'Water'][i] ?? name)}
            />
          )
        })}
      </Card>
      <Btn ghost on={() => go('Character Path')}>
        Character Path
      </Btn>
      <Btn ghost on={() => go('Coach')}>
        Talk to your coach
      </Btn>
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
  const [index, set] = useState(s.week),
    [time, tick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => tick((x) => x + 1), 60000)
    return () => clearInterval(timer)
  }, [])
  const v = s.battles[index],
    remaining = index * 7 + v.length - s.n
  const date = new Date(s.now + time * 60000)
  const local = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: s.p.profile.zone,
  })
    .format(date)
    .split(':')
    .map(Number)
  const hours = Math.floor(24 - local[0] - local[1] / 60)
  return (
    <>
      {s.week > 0 && (
        <View style={between}>
          <Tap on={() => set(index - 1)} disabled={!index}>
            <T color={ink}>Previous</T>
          </Tap>
          <Note>{v.arc}</Note>
          <Tap on={() => set(index + 1)} disabled={index === s.week}>
            <T color={ink}>Next</T>
          </Tap>
        </View>
      )}
      <Card>
        <View style={row}>
          <Rival />
          <View style={{ flex: 1, gap: 5 }}>
            <Label color={ink}>Week {index + 1} · Threat</Label>
            <Head size={24}>{v.name}</Head>
            <Note>{v.arc}</Note>
            <T bold size={14}>
              {v.won
                ? 'Cleared'
                : remaining < 0
                  ? 'Encounter available'
                  : 'Arrives in ' + remaining + 'd ' + hours + 'h'}
            </T>
          </View>
        </View>
        <View style={{ ...between, ...line, paddingTop: 9 }}>
          <T>Preparation Progress</T>
          <Head color={ink}>{v.progress}%</Head>
        </View>
        <Bar value={v.progress} large />
      </Card>
      {v.won ? (
        <>
          <Victory />
          {s.companion.recent[0]?.key.startsWith('win') && <MessageBox s={s} />}
        </>
      ) : (
        remaining < 0 && (
          <>
            <Btn on={() => save('battle', { week: index })}>
              {v.ready ? 'Resolve encounter' : 'Try rematch'}
            </Btn>
            {!v.ready && (
              <Note>A later successful week can unlock a rematch. No extra workout required.</Note>
            )}
          </>
        )
      )}
      <Card style={{ padding: 12 }}>
        <Title>Victory Rewards</Title>
        <View style={row}>
          {[Medal, Layers, Wallet].map((Icon, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                ...center,
                paddingVertical: 12,
                gap: 7,
                borderRadius: 13,
                borderWidth: 1,
                borderColor: border,
                backgroundColor: '#0d0d10',
              }}
            >
              <Icon size={27} color={i ? white : '#ffd478'} strokeWidth={1.6} />
              <T size={14}>{['Medal', '+500 XP', '₹30 sim.'][i]}</T>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <T bold size={17}>
          Weekly Goals <T size={15}>(75% to Win)</T>
        </T>
        <View style={{ ...line, paddingTop: 10, gap: 16 }}>
          {v.goals.map((n, i) => (
            <View key={i} style={row}>
              {n === v.length ? <Check color={ink} size={21} /> : <Square size={21} color={gray} />}
              <View style={{ flex: 1 }}>
                <T size={15}>
                  {['Training or adapted rest', 'Log meals', 'Daily review', 'Recovery'][i]}
                </T>
              </View>
              <Note>
                {n}/{v.length}
              </Note>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <Title>{v.arc}</Title>
        <T>
          {index === 0
            ? 'A shadow steps out of the mirror. It knows where you started. Every day you show up, you move beyond its reach.'
            : 'The gate is guarded by ' +
              v.name +
              '. Your last chapter set the challenge. Keep your rhythm to open the next gate.'}
        </T>
        <Note>Frozen rival attributes · {v.enemy.join(' / ')}</Note>
        <Note>Yours · {s.stats.attributes.join(' / ')}</Note>
      </Card>
    </>
  )
}
