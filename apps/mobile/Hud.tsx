import React, { useState } from 'react'
import { View, Modal, ScrollView, Pressable, useWindowDimensions } from 'react-native'
import Svg, { Defs, LinearGradient, Stop, Path, Text as Glyph } from 'react-native-svg'
import { UserRound } from 'lucide-react-native'
import { classes, tierBounds, tasks, calendar } from '../../packages/rules'
import { Frame, Label, Brand, Bar, Tap, Btn, between, row, center, line, white, border, T } from './ui'
import { cyan, accents, monoBold, surface } from './theme'
import { Wash, glow } from './Glass'
import { Reminders } from './Profile'
import type { State, Props } from './client'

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
export function Header({ s, go }: Pick<Props, 's' | 'go'>) {
  const count = s.p.signals?.filter((m) => !m.read).length ?? 0
  const key = {
    ...center,
    backgroundColor: surface,
    borderWidth: 1,
    borderColor: border,
    borderRadius: 6,
    height: 32,
  }
  return (
    <View
      style={{
        ...between,
        backgroundColor: '#060e16',
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderColor: border,
        minHeight: 58,
      }}
    >
      <Tap label="Dashboard" on={() => go('Home')}>
        <Brand />
      </Tap>
      <View style={{ ...row, gap: 3 }}>
        <Tap label="Notifications" on={() => go('Reminders')}>
          <View style={{ ...key, ...row, gap: 4, paddingHorizontal: 7 }}>
            <Label strong size={14} color="#96ddff">
              [!]
            </Label>
            <Label size={13}>{String(count).padStart(2, '0')}</Label>
          </View>
        </Tap>
        <Tap label="Player profile" style={{ ...center, width: 44 }} on={() => go('Profile')}>
          <View style={{ ...key, width: 32 }}>
            <UserRound color="#abd6e9" size={18} />
          </View>
        </Tap>
      </View>
    </View>
  )
}
export function Status({ s, go, compact = false }: { s: State; go: Props['go']; compact?: boolean }) {
  const [tiers, set] = useState(false)
  const xp = s.stats.xp % 250
  const small = useWindowDimensions().width < 370
  return (
    <View
      style={{
        ...between,
        marginHorizontal: -16,
        marginTop: -16,
        paddingHorizontal: 16,
        paddingVertical: compact ? 6 : 14,
        borderBottomWidth: 1,
        borderColor: border,
      }}
    >
      <Wash from="#121d28" to="#0b141e" />
      <Tap label="Open progression" on={() => go('Progress')} style={{ flex: 1, gap: 5 }}>
        <Label color={white} size={small ? 11 : 13} strong style={{ flexShrink: 1 }}>
          [ PLAYER: {s.p.profile.name} ]
        </Label>
        {!compact && (
          <>
            <View style={{ ...between, gap: 3 }}>
              <Label size={10}>LV. {s.stats.level}</Label>
              <Label color={white} size={10}>
                XP {xp} / 250
              </Label>
              {!small && <Label size={10}>[{+(xp / 2.5).toFixed(1)}%]</Label>}
            </View>
            <Bar height={6} value={xp / 2.5} />
          </>
        )}
      </Tap>
      <Tap label="Rank tiers" on={() => set(true)} style={{ ...center }}>
        <View
          style={{
            ...center,
            paddingHorizontal: small ? 6 : 11,
            paddingVertical: 6,
            gap: 2,
            borderColor: cyan,
            borderWidth: 1.3,
            backgroundColor: '#163447',
            boxShadow: '0 0 15px #38c5ff45',
            borderRadius: 6,
          }}
        >
          <Label size={small ? 11 : 13} color={cyan} strong>
            {rankText(s)}
          </Label>
          {!compact && <Label size={small ? 9 : 10}>[ {standing(s)} ]</Label>}
        </View>
      </Tap>
      {compact && <Label>LV. {s.stats.level}</Label>}
      {tiers && (
        <Overlay close={() => set(false)}>
          <Tiers s={s} close={() => set(false)} go={go} />
        </Overlay>
      )}
    </View>
  )
}
export function RecoveryStrip({ s, go }: Pick<Props, 's' | 'go'>) {
  const cap = s.p.paid ? 300000 : 34200
  return (
    <Tap
      on={() => go('Rewards')}
      label="CASHBACK"
      style={{ ...line, ...center, minHeight: 33, backgroundColor: surface }}
    >
      <Label size={10}>
        {s.p.paid ? 'Cashback recovered' : 'Trial credits'}:{' '}
        <T size={10} style={{ fontFamily: monoBold }}>
          {money(s.wallet.earned)} / {money(cap)}
        </T>{' '}
        [ {Math.floor((100 * s.wallet.earned) / cap)}% ] · SIM
      </Label>
    </Tap>
  )
}
function Overlay({
  children,
  close,
  narrow = false,
}: {
  children: React.ReactNode
  close: () => void
  narrow?: boolean
}) {
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={{ ...center, flex: 1, backgroundColor: '#01050a99' }}>
        <Pressable
          aria-label="Dismiss"
          style={{ position: 'absolute', width: '100%', height: '100%' }}
          onPress={close}
        />
        <View style={{ width: narrow ? '85%' : '93%', maxWidth: 460, maxHeight: '88%' }}>
          <Frame style={{ padding: 0, boxShadow: '0 0 26px #33c5ff40' }}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 14, gap: 14 }}
            >
              {children}
            </ScrollView>
          </Frame>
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
      {n > 4 && (
        <Path
          d="M20 35L17 9L35 19L32 3L50 18L68 3L65 19L83 9L80 35Z"
          fill={'url(#' + id + ')'}
          stroke={c}
        />
      )}
      {Array.from({ length: 1 + Math.ceil(n / 2) }, (_, i) => (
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
        d="M50 10L83 29V69L50 91L17 69V29Z"
        fill={'url(#' + id + ')'}
        stroke="#07121a"
        strokeWidth={2}
      />
      <Path d="M50 18L76 33V65L50 82L24 65V33Z" fill="#05091c" stroke={c} strokeWidth={2} />
      <Path d="M50 20L74 34V64L50 80L26 64V34Z" fill={c} opacity={0.35} />
      <Path d="M18 29L50 11V18L24 33Z" fill="white" opacity={0.6} />
      <Glyph
        x="50"
        y={rank.length === 1 ? 63 : 58}
        fontFamily={monoBold}
        fontSize={rank.length === 1 ? 37 : rank.length === 2 ? 29 : 22}
        fill={'url(#' + id + ')'}
        textAnchor="middle"
      >
        {rank}
      </Glyph>
    </Svg>
  )
}
function Tiers({ s, close, go }: { s: State; close: () => void; go: Props['go'] }) {
  const own = s.history[0],
    small = useWindowDimensions().width < 370
  return (
    <>
      <Label
        size={small ? 14 : 17}
        strong
        color={cyan}
        style={{ ...glow, textAlign: 'center', marginVertical: 7 }}
      >
        [ GLOBAL RANK TIER SYSTEM ]
      </Label>
      <View
        style={{
          ...line,
          ...center,
          paddingVertical: 11,
          borderBottomWidth: 1,
          borderColor: border,
          gap: 4,
        }}
      >
        <Label size={10}>Monthly reassessment • 13th UTC</Label>
        <Label size={10}>Based on verified fitness performance</Label>
      </View>
      <View style={{ ...row, flexWrap: 'wrap', justifyContent: 'space-between', gap: 0, rowGap: 9 }}>
        {classes.map((rank, i) => {
          const c = accents[rank],
            active = own?.rank === rank
          return (
            <View
              key={rank}
              style={{
                ...center,
                width: '23.6%',
                paddingVertical: 8,
                gap: 3,
                backgroundColor: c + '22',
                borderRadius: 7,
                borderWidth: 1.5,
                borderColor: active ? cyan : c + '99',
                boxShadow: active ? '0 0 15px #36bdff80' : undefined,
              }}
            >
              <Label color={cyan} size={8}>
                {active ? 'CURRENT' : ' '}
              </Label>
              <View style={{ width: '94%', aspectRatio: 1 }}>
                <Shield rank={rank} />
              </View>
              <Label size={10} color={white}>
                {rank}-CLASS
              </Label>
              <Label size={9}>
                {tierBounds[i - 1] ?? 0}–{tierBounds[i] - 1}
              </Label>
            </View>
          )
        })}
      </View>
      <Tap
        label="Global rank"
        style={{
          ...center,
          gap: 6,
          borderColor: border,
          borderWidth: 1,
          paddingVertical: 12,
          backgroundColor: '#163044',
          borderRadius: 6,
        }}
        on={() => {
          close()
          go('Rank')
        }}
      >
        <Label color={white} strong size={13}>
          [ {own ? 'CURRENT' : 'ESTIMATED'} SCORE: {own?.score ?? s.estimate.score} / 1000 ]
        </Label>
        <Label size={10}>
          {rankText(s)} • {standing(s)}
        </Label>
        <Label size={10}>
          Next assessment •{' '}
          {new Date(s.next).toLocaleDateString('en-GB', {
            month: 'short',
            day: 'numeric',
            timeZone: 'UTC',
          })}{' '}
          UTC
        </Label>
        <Label color={cyan}>View global rankings ›</Label>
      </Tap>
      <Btn on={close}>[ CLOSE // CONFIRM ]</Btn>
    </>
  )
}
export function Transmissions({ close, error, ...props }: Props & { close: () => void; error: string }) {
  const { s, go } = props,
    [all, set] = useState(false)
  const v = s.battles[s.week],
    next = tasks.find((_, i) => !s.day.done.includes(i))
  const earned = s.wallet.entries
    .filter(
      (x) =>
        x.source === 'Budget' && calendar(x.at, s.p.profile.zone) === calendar(s.now, s.p.profile.zone),
    )
    .reduce((a, x) => a + x.amount, 0)
  const items = [
    [
      'Quest',
      s.active ? (next ? 'Next objective · ' + next : 'Daily quests cleared') : 'Programme ended',
      'Quests',
    ],
    [
      'Rival',
      s.companion.recent[0]?.text ??
        (s.companion.rival ? 'View your training focus' : 'Select your training focus'),
      'Rivals',
    ],
    ['Boss', v.name + ' • ' + (v.won ? 'Cleared' : v.progress + '% preparation'), 'Story'],
    ['Reward', 'Today · +' + money(earned) + ' / ' + money(s.wallet.earned) + ' total (sim)', 'Rewards'],
  ]
  return (
    <Overlay close={close} narrow={!all}>
      <View style={{ ...center, gap: 5 }}>
        <Label strong color={cyan} size={17} style={glow}>
          [ ! SYSTEM ALERT ]
        </Label>
        <Label size={10}>[ Incoming transmissions ]</Label>
      </View>
      {!!error && <T>{error}</T>}
      {all ? (
        <Reminders {...props} />
      ) : (
        <View style={{ gap: 8 }}>
          {items.map(([title, text, route]) => (
            <Tap
              key={title}
              on={() => go(route)}
              style={{
                gap: 4,
                padding: 10,
                borderWidth: 1,
                borderColor: '#305b73',
                borderLeftWidth: 3,
                borderLeftColor: cyan,
                borderRadius: 5,
                backgroundColor: '#163044',
              }}
            >
              <Label color={cyan}>[ {title} ]</Label>
              <Label
                color={white}
                size={12}
                style={{ textTransform: title === 'Rival' ? 'none' : 'uppercase' }}
              >
                {text}
              </Label>
            </Tap>
          ))}
        </View>
      )}
      <View style={row}>
        <View style={{ flex: 1 }}>
          <Btn ghost on={() => set(!all)}>
            {all ? 'Summary' : 'View all'}
          </Btn>
        </View>
        <Tap
          label="Close alerts"
          on={close}
          style={{ ...center, flex: 1, borderRadius: 6, borderWidth: 1, borderColor: border }}
        >
          <Label strong color={white} size={13}>
            [ Close ]
          </Label>
        </Tap>
      </View>
    </Overlay>
  )
}
