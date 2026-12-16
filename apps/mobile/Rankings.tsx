import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Crown, ChartNoAxesColumn, ChevronRight } from 'lucide-react-native'
import { classes } from '../../packages/rules'
import { api, type Props } from './client'
import {
  T,
  Note,
  Title,
  Btn,
  Tap,
  Avatar,
  Item,
  Card,
  Field,
  Choices,
  green,
  gray,
  white,
  row,
  between,
  center,
  line,
  border,
} from './ui'
export function Rankings({ s, go, run }: Props) {
  const own = s.history[0]
  const [rank, R] = useState<string>(own?.rank ?? s.estimate.rank),
    [search, Q] = useState(''),
    [page, P] = useState(0),
    [at, A] = useState<number>(),
    [data, D] = useState<any>(),
    [profile, F] = useState<any>(),
    [error, E] = useState('')
  useEffect(() => {
    let current = true
    D(undefined)
    E('')
    const timer = setTimeout(
      () =>
        api('board', { rank, search, page, at })
          .then((d) => {
            if (current) D(d)
          })
          .catch((e) => {
            if (current) E(e.message)
          }),
      180,
    )
    return () => {
      clearTimeout(timer)
      current = false
    }
  }, [rank, search, page, at])
  if (profile)
    return (
      <>
        <View style={{ ...center, gap: 12 }}>
          <Avatar index={profile.avatar} size={94} />
          <Title>{profile.name}</Title>
          <T color={green}>
            Class {rank} · #{profile.position} of {profile.population}
          </T>
        </View>
        <Card>
          <Title>{profile.score} / 1,000</Title>
          <T>{profile.consistency}% consistent</T>
          {profile.method && (
            <>
              <T>{profile.method} · Bodyweight training</T>
              <Note>
                {profile.medals} medals · Attributes {profile.attributes.join(' / ')}
              </Note>
            </>
          )}
        </Card>
        {!profile.me && (
          <Btn
            ghost
            on={() =>
              run(async () => {
                await api('report', { name: profile.name, reason: 'Review username or avatar' })
                F(undefined)
                E('Report submitted.')
              })
            }
          >
            Report username or avatar
          </Btn>
        )}
        <Btn on={() => F(undefined)}>Return to rankings</Btn>
      </>
    )
  return (
    <>
      <View style={{ ...row, gap: 5 }}>
        {classes.map((x) => (
          <Tap
            key={x}
            on={() => {
              R(x)
              P(0)
            }}
            style={{
              ...center,
              flex: 1,
              minHeight: 40,
              borderRadius: 10,
              borderColor: rank === x ? green : border,
              borderWidth: rank === x ? 2 : 1,
              backgroundColor: rank === x ? '#17351f' : '#101012',
            }}
          >
            <T size={x.length > 2 ? 13 : 16} color={rank === x ? green : white} bold={rank === x}>
              {x}
            </T>
          </Tap>
        ))}
      </View>
      <Card style={{ gap: 0, padding: 0, marginTop: 12 }}>
        <View style={{ ...row, padding: 15, gap: 7 }}>
          <T size={13} style={{ width: 25, textAlign: 'center' }}>
            #
          </T>
          <View style={{ flex: 1 }}>
            <Note>Player</Note>
          </View>
          <Note>Score</Note>
          <T size={13} color={gray}>
            Consistency
          </T>
        </View>
        {data?.rows.map((r: any) => (
          <Tap
            key={r.name}
            on={() => F(r)}
            style={{
              ...line,
              ...row,
              gap: 7,
              padding: 11,
              minHeight: 60,
              backgroundColor: r.me ? '#1a301f' : 'transparent',
            }}
          >
            <View style={{ width: 26, ...center }}>
              {r.position === 1 ? <Crown color="#ffcc73" size={20} /> : <Note>{r.position}</Note>}
            </View>
            <Avatar index={r.avatar} size={32} />
            <View style={{ flex: 1 }}>
              <T size={14} bold>
                {r.me ? 'You' : r.name}
              </T>
              {r.move != null && (
                <Note>
                  {r.move > 0 ? '+' : ''}
                  {r.move} places
                </Note>
              )}
            </View>
            <T size={15} style={{ width: 44 }}>
              {r.score}
            </T>
            <T size={15} style={{ width: 42 }}>
              {r.consistency}%
            </T>
            <ChevronRight size={15} color={gray} />
          </Tap>
        ))}
        {!data?.rows.length && (
          <View style={{ ...line, padding: 25, gap: 9, ...center }}>
            <Crown size={30} color={gray} />
            <Title>
              {error
                ? 'Rankings unavailable'
                : !data
                  ? 'Loading…'
                  : search
                    ? 'No matches'
                    : 'No ranked players yet'}
            </Title>
            <Note>
              {error || 'Official positions are published on the 13th for eligible public players.'}
            </Note>
          </View>
        )}
      </Card>
      {own?.position && own.listed === 1 && (
        <Note>
          Your official position · {own.rank} #{own.position} of {own.population} · Top{' '}
          {Math.ceil((100 * own.position) / own.population)}%
        </Note>
      )}
      <Tap on={() => go('Assessment')}>
        <Card style={row}>
          <ChartNoAxesColumn size={34} color={green} />
          <View style={{ flex: 1 }}>
            <T size={15}>Next Rank Assessment</T>
            <Title>
              {new Date(s.next).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}
            </Title>
          </View>
          <ChevronRight size={20} color={gray} />
        </Card>
      </Tap>
      <Field
        title="Search public players"
        value={search}
        set={(x) => {
          Q(x)
          P(0)
        }}
      />
      {data?.runs.length > 1 && (
        <Choices
          items={data.runs.map((t: number) => new Date(t).toLocaleDateString())}
          value={new Date(at ?? data.runs[0]).toLocaleDateString()}
          set={(v) => {
            A(data.runs.find((t: number) => new Date(t).toLocaleDateString() === v))
            P(0)
          }}
        />
      )}
      {page > 0 && (
        <Btn ghost on={() => P(page - 1)}>
          Previous page
        </Btn>
      )}
      {data?.total > (page + 1) * 20 && (
        <Btn ghost on={() => P(page + 1)}>
          Next page
        </Btn>
      )}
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
