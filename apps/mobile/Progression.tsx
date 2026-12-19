import { white } from './ui'
import { cyan } from './theme'
import React, { useState } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Polygon, Line, Text as SvgText } from 'react-native-svg'
import { definitions, attributeStep, lessons } from '../../packages/progression'
import { mono } from './theme'
import {
  T,
  Head,
  Title,
  Note,
  Label,
  Tap,
  Bar,
  Card,
  Window,
  Sections,
  Metric,
  Btn,
  between,
  row,
  border,
  gray,
  useTheme,
} from './ui'
import type { State, Props } from './client'
function Radar({ s }: { s: State }) {
  const levels = s.stats.skills.map((x) => x.level),
    max = Math.max(...levels, 10) * 1.12
  function point(i: number, r: number) {
    const a = (i * Math.PI) / 4
    return [140 + r * Math.sin(a), 121 - r * Math.cos(a)]
  }
  function points(values: number[]) {
    return values.map((r, i) => point(i, r).join(',')).join(' ')
  }
  const low = Math.min(...levels) / max < 0.43
  return (
    <View style={{ height: 244 }}>
      <Svg
        viewBox="0 0 280 242"
        width="100%"
        height="100%"
        accessibilityLabel="Relative attribute levels"
      >
        {[18, 36, 54, 72, 90].map((r) => (
          <Polygon
            key={r}
            points={points(levels.map(() => r))}
            stroke="#2c5269"
            strokeWidth={1}
            fill="none"
          />
        ))}
        {levels.map((_, i) => {
          const [x, y] = point(i, 90)
          return <Line key={i} x1={140} y1={121} x2={x} y2={y} stroke="#315164" />
        })}
        <Polygon
          points={points(levels.map((l) => (l * 90) / max))}
          fill={cyan}
          fillOpacity={0.21}
          stroke={cyan}
          strokeWidth={2}
        />
        {levels.map((l, i) => {
          const [x, y] = point(i, (l * 90) / max),
            [a, b] = point(i, 108)
          return (
            <React.Fragment key={i}>
              <Circle cx={x} cy={y} r={8} fill={cyan} opacity={0.13} />
              <Circle cx={x} cy={y} r={4} fill={cyan} />
              <SvgText x={a} y={b - 2} textAnchor="middle" fill={gray} fontFamily={mono} fontSize={11}>
                {definitions[i].short}
              </SvgText>
              <SvgText x={a} y={b + 11} textAnchor="middle" fill={cyan} fontFamily={mono} fontSize={12}>
                {l}
              </SvgText>
            </React.Fragment>
          )
        })}
      </Svg>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          ...(low ? { right: 0, bottom: 0 } : { alignSelf: 'center', top: 105 }),
          alignItems: 'center',
          borderRadius: 5,
          backgroundColor: '#0d2131e6',
          paddingHorizontal: 5,
          paddingVertical: 3,
        }}
      >
        <Label size={9}>Combat power</Label>
        <Label color={white} size={11}>
          {s.stats.combatPower.toLocaleString()}
        </Label>
      </View>
    </View>
  )
}
function Skill({ s, i }: { s: State; i: number }) {
  const [open, O] = useState(i < 2)
  const v = s.stats.skills[i],
    def = definitions[i],
    next = (Math.floor(v.xp / attributeStep) + 1) * attributeStep
  return (
    <View style={{ gap: 4 }}>
      <Tap label={def.name + ' details'} expanded={open} on={() => O(!open)} style={{ gap: 5 }}>
        <View style={between}>
          <Head size={15} style={{ flex: 1, textTransform: 'uppercase' }}>
            {v.name} — LV. {v.level}
          </Head>
          <Label size={10}>
            [ {v.xp} / {next} XP ] {open ? '−' : '+'}
          </Label>
        </View>
        <Bar height={6} value={(100 * v.xp) / next} />
      </Tap>
      {open && (
        <View
          style={{ borderLeftWidth: 1, borderColor: border, gap: 7, marginLeft: 5, paddingLeft: 10 }}
        >
          {def.parts
            .map((name, j) => ({ name, j }))
            .sort((a, b) => v.parts[b.j] - v.parts[a.j])
            .map(({ name, j }) => {
              const amount = v.parts[j],
                pct = v.xp ? Math.round((100 * amount) / v.xp) : 0
              return (
                <View key={name} style={{ ...row, gap: 6 }}>
                  <View style={{ width: 9, height: 1, backgroundColor: border, marginLeft: -10 }} />
                  <Label size={10} color={white} style={{ flex: 1 }}>
                    {name}
                  </Label>
                  <View style={{ width: '36%', gap: 2 }}>
                    <Label size={10} style={{ textAlign: 'right' }}>
                      {amount ? amount + ' XP • ' + pct + '%' : 'No data'}
                    </Label>
                    <Bar height={3} value={pct} />
                  </View>
                </View>
              )
            })}
          <Note>{def.help}</Note>
          <Label size={10}>+{v.recent} XP this period</Label>
        </View>
      )}
    </View>
  )
}
export function Progression({ s, go, save }: Props) {
  const [tab, S] = useState('Overview'),
    { ink } = useTheme(),
    { stats } = s
  return (
    <>
      <Tap
        label="Assessment rules"
        on={() => go('Assessment')}
        style={{
          ...between,
          borderColor: border,
          borderWidth: 1,
          borderRadius: 6,
          backgroundColor: '#101e2a',
          paddingHorizontal: 10,
        }}
      >
        <Label size={10} style={{ flex: 1 }}>
          [ Reassessment •{' '}
          {new Date(s.next).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            timeZone: 'UTC',
          })}{' '}
          • {Math.ceil((s.next - s.now) / 86400000)}d ]
        </Label>
        <Label color={white}>{s.estimate.score} / 1000</Label>
      </Tap>
      {tab === 'Overview' && (
        <Window title="Attribute telemetry – Octagon radar">
          <Radar s={s} />
        </Window>
      )}
      <Sections items={['Overview', 'History', 'Learning']} value={tab} set={S} />
      {tab === 'Overview' ? (
        <>
          <Window title="Attribute experience breakdown">
            {definitions.map((a, i) => (
              <Skill key={a.name} i={i} s={s} />
            ))}
          </Window>
          <Note>
            Each 10 XP adds one attribute level. Subskills show their share of earned XP. Combat power is
            the sum of your eight levels × 10.
          </Note>
          <View style={row}>
            <Metric name="Total XP" value={stats.xp} />
            <Metric name="This period" value={'+' + stats.period} color={ink} />
            <Metric name="Player level" value={stats.level} />
          </View>
        </>
      ) : tab === 'History' ? (
        <>
          <Card>
            <Title>XP by activity day</Title>
            {!stats.daily.length && <Note>Complete your first quest to start tracking.</Note>}
            {stats.daily
              .slice(-14)
              .reverse()
              .map((d) => (
                <View key={d.at} style={row}>
                  <Label>
                    {new Date(d.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </Label>
                  <View style={{ flex: 1 }}>
                    <Bar value={(100 * d.xp) / 105} />
                  </View>
                  <T size={13}>{d.xp} XP</T>
                </View>
              ))}
            <Note>
              Quest and verified exercise XP only. Battle and lesson bonuses are included in total XP.
            </Note>
          </Card>
          <Btn on={() => go('Records')}>Personal records & training history</Btn>
          <Btn ghost on={() => go('Assessment')}>
            Monthly assessments
          </Btn>
        </>
      ) : (
        <>
          <Note>
            Earn 5 XP and 5 Knowledge XP for each new check. These do not increase physical attributes.
          </Note>
          {lessons.map((l, i) => (
            <Card key={i}>
              <Label>Learning check 0{i + 1}</Label>
              <Title>{l.question}</Title>
              {s.p.lessons?.[i] ? (
                <T color={ink}>✓ {l.options[l.correct]} · Completed</T>
              ) : (
                l.options.map((x, j) => (
                  <Btn
                    key={j}
                    ghost
                    disabled={!s.active}
                    on={() => save('lesson', { index: i, answer: j })}
                  >
                    {x}
                  </Btn>
                ))
              )}
            </Card>
          ))}
        </>
      )}
    </>
  )
}
