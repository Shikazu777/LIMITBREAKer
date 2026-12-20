import {
  Bell,
  ChartColumnIncreasing,
  ChevronLeft,
  CircleUserRound,
  Dumbbell,
  House,
  IndianRupee,
  CreditCard,
  UserRound,
  ChartNoAxesCombined,
  MessageSquare,
  NotepadText,
  Settings,
  Target,
  TriangleAlert,
  Users,
  Utensils,
} from 'lucide-react-native'
import React, { useState } from 'react'
import { Modal, Pressable, ScrollView, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Defs, Text as Glyph, LinearGradient, Path, Stop } from 'react-native-svg'
import { calendar, classes, tasks, tierBounds } from '../../packages/rules'
import { Reminders } from './Profile'
import type { Props, State } from './client'
import { hours } from './device'
import { guide } from './guide'
import { accents, black, cyan, mono, monoBold, surface, track } from './theme'
import {
  between,
  border,
  Brand,
  Btn,
  center,
  Dot,
  gray,
  Head,
  Label,
  line,
  row,
  T,
  Tap,
  white,
} from './ui'

export const money = (x: number) => '₹' + (x / 100).toLocaleString('en-IN')
export function rankText(s: State) {
  const r = s.history[0]
  return r ? r.rank + '-CLASS' + (r.listed ? ' • #' + r.position : '') : 'UNPLACED'
}
export function standing(s: State) {
  const r = s.history[0]
  return r?.listed && r.population
    ? 'TOP ' + Math.ceil((1000 * r.position) / r.population) / 10 + '% IN CLASS'
    : r
      ? 'PRIVATE'
      : 'ASSESSMENT 13TH'
}
type Nav = Pick<Props, 's' | 'go'>
export function Header({
  s,
  go,
  route,
  title,
  back,
}: Nav & { route: string; title: string; back: () => void }) {
  const count = s.p.signals?.filter((x) => !x.read).length,
    profile = route === 'Profile',
    boss = route === 'Story',
    ledger = route === 'Rewards',
    detail = route.startsWith('Guide/'),
    main = ['Home', 'Rivals', 'Progress', 'Rank', 'Train'].includes(route) || route.startsWith('Train/')
  return (
    <View
      style={{
        ...between,
        minHeight: ledger ? 77 : 58,
        paddingLeft: 17,
        paddingRight: 7,
        borderBottomWidth: boss || ledger ? 0 : 1,
        borderColor: border,
      }}
    >
      {detail ? (
        <>
          <Brand />
          <Tap label="Back" on={back} style={{ ...row, paddingRight: 10 }}>
            <ChevronLeft size={22} color={gray} />
            <Label strong size={13}>
              Rivals
            </Label>
          </Tap>
        </>
      ) : route === 'Rivals' ? (
        <>
          <Tap label="Back" on={back} style={{ ...row, gap: 5 }}>
            <ChevronLeft size={20} color={gray} />
            <Label size={14}>Rivals</Label>
          </Tap>
          <View style={{ paddingRight: 10 }}>
            <Brand />
          </View>
        </>
      ) : profile ? (
        <>
          <Head size={19}>Profile</Head>
          <Tap label="Settings" style={{ ...center, width: 44 }} on={() => go('Account')}>
            <Settings size={22} color={gray} />
          </Tap>
        </>
      ) : boss ? (
        <>
          <Tap label="Back" on={back} style={{ ...row, gap: 4 }}>
            <ChevronLeft color={gray} size={20} />
            <T color={gray}>Home</T>
          </Tap>
          <Label style={{ marginRight: 10 }} strong size={13}>
            Limitbreak
          </Label>
        </>
      ) : main || ledger ? (
        <>
          <View style={{ gap: 3 }}>
            <Brand />
            {ledger && <Label>Ledger // Account recovery</Label>}
          </View>
          <View style={{ ...row, gap: 0 }}>
            {!ledger && (
              <Tap label="Notifications" style={{ ...center, width: 44 }} on={() => go('Reminders')}>
                <Bell color={gray} size={21} />
                {!!count && (
                  <View
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: 9,
                      backgroundColor: black,
                      padding: 1,
                      borderRadius: 10,
                    }}
                  >
                    <Dot />
                  </View>
                )}
              </Tap>
            )}
            <Tap label="Player profile" style={{ ...center, width: 44 }} on={() => go('Profile')}>
              <CircleUserRound size={22} color={gray} />
            </Tap>
          </View>
        </>
      ) : (
        <>
          <Tap label="Back" on={back} style={{ ...center, width: 35, marginLeft: -8 }}>
            <ChevronLeft color={white} />
          </Tap>
          <Head size={17} style={{ flex: 1, textAlign: 'center' }}>
            {title}
          </Head>
          <View style={{ width: 37 }} />
        </>
      )}
    </View>
  )
}
export function Navigation({ tab, go, capturing, s }: Nav & { tab: string; capturing: boolean }) {
  const entries = [
    ['Home', 'Home', House],
    ['Train', 'Train', Dumbbell],
    ['Progress', 'Stats', tab === 'Progress' ? ChartNoAxesCombined : ChartColumnIncreasing],
    ['Rivals', 'Rivals', Users],
    ['Rewards', 'Ledger', tab === 'Rewards' ? CreditCard : NotepadText],
  ] as const
  const list =
    tab === 'Meals'
      ? [entries[0], entries[1], ['Meals', 'Nutrition', Utensils] as const, entries[2], entries[4]]
      : tab === 'Profile'
        ? [...entries.slice(0, -1), ['Profile', 'Profile', UserRound] as const]
        : entries
  return (
    <View style={{ ...line, backgroundColor: capturing ? black : surface }}>
      <View style={{ ...row, gap: 0 }}>
        {list.map(([key, label, Icon], i) => {
          const active = key === tab,
            color = active ? cyan : gray
          return (
            <React.Fragment key={key}>
              {capturing && i !== 0 && <Dot color={gray} size={3} />}
              <Tap
                label={label}
                selected={active}
                disabled={capturing}
                on={() => go(key === 'Progress' ? 'Rank' : key)}
                style={{ ...center, flex: 1, gap: 4, minHeight: 59 }}
              >
                {!capturing && (
                  <Icon
                    size={21}
                    color={color}
                    fill={active && key === 'Rivals' ? cyan : 'none'}
                    strokeWidth={2}
                  />
                )}
                <T
                  style={{ fontFamily: mono }}
                  color={capturing && active ? white : color}
                  size={capturing ? 12 : 10.5}
                >
                  {label}
                </T>
                {active && (capturing || tab === 'Rivals' || tab === 'Rewards') && <Dot size={4} />}
              </Tap>
            </React.Fragment>
          )
        })}
      </View>
      {s.demo && !capturing && (
        <T color={gray} size={10} style={{ textAlign: 'center', paddingBottom: 3 }}>
          Sample players · simulated rewards
        </T>
      )}
    </View>
  )
}
export function Status({ s, go }: Nav) {
  const [show, set] = useState(false)
  return (
    <>
      <Tap
        label="Rank tiers"
        on={() => set(true)}
        style={{
          ...between,
          borderRadius: 30,
          minHeight: 39,
          backgroundColor: surface,
          borderColor: border,
          borderWidth: 1,
          paddingHorizontal: 13,
        }}
      >
        <View style={{ ...row, gap: 7 }}>
          <Dot />
          <T bold size={13}>
            {rankText(s)}
          </T>
        </View>
        <Label strong size={10.5} style={{ flexShrink: 1, textAlign: 'right' }}>
          {standing(s).replace(' IN CLASS', '')} • Lv. {s.stats.level}
        </Label>
      </Tap>
      {show && (
        <Overlay close={() => set(false)}>
          <Tiers s={s} go={go} close={() => set(false)} />
        </Overlay>
      )}
    </>
  )
}
function Overlay({
  children,
  close,
  sheet = false,
}: {
  children: React.ReactNode
  close: () => void
  sheet?: boolean
}) {
  const insets = useSafeAreaInsets()
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View
        style={{
          ...center,
          flex: 1,
          justifyContent: sheet ? 'flex-end' : 'center',
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + (sheet ? 87 : 12),
          backgroundColor: '#00000070',
        }}
      >
        <Pressable
          accessibilityLabel="Dismiss"
          style={{ position: 'absolute', inset: 0 }}
          onPress={close}
        />
        <View
          style={{
            width: sheet ? '91%' : '85%',
            maxWidth: sheet ? 476 : 395,
            maxHeight: '100%',
            borderRadius: 15,
            borderWidth: 1,
            borderColor: border,
            backgroundColor: surface,
            overflow: 'hidden',
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={sheet ? {} : { padding: 18, gap: 15 }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}
export function Shield({ rank }: { rank: string }) {
  const c = accents[rank],
    id = 'metal' + rank,
    n = classes.indexOf(rank)
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Defs>
        <LinearGradient id={id} x1="5%" x2="78%" y1="0%" y2="100%">
          <Stop offset="0%" stopColor="#fff" />
          <Stop offset="32%" stopColor={c} />
          <Stop offset="48%" stopColor="#ebfdff" />
          <Stop offset="53%" stopColor={c} />
          <Stop offset="100%" stopColor="#0b1322" />
        </LinearGradient>
      </Defs>
      {Array.from({ length: n < 3 ? 0 : n === 3 ? 2 : 3 }, (_, i) => (
        <Path
          key={i}
          d="M4 24L28 37V53L9 42ZM96 24L72 37V53L91 42Z"
          transform={'translate(' + i * 4 + ' ' + i * 16 + ') scale(' + (1 - i * 0.08) + ')'}
          stroke="#071222"
          strokeWidth={2}
          fill={'url(#' + id + ')'}
        />
      ))}
      <Path
        d="M50 8L87 28L82 72L50 93L18 72L13 28Z"
        fill={'url(#' + id + ')'}
        stroke="#07121a"
        strokeWidth={2}
      />
      <Path d="M50 16L79 32L75 68L50 84L25 68L21 32Z" fill="#05091c" stroke={c} strokeWidth={2} />
      <Path d="M50 19L76 34L72 66L50 81L28 66L24 34Z" fill={c} opacity={0.82} />
      <Path d="M14 28L50 9V16L21 32Z" fill="white" opacity={0.6} />
      <Glyph
        x="50"
        y={rank.length === 1 ? 63 : 58}
        fontFamily={monoBold}
        fontSize={rank.length === 1 ? 37 : rank.length === 2 ? 29 : 22}
        fill="#fff"
        textAnchor="middle"
      >
        {rank}
      </Glyph>
    </Svg>
  )
}
function Tiers({ s, close, go }: { s: State; close: () => void; go: Props['go'] }) {
  const own = s.history[0],
    { height, width } = useWindowDimensions()
  return (
    <>
      <View style={{ ...center, gap: 6, borderBottomWidth: 1, borderColor: border, paddingBottom: 15 }}>
        <Head size={19}>Rank Tiers</Head>
        <T size={13} color={gray}>
          Reassessed on the 13th monthly
        </T>
      </View>
      <View style={{ ...row, flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {classes.map((rank, i) => {
          const active = own?.rank === rank
          return (
            <View
              key={rank}
              style={{
                ...center,
                width: '48%',
                height: Math.min(100, Math.max(74, (height - 285) / 4)),
                borderRadius: 10,
                borderWidth: 1,
                borderColor: active ? cyan : border,
                backgroundColor: active ? '#192933' : surface,
              }}
            >
              {active && (
                <View
                  style={{
                    position: 'absolute',
                    top: -9,
                    borderWidth: 1,
                    borderRadius: 16,
                    backgroundColor: '#192933',
                    borderColor: cyan,
                    paddingHorizontal: 7,
                    paddingVertical: 1,
                  }}
                >
                  <T size={10} bold color={cyan}>
                    Current
                  </T>
                </View>
              )}
              <View style={{ height: '63%', aspectRatio: 1 }}>
                <Shield rank={rank} />
              </View>
              <T size={width < 375 ? 9 : 11} bold={active} color={active ? white : gray}>
                {rank}-Class • {tierBounds[i - 1] ?? 0} – {(tierBounds[i] - 1).toLocaleString('en-IN')}
              </T>
            </View>
          )
        })}
      </View>
      <Tap
        label="Global rank"
        on={() => {
          close()
          go('Rank')
        }}
        style={{ ...center, backgroundColor: track, borderRadius: 8, padding: 6 }}
      >
        <T size={12} color={gray} style={{ textAlign: 'center' }}>
          {own ? 'Your current' : 'Estimated'} score: {own?.score ?? s.estimate.score} / 1000 •{' '}
          {standing(s).toLowerCase()}
        </T>
      </Tap>
      <Btn lightText on={close}>
        Got it
      </Btn>
    </>
  )
}
export function NextSlot({ s, prompt = 'Next quest' }: { s: State; prompt?: string }) {
  const [elapsed, E] = useState(0)
  React.useEffect(() => {
    E(0)
    const start = Date.now(),
      timer = setInterval(() => E(Date.now() - start), 15000)
    return () => clearInterval(timer)
  }, [s.now])
  const slots = hours(s.p.profile),
    now = new Date(s.now + elapsed),
    next = new Date(now)
  if (!slots.length) return <>Reminders off</>
  next.setHours(slots.find((h) => h > now.getHours()) ?? slots[0] + 24, 0, 0, 0)
  const m = Math.max(1, Math.floor((+next - +now) / 60000))
  return (
    <>
      {prompt} in {m >= 60 ? Math.floor(m / 60) + 'h ' : ''}
      {m % 60}m
    </>
  )
}
export function eta(h: number) {
  return h >= 24 ? Math.floor(h / 24) + 'd ' + (h % 24) + 'h' : h + 'h'
}
export function Transmissions({ close, error, ...props }: Props & { close: () => void; error: string }) {
  const { s, go } = props,
    [all, set] = useState(false),
    v = s.battles[s.week],
    m = s.companion.recent[0],
    focus = s.companion.rival
  const earned = s.wallet.entries
    .filter(
      (x) =>
        x.source === 'Budget' && calendar(x.at, s.p.profile.zone) === calendar(s.now, s.p.profile.zone),
    )
    .reduce((a, x) => a + x.amount, 0)
  const earnedXP = s.day.sessions.reduce(
    (total, set) =>
      total + (set.verified && set.exercise === s.plan.exercise ? (set.receipt?.xp ?? 0) : 0),
    0,
  )
  const items = [
    [
      'Hourly Quest',
      s.active ? (
        <NextSlot
          s={s}
          prompt={
            s.day.recovery || s.plan.rest
              ? 'Recovery'
              : s.plan.targets[s.plan.exercise] +
                (s.plan.exercise === 'Plank' ? 's Plank' : ' ' + s.plan.exercise + 's')
          }
        />
      ) : (
        'Programme ended'
      ),
      'Quests',
      earnedXP ? '+' + earnedXP + ' XP' : s.day.done.includes(0) ? 'Complete' : tasks[0],
      Target,
    ],
    [
      focus ? guide[focus].name : 'Companion',
      m?.text ?? (focus ? 'View your training focus' : 'Choose a rival'),
      'Rivals',
      m ? Math.max(0, Math.floor((s.now - m.at) / 60000)) + 'm ago' : 'Rivals',
      MessageSquare,
    ],
    [
      'Weekly Boss',
      v.name + (v.won ? ' cleared' : v.available ? ' ready' : ' in ' + eta(v.remainingHours)),
      'Story',
      'Boss Raid',
      TriangleAlert,
    ],
    [
      'Cashback',
      '+' + '₹' + (earned / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 }) + ' credited',
      'Rewards',
      'Simulated',
      IndianRupee,
    ],
  ] as const
  return (
    <Overlay sheet close={close}>
      <View style={{ ...between, paddingHorizontal: 14, minHeight: 46 }}>
        <Head size={18}>Alerts</Head>
        <Tap label="Close alerts" on={close}>
          <T color={gray} size={14}>
            Close
          </T>
        </Tap>
      </View>
      {!!error && <T>{error}</T>}
      {all ? (
        <View style={{ padding: 14, gap: 14 }}>
          <Reminders {...props} />
        </View>
      ) : (
        items.map(([title, text, route, info, Icon], i) => {
          const hue = i === 0 || i === 3 ? cyan : gray
          return (
            <Tap
              key={route}
              label={title}
              on={() => go(route)}
              style={{ ...row, ...line, paddingHorizontal: 13, paddingVertical: 12, minHeight: 59 }}
            >
              <View
                style={{
                  ...center,
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: hue + '20',
                }}
              >
                <Icon size={17} color={hue} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <T size={14} bold>
                  {title}
                </T>
                <T size={12} color={gray}>
                  {text}
                </T>
              </View>
              <T size={11} color={hue} style={{ maxWidth: '32%', textAlign: 'right' }}>
                {info}
              </T>
            </Tap>
          )
        })
      )}
      <Tap style={{ ...center, ...line, minHeight: 48 }} on={() => set(!all)}>
        <T color={gray} bold size={14}>
          {all ? 'Summary' : 'View All Alerts'}
        </T>
      </Tap>
    </Overlay>
  )
}
