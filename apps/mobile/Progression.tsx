import React, { useState } from 'react'
import { View } from 'react-native'
import Svg, { Line, Polygon, Text as SvgText } from 'react-native-svg'
import { attributeStep, definitions, lessons } from '../../packages/progression'
import { classes, tierBounds } from '../../packages/rules'
import type { Props, State } from './client'
import { rankText, standing } from './Hud'
import { cyan, mono } from './theme'
import {
  Bar,
  Btn,
  Card,
  Head,
  Label,
  Metric,
  Note,
  T,
  Tap,
  Title,
  Window,
  between,
  border,
  gray,
  row,
  usePageHeight,
  useTheme,
  white,
} from './ui'
function Radar({ s }: { s: State }) {
  const page = usePageHeight(s.demo)
  const axes = [0, 2, 3, 4, 5, 6],
    levels = axes.map((i) => s.stats.skills[i].level),
    max = Math.max(...levels, 10) * 1.45
  function point(i: number, r: number) {
    const a = (i * Math.PI) / 3
    return [140 + r * Math.sin(a), 121 - r * Math.cos(a)]
  }
  function points(values: number[]) {
    return values.map((r, i) => point(i, r).join(',')).join(' ')
  }
  return (
    <View style={{ height: Math.max(166, Math.min(232, page - 482)) }}>
      <Svg
        viewBox="0 0 280 242"
        width="100%"
        height="100%"
        accessibilityLabel="Relative attribute levels"
      >
        {[22.5, 45, 67.5, 90].map((r) => (
          <Polygon
            key={r}
            points={points(levels.map(() => r))}
            stroke="#303037"
            strokeWidth={1}
            fill="none"
          />
        ))}
        {levels.map((_, i) => {
          const [x, y] = point(i, 90)
          return <Line key={i} x1={140} y1={121} x2={x} y2={y} stroke="#303037" />
        })}
        <Polygon
          points={points(levels.map((l) => (l * 90) / max))}
          fill={cyan}
          fillOpacity={0.21}
          stroke={cyan}
          strokeWidth={2}
        />
        {levels.map((l, i) => {
          const [a, b] = point(i, 107)
          return (
            <React.Fragment key={i}>
              <SvgText x={a} y={b - 2} textAnchor="middle" fill={gray} fontFamily={mono} fontSize={12}>
                {definitions[axes[i]].short}
              </SvgText>
              <SvgText x={a} y={b + 13} textAnchor="middle" fill={white} fontFamily={mono} fontSize={14}>
                {l}
              </SvgText>
            </React.Fragment>
          )
        })}
      </Svg>
    </View>
  )
}
export function StatsOverview({ s, go }: Pick<Props, 's' | 'go'>) {
  const own = s.history[0],
    score = own?.score ?? s.estimate.score,
    index = classes.indexOf(own?.rank ?? s.estimate.rank)
  return (
    <>
      <Tap on={() => go('Assessment')} label="Assessment rules">
        <Card style={{ gap: 4, padding: 14 }}>
          <Head size={20}>{own ? rankText(s).replace('CLASS', 'Class') : 'Unplaced'}</Head>
          <Note>
            {standing(s)
              .replace('TOP', 'Top')
              .replace(' IN CLASS', ' in class')
              .replace('ASSESSMENT 13TH', 'Assessment on the 13th')
              .replace('PRIVATE', 'Private')}{' '}
            • Level {s.stats.level}
          </Note>
          <T bold size={15} style={{ marginTop: 7 }}>
            {score} / 1000
          </T>
          <Bar value={score / 10} height={6} />
          <View style={between}>
            <T size={11} color={gray}>
              {own ? 'Score' : 'Estimate'}: {score} / 1000
            </T>
            <T size={11} color={gray}>
              {index < 7
                ? '+' + (tierBounds[index] - score) + ' to ' + classes[index + 1] + '-Class'
                : 'Highest tier'}
            </T>
          </View>
        </Card>
      </Tap>
      <Card style={{ gap: 6, paddingVertical: 11, marginVertical: -4 }}>
        <Head size={15}>Performance Radar</Head>
        <Radar s={s} />
      </Card>
    </>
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
          <Head size={15} style={{ flex: 1 }}>
            {v.name} · Lv. {v.level}
          </Head>
          <Label size={10}>
            {v.xp} / {next} XP {open ? '−' : '+'}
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
      <View style={between}>
        {['Overview', 'History', 'Learning'].map((name) => (
          <Tap
            key={name}
            on={() => S(name)}
            selected={tab === name}
            style={{ flex: 1, alignItems: 'center' }}
          >
            <T size={14} bold={tab === name} color={tab === name ? ink : gray}>
              {name}
            </T>
          </Tap>
        ))}
      </View>
      {tab === 'Overview' ? (
        <>
          <Window title="Attribute experience" aside={<Label>Power {stats.combatPower}</Label>}>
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
