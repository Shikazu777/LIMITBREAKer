import { rankText, standing } from './Hud'
import React, { useEffect, useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import { Crown, Info } from 'lucide-react-native'
import { classes, cutoff } from '../../packages/rules'
import { definitions } from '../../packages/progression'
import { api, type Props } from './client'
import {
  Avatar,
  Bar,
  Btn,
  Card,
  Choices,
  Field,
  Head,
  Label,
  Note,
  Window,
  Reveal,
  T,
  Tap,
  Title,
  between,
  border,
  center,
  gray,
  line,
  row,
  useTheme,
  white,
} from './ui'
import { surface, radius } from './theme'
type Entry = {
  name: string
  avatar: number
  position: number
  population: number
  me: boolean
  consistency: number
  score: number
  move: number | null
  skills?: number[]
  method?: string
  medals?: number
}
type Data = { rows: Entry[]; runs: number[]; total: number }
const stamp = (t: number) =>
  new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })
function Leader({
  r,
  rank,
  open,
  toggle,
  run,
}: {
  r: Entry
  rank: string
  open: boolean
  toggle: () => void
  run: Props['run']
}) {
  const { accent, tint, ink } = useTheme()
  const [reported, R] = useState(false)
  const small = useWindowDimensions().width < 370
  const crown = ['#FFD573', '#CFD7EB', '#DFA67F'][r.position - 1]
  return (
    <Card
      style={{
        padding: 0,
        gap: 0,
        borderColor: open || r.me ? accent : border,
        backgroundColor: r.me ? tint : '#152838',
      }}
    >
      <Tap
        on={toggle}
        label={'Player ' + r.name}
        expanded={open}
        style={{ ...row, gap: 6, paddingHorizontal: 9, minHeight: 55, paddingVertical: 6 }}
      >
        <Label size={small ? 11 : 13} color={crown ?? (r.me ? ink : gray)} strong>
          [ #{r.position} ]
        </Label>
        {!!crown && !small && <Crown size={14} color={crown} fill={crown} />}
        <View style={{ flex: 1 }}>
          <Label strong size={small ? 11 : 13} color={white}>
            {r.name}
          </Label>
          {!!r.move && (
            <Label size={10}>
              {r.move > 0 ? '↑' : '↓'} {Math.abs(r.move)}
            </Label>
          )}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Label strong size={12} color={white}>
            {r.score} / 1000
          </Label>
          <Label size={9}>Consistency: {r.consistency}%</Label>
        </View>
      </Tap>
      {open && (
        <Reveal>
          <View style={{ ...line, padding: 12, gap: 10 }}>
            <View style={row}>
              <Avatar index={r.avatar} size={44} />
              <View style={{ flex: 1 }}>
                <Label color={ink}>Public player profile</Label>
                <Title>{r.name}</Title>
              </View>
            </View>
            {r.skills && r.method ? (
              <>
                <Note>
                  Bodyweight training · {r.method} · {r.medals} medals
                </Note>
                {r.skills.map((level, i) => (
                  <View style={row} key={i}>
                    <T size={12} style={{ width: 94 }}>
                      {definitions[i].name}
                    </T>
                    <View style={{ flex: 1 }}>
                      <Bar value={(100 * level) / Math.max(...r.skills!, 10)} />
                    </View>
                    <Label>Lv {level}</Label>
                  </View>
                ))}
              </>
            ) : (
              <Note>This player keeps training details private.</Note>
            )}
            {!r.me && (
              <Tap
                disabled={reported}
                on={() =>
                  run(async () => {
                    await api('report', { name: r.name, reason: 'Review username or avatar' })
                    R(true)
                  })
                }
              >
                <Note>{reported ? 'Report submitted' : 'Report username or avatar'}</Note>
              </Tap>
            )}
          </View>
        </Reveal>
      )}
    </Card>
  )
}
export function Rankings({ s, go, run }: Props) {
  const { accent, ink, tint } = useTheme()

  const own = s.history[0],
    placed = own?.listed === 1 && own.position
  const [rank, R] = useState<string>(own?.rank ?? 'E'),
    [search, Q] = useState(''),
    [page, P] = useState(0),
    [at, A] = useState<number>(),
    [data, D] = useState<Data>(),
    [profile, F] = useState(''),
    [error, E] = useState('')
  useEffect(() => {
    let current = true
    D(undefined)
    E('')
    F('')
    const timer = setTimeout(
      () =>
        api('board', { rank, search, page, at })
          .then((d) => {
            if (current) D(d)
          })
          .catch((e) => {
            if (current) E(e.message)
          }),
      160,
    )
    return () => {
      clearTimeout(timer)
      current = false
    }
  }, [rank, search, page, at, s.history[0]?.at, s.p.profile.public])
  useEffect(() => {
    if (own?.rank) {
      R(own.rank)
      P(0)
    }
  }, [own?.rank])
  const period = at ?? data?.runs[0] ?? cutoff(s.now)
  return (
    <>
      <Window title={'My ranking • ' + (s.p.profile.public ? 'Public' : 'Private') + ' profile'}>
        <View style={between}>
          <Head size={20} style={{ flex: 1, textTransform: 'uppercase' }}>
            {s.p.profile.name}
          </Head>
          <View
            style={{
              ...center,
              padding: 6,
              borderWidth: 1,
              borderRadius: 6,
              borderColor: accent,
              backgroundColor: tint,
              gap: 2,
            }}
          >
            <Label color={ink} size={12} strong>
              {rankText(s)}
            </Label>
            <Label size={10}>{standing(s)}</Label>
          </View>
        </View>
        <View style={{ ...between, ...line, paddingTop: 8, flexWrap: 'wrap' }}>
          <Label size={10}>Score: {own?.score ?? '—'} / 1000</Label>
          <Label size={10}>
            Consistency: {own ? own.consistency + '%' : '—'} • CP {s.stats.combatPower}
          </Label>
        </View>
        <Bar value={(own?.score ?? 0) / 10} />
        <Tap label="Assessment rules" on={() => go('Assessment')} style={{ ...between, minHeight: 32 }}>
          <Label size={10}>Reassessment: {stamp(s.next)} • Verified training</Label>
          <Info size={16} color={gray} />
        </Tap>
      </Window>
      <View style={{ ...row, flexWrap: 'wrap', gap: 4 }}>
        {classes.map((x) => (
          <Tap
            key={x}
            selected={x === rank}
            on={() => {
              R(x)
              P(0)
            }}
            style={{
              ...center,
              flex: 1,
              borderWidth: 1,
              borderRadius: radius.chip,
              borderColor: rank === x ? accent : border,
              backgroundColor: rank === x ? tint : surface,
            }}
          >
            <Head size={x.length > 2 ? 13 : 16} color={rank === x ? ink : gray}>
              {x}
            </Head>
          </Tap>
        ))}
      </View>
      <Window
        title={
          rank +
          '-class leaderboard – ' +
          (data ? data.total.toLocaleString() + (search ? ' matches' : ' players') : '…')
        }
      >
        {data?.rows.map((r) => (
          <Leader
            key={r.name}
            r={r}
            rank={rank}
            run={run}
            open={profile === r.name}
            toggle={() => F(r.name === profile ? '' : r.name)}
          />
        ))}
        {!data?.rows.length && (
          <Card>
            <Title>
              {error
                ? 'Rankings unavailable'
                : !data
                  ? 'Loading…'
                  : search
                    ? 'No matches'
                    : 'No ranked players yet'}
            </Title>
            <Note>{error || 'Eligible players who opt in appear here on the 13th.'}</Note>
          </Card>
        )}
        {!!placed &&
          own.rank === rank &&
          period === own.at &&
          data &&
          !search &&
          !data.rows.some((r) => r.me) && (
            <Tap
              on={() => P(Math.floor((own.position - 1) / 20))}
              style={{
                ...between,
                borderColor: accent,
                borderWidth: 1,
                backgroundColor: tint,
                padding: 9,
                borderRadius: 6,
              }}
            >
              <Label color={ink}>#{own.position}</Label>
              <Label color={white} style={{ flex: 1 }}>
                {s.p.profile.name} (you)
              </Label>
              <Label color={white}>{own.score} / 1000</Label>
            </Tap>
          )}
        <Label size={10}>
          {stamp(cutoff(period, -1))} – {stamp(period)} UTC
        </Label>
      </Window>
      <Field
        title="Search public players"
        value={search}
        set={(x) => {
          Q(x)
          P(0)
        }}
      />
      {data && data.runs.length > 1 && (
        <Choices
          items={data.runs.map((x) => new Date(x).toLocaleDateString())}
          value={new Date(period).toLocaleDateString()}
          set={(x) => {
            A(data.runs.find((t) => new Date(t).toLocaleDateString() === x))
            P(0)
          }}
        />
      )}
      {page > 0 && (
        <Btn ghost on={() => P(page - 1)}>
          Previous page
        </Btn>
      )}
      {data && data.total > (page + 1) * 20 && (
        <Btn ghost on={() => P(page + 1)}>
          Next page
        </Btn>
      )}
      <Window title="Monthly score" aside={<Label>Provisional</Label>}>
        <Head size={26} color={ink}>
          {s.estimate.score} / 1,000
        </Head>
        {s.estimate.breakdown.map((f) => (
          <View key={f.name} style={row}>
            <T size={14} style={{ width: 90 }}>
              {f.name}
            </T>
            <View style={{ flex: 1 }}>
              <Bar value={(100 * f.points) / f.max} />
            </View>
            <Label style={{ width: 74, textAlign: 'right' }}>
              {f.points} / {f.max}
            </Label>
          </View>
        ))}
      </Window>
      <Btn ghost on={() => go('Privacy')}>
        Public profile settings
      </Btn>
    </>
  )
}
export function Assessment({ s }: Props) {
  return (
    <>
      <Card>
        <Note>PROVISIONAL · CLASS {s.estimate.rank}</Note>
        <T size={34} bold>
          {s.estimate.score} / 1,000
        </T>
        <T>Next assessment · {new Date(s.next).toLocaleString()}</T>
        <Note>
          Every month on the 13th at 00:00 UTC. You need seven days in the programme and three verified
          training days in the assessment period. Public positions require opt-in.
        </Note>
      </Card>
      <Card>
        <Title>How the score works</Title>
        {[
          'Verified performance 30%',
          'Consistency 25%',
          'Improvement 20%',
          'Balanced training 15%',
          'Recovery 10%',
        ].map((x) => (
          <T key={x}>{x}</T>
        ))}
        <Note>Game score only. Purchases and simulated rewards have no effect.</Note>
      </Card>
      <Title>Rank history</Title>
      {!s.history.length && <Note>No official assessments yet.</Note>}
      {s.history.map((h, i) => {
        const prev = s.history[i + 1]
        return (
          <Card key={h.at}>
            <Note>{new Date(h.at).toLocaleDateString()}</Note>
            <Title>
              {h.rank} {h.position ? '#' + h.position : 'Private'} · {h.score} points
            </Title>
            {prev && (
              <T>
                {prev.rank === h.rank
                  ? prev.position && h.position
                    ? 'Position change ' + (prev.position - h.position)
                    : 'Same class'
                  : (prev.score < h.score ? 'Promoted from ' : 'Moved from ') + prev.rank}
              </T>
            )}
          </Card>
        )
      })}
    </>
  )
}
