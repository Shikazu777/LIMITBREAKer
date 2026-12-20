import { guide } from './guide'
import { Medal } from 'lucide-react-native'
import React, { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, View } from 'react-native'
import { classes } from '../../packages/rules'
import { Status, eta, money } from './Hud'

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
import { Modal } from 'react-native'
import type { Quest } from '../../packages/quests'
import Svg, { Path } from 'react-native-svg'
function useNow(s: State) {
  const [ms, set] = useState(0)
  useEffect(() => {
    const start = Date.now()
    set(0)
    const timer = setInterval(() => set(Date.now() - start), 1000)
    return () => clearInterval(timer)
  }, [s.now])
  return s.now + ms
}
function duration(ms: number) {
  const t = Math.max(0, Math.ceil(ms / 1000))
  return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
}
function Rest({ save, hour }: { save: Props['save']; hour: boolean }) {
  const [choice, C] = useState('')
  return (
    <>
      <Btn ghost on={() => C('choose')}>
        Take Rest
      </Btn>
      <Modal transparent visible={!!choice} onRequestClose={() => C('')} animationType="fade">
        <View style={{ ...center, flex: 1, backgroundColor: '#000A', padding: 22 }}>
          <View style={{ width: '100%', maxWidth: 440 }}>
            <Card>
              {choice === 'choose' ? (
                <>
                  <Label>Rest request</Label>
                  <Title>How long do you want to rest?</Title>
                  <Btn disabled={!hour} on={() => C('Hour')}>
                    Rest for this hour
                  </Btn>
                  <Btn ghost on={() => C('Today')}>
                    Rest for the remainder of today
                  </Btn>
                  <Btn ghost on={() => C('Medical')}>
                    Pain or illness · recovery
                  </Btn>
                </>
              ) : (
                <>
                  <Title>Are you sure?</Title>
                  <Note>
                    {choice === 'Medical'
                      ? 'Pause training today and tomorrow. Seek appropriate care if needed.'
                      : 'You may lose the cashback allocated to the quests you choose to skip. Earned credits stay yours.'}
                  </Note>
                  <Btn
                    on={async () => {
                      C('')
                      await save('rest', { scope: choice })
                    }}
                  >
                    Confirm Rest
                  </Btn>
                </>
              )}
              <Btn ghost on={() => C('')}>
                {choice === 'choose' ? 'Cancel' : 'Return to Training'}
              </Btn>
            </Card>
          </View>
        </View>
      </Modal>
    </>
  )
}
function QuestCard({ q, go }: { q: Quest; go: Props['go'] }) {
  const done = q.status === 'Earned',
    walk = q.kind === 'Walk',
    meal = q.kind === 'Meal'
  const { ink } = useTheme()
  const unit = q.exercise === 'Plank' ? 's' : walk ? ' m' : meal ? ' verified' : ' reps'
  return (
    <Tap
      disabled={q.status !== 'Allocated'}
      on={() => go(walk ? 'Walk' : meal ? 'Capture' : 'Train/' + q.exercise + '/' + q.key)}
      style={{ gap: 7, paddingVertical: 12, ...line }}
    >
      <View style={between}>
        <T bold style={{ flex: 1, textDecorationLine: done ? 'line-through' : 'none' }}>
          {done ? '✓ ' : ''}
          {meal ? 'Photograph a meal' : q.exercise}
        </T>
        <T color={ink} size={13}>
          {q.count} / {q.target}
          {unit}
        </T>
      </View>
      {walk && <Bar value={(100 * q.count) / q.target} />}
      <Note>
        {done
          ? 'Verified'
          : q.status === 'Allocated'
            ? meal
              ? 'Open camera'
              : walk
                ? 'Track walk'
                : 'Start Training'
            : q.status}{' '}
        · {money(q.amount)} simulated · +{q.xp} XP
      </Note>
    </Tap>
  )
}
export function Home({ s, go, save }: Props) {
  const now = useNow(s),
    qs = s.day.opportunities ?? [],
    hourly = qs.filter((q) => q.kind === 'Hourly' && q.status === 'Allocated' && q.end > now),
    current = hourly.find((q) => q.start <= now)
  const v = s.battles[s.week],
    active = s.day.raid?.status === 'Active',
    { ink } = useTheme()
  const daily = qs.filter((q) => !['Hourly', 'Rival'].includes(q.kind))
  const remaining = qs.filter((q) => q.status === 'Allocated' && q.end > now).length
  const tired =
    s.plan.rest || s.day.review === 'Tired' || s.day.sessions.some((x) => x.effort === 'Hard')
  return (
    <>
      <Status s={s} go={go} />
      <Tap on={() => go('Coaching')}>
        <T size={14} color={ink}>
          {s.plan.rival
            ? (guide[s.plan.rival.id as keyof typeof guide]?.name ?? s.plan.rival.name)
            : 'System'}{' '}
          ·{' '}
          {tired
            ? 'Prioritise recovery today.'
            : active
              ? 'Your encounter is in progress.'
              : s.challenge.eligible
                ? 'Sunday challenge available.'
                : remaining
                  ? remaining +
                    ' open ' +
                    (remaining === 1 ? 'quest' : 'quests') +
                    ' today. Keep your form steady.'
                  : 'No more quests scheduled today.'}
        </T>
      </Tap>
      <Card>
        <View style={between}>
          <Label strong>Hourly quest</Label>
          <T bold color={ink}>
            {current
              ? duration(current.end - now)
              : hourly[0]
                ? 'In ' + duration(hourly[0].start - now)
                : '—'}
          </T>
        </View>
        {current ? (
          <QuestCard q={current} go={go} />
        ) : (
          <Note>
            {s.plan.rest
              ? 'Recovery day'
              : hourly.length
                ? 'Next window · ' + hourly[0].exercise
                : 'No more windows today'}
          </Note>
        )}
        {current && (
          <Btn on={() => go('Train/' + current.exercise + '/' + current.key)}>Start Training</Btn>
        )}
        {!s.day.recovery && <Rest save={save} hour={!!current} />}
      </Card>
      <Card>
        <View style={between}>
          <Label strong>Daily quests</Label>
          <Tap on={() => go('Quests')}>
            <T color={ink} size={13}>
              History ›
            </T>
          </Tap>
        </View>
        {daily.map((q) => (
          <QuestCard key={q.key} q={q} go={go} />
        ))}
      </Card>
      {qs
        .filter((q) => q.kind === 'Rival')
        .map((q) => (
          <Card key={q.key}>
            <Label>Rival training</Label>
            <T>
              {s.p.custom?.find((x) => x.id === q.rival)?.name ??
                guide[q.rival as keyof typeof guide]?.name}
            </T>
            <Note>
              {s.plan.rival && 'cue' in s.plan.rival
                ? s.plan.rival.cue
                : 'Keep your form steady. Stop for discomfort.'}
            </Note>
            <QuestCard q={q} go={go} />
          </Card>
        ))}
      <Card>
        <Label>System readiness</Label>
        <Head size={28}>{s.challenge.readiness}% prepared</Head>
        <Bar value={s.challenge.readiness} large />
        <Note>{s.plan.reason}</Note>
      </Card>
      <View style={{ ...row, alignItems: 'stretch' }}>
        {[
          [
            'Boss',
            v.name,
            active ? 'Resume' : s.challenge.sunday ? 'Sunday challenge' : eta(v.remainingHours),
            'Story',
          ],
          ['Cashback', money(s.wallet.earned), 'Simulated', 'Rewards'],
        ].map(([name, val, detail, to]) => (
          <Tap key={to} on={() => go(to)} style={{ flex: 1 }}>
            <Card style={{ width: '100%', flex: 1 }}>
              <Label>{name}</Label>
              <Head size={17}>{val}</Head>
              <Note>{detail}</Note>
            </Card>
          </Tap>
        ))}
      </View>
      <Card>
        <Item name="Nutrition" on={() => go('Meals')} />
        <Item name="Daily Review" on={() => go('Daily Review')} />
        <Item name="Water" on={() => go('Water')} />
        <Item name="Exercise library" on={() => go('Library')} />
      </Card>
    </>
  )
}
export function Quests(props: Props) {
  return (
    <>
      <Title>Quest history</Title>
      {props.s.p.days
        .slice(-14)
        .reverse()
        .map((d) => (
          <Card key={d.n}>
            <Label>Day {d.n}</Label>
            <Note>{d.reason}</Note>
            {d.opportunities?.map((q) => (
              <View key={q.key} style={{ gap: 4 }}>
                <View style={between}>
                  <T size={13}>
                    {q.kind} · {q.exercise}
                  </T>
                  <Note>{q.status}</Note>
                </View>
                <Note>
                  {money(q.amount)} simulated · {q.events?.map((e) => e.state).join(' → ') ?? q.status}
                </Note>
              </View>
            ))}
            {d.breaks?.map((b) => (
              <Note key={b.at}>Rest · {b.scope}</Note>
            ))}
          </Card>
        ))}
      <Btn ghost on={() => props.go('Home')}>
        Home
      </Btn>
    </>
  )
}
function Victory({ amount }: { amount: number }) {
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
      <T color={ink}>+500 XP · {money(amount)} simulated</T>
    </Animated.View>
  )
}
export function Story({ s, save, go }: Props) {
  const { accent: cyan } = useTheme()
  const [index, set] = useState(s.week),
    [expanded, expand] = useState(false)
  const page = usePageHeight(s.demo)
  const now = useNow(s),
    raid = s.day.raid,
    c = s.challenge,
    stage = raid?.stages[raid.stage],
    current = index === s.week
  const v = s.battles[index],
    margins = s.stats.attributes.map((n, i) => n - v.enemy[i]),
    best = margins.indexOf(Math.max(...margins))
  return (
    <>
      <View style={{ minHeight: page, gap: 17, justifyContent: 'space-between' }}>
        <Head size={29}>Weekly Boss</Head>
        <Card style={{ gap: 6, paddingVertical: 17 }}>
          <View style={between}>
            <View style={{ flex: 1, gap: 6 }}>
              <Head size={19}>{v.name}</Head>
              <Note>
                Threat tier {threat(index)} · {v.arc}
              </Note>
            </View>
            <Svg width={72} height={72} viewBox="0 0 100 100" accessibilityLabel="Boss helm">
              <Path
                fill="#2E3645"
                stroke={cyan}
                strokeWidth={2}
                d="M6 8L28 29L50 17L72 29L94 8L84 53L72 79L50 93L28 79L16 53Z"
              />
              <Path fill={cyan} d="M17 39L45 54L36 58L23 52ZM83 39L55 54L64 58L77 52ZM47 61H53L50 85Z" />
            </Svg>
          </View>
          {current && (
            <>
              <T>
                {c.sunday ? 'Closes' : 'Sunday opens'} in {duration(c.until - now)}
              </T>
              <Head size={16}>{c.readiness}% estimated readiness</Head>
              <Bar large value={c.readiness} />
              <Note>
                Based on recent verified form, strength, holds, consistency, recovery and prior wins. No
                guaranteed outcome.
              </Note>
            </>
          )}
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
            <Victory amount={s.challenge.amount} />
            {s.companion.recent[0]?.key.startsWith('win') && <MessageBox s={s} />}
          </>
        ) : current ? (
          <Card>
            <Title>Six-stage challenge</Title>
            <Note>One attempt · {money(c.amount)} simulated · 500 XP</Note>
            <Note>
              Position your camera side-on with your whole body in view. Fight checks camera access and
              starts a one-minute warm-up. Each stage needs a camera-verified set. Rest as long as
              needed. Stop for pain or poor form.
            </Note>
            {(raid?.stages ?? c.stages).map((x, i) => (
              <T key={i} bold={raid?.stage === i}>
                {(raid?.stage ?? 0) > i ? '✓' : i + 1} · {x.exercise} × {x.target}
                {x.exercise === 'Plank' ? 's' : ''}
              </T>
            ))}
            {raid ? (
              <>
                <Label>Boss health · {Math.round((100 * (6 - raid.stage)) / 6)}%</Label>
                <Bar value={(100 * (6 - raid.stage)) / 6} />
                {raid.status === 'Active' && stage ? (
                  <>
                    <Btn disabled={now < raid.next} on={() => go('Train/' + stage.exercise + '/Boss')}>
                      {now < raid.next
                        ? (raid.stage ? 'Recovery ' : 'Warm-up ') + duration(raid.next - now)
                        : 'Start stage ' + (raid.stage + 1)}
                    </Btn>
                    <Btn ghost on={() => save('stopRaid')}>
                      Stop battle
                    </Btn>
                  </>
                ) : (
                  <Note>{raid.status} · Results saved. Rest before the next encounter.</Note>
                )}
              </>
            ) : (
              <>
                <Btn disabled={!v.available} on={() => save('beginRaid')}>
                  Fight
                </Btn>
                {!v.available && (
                  <Note>
                    {c.sunday
                      ? 'Recovery, time or session limit applies.'
                      : 'Available on Sunday in ' + s.p.profile.zone + '.'}
                  </Note>
                )}
              </>
            )}
          </Card>
        ) : (
          <Note>Encounter closed</Note>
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
            Enemy stats freeze at entry. Weekly activity is informational. Only verified stages clear the
            encounter.
          </Note>
          <Note>Victory earns a medal, 500 XP and {money(c.amount)} simulated credit.</Note>
        </>
      )}
    </>
  )
}
