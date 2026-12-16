import React, { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import Svg, { Circle, Polygon, Line, Text as SvgText } from 'react-native-svg'
import {
  BicepsFlexed,
  Activity,
  HeartPulse,
  PersonStanding,
  Zap,
  Target,
  Leaf,
  BookOpen,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CalendarDays,
} from 'lucide-react-native'
import { definitions, attributeStep, lessons } from '../../packages/progression'
import { semantic, mono } from './theme'
import {
  T,
  Head,
  Title,
  Note,
  Label,
  Tap,
  Bar,
  Card,
  RankBadge,
  Metric,
  Btn,
  between,
  row,
  line,
  border,
  gray,
  useTheme,
  Reveal,
} from './ui'
import type { State, Props } from './client'
export const icons = [BicepsFlexed, Activity, HeartPulse, PersonStanding, Zap, Target, Leaf, BookOpen]
export function RankStrip({ s, go, detail = false }: { s: State; go: Props['go']; detail?: boolean }) {
  const { ink, edge } = useTheme()
  const own = s.history[0],
    { xp, level } = s.stats
  return (
    <Card style={{ gap: 10, borderColor: edge }}>
      <View style={row}>
        <Tap label="Global rankings" on={() => go('Rank')}>
          <RankBadge rank={own?.rank ?? '–'} />
        </Tap>
        <Tap
          style={{ flex: 1, gap: 5 }}
          on={() => go(detail ? 'Records' : 'Progress')}
          label={detail ? 'Open personal records' : 'Open progression'}
        >
          <View style={between}>
            <Label color={ink}>{own ? own.rank + ' CLASS' : 'Provisional'}</Label>
            <Label>{own?.listed ? '#' + own.position + ' / ' + own.population : 'Unplaced'}</Label>
          </View>
          <View style={{ ...between, flexWrap: 'wrap', rowGap: 1 }}>
            <Head size={23}>Level {level}</Head>
            <Label size={11}>{xp % 250} / 250 XP</Label>
          </View>
          <Bar large value={(xp % 250) / 2.5} />
        </Tap>
      </View>
      <Tap on={() => go('Assessment')} style={{ ...between, ...line, minHeight: 44, paddingTop: 8 }}>
        <View style={{ ...row, flex: 1 }}>
          <CalendarDays size={15} color={gray} />
          <T size={13} style={{ flex: 1 }} color={gray}>
            Next reassessment
          </T>
        </View>
        <View style={row}>
          <T size={13} bold>
            {new Date(s.next).toLocaleDateString(undefined, {
              month: 'long',
              day: 'numeric',
              timeZone: 'UTC',
            })}
          </T>
          <ChevronRight color={gray} size={15} />
        </View>
      </Tap>
    </Card>
  )
}
export function Radar({ levels }: { levels: number[] }) {
  const { accent, ink } = useTheme()
  const max = Math.max(...levels, 10)
  function point(i: number, r: number) {
    const a = (i * Math.PI) / 4
    return [100 + r * Math.sin(a), 100 - r * Math.cos(a)]
  }
  function points(values: number[]) {
    return values.map((v, i) => point(i, v).join(',')).join(' ')
  }
  return (
    <Svg viewBox="0 0 200 200" width="100%" height="100%" accessibilityLabel="Relative attribute levels">
      {[18, 36, 54, 72].map((r) => (
        <Polygon
          key={r}
          points={points(levels.map(() => r))}
          fill="none"
          stroke="#373E4D"
          strokeWidth={1}
        />
      ))}
      {levels.map((_, i) => {
        const [x, y] = point(i, 72)
        return <Line key={i} x1={100} x2={x} y1={100} y2={y} stroke={border} />
      })}
      <Polygon
        points={points(levels.map((l) => (72 * l) / max))}
        fill={accent}
        fillOpacity={0.23}
        stroke={ink}
        strokeWidth={1.7}
      />
      {levels.map((l, i) => {
        const [x, y] = point(i, (72 * l) / max),
          [a, b] = point(i, 88)
        return (
          <React.Fragment key={i}>
            <Circle cx={x} cy={y} r={3.7} fill={semantic[i]} />
            <SvgText
              x={a}
              y={b + 4}
              fontSize={12}
              fontFamily={mono}
              textAnchor="middle"
              fill={semantic[i]}
            >
              {definitions[i].short}
            </SvgText>
          </React.Fragment>
        )
      })}
    </Svg>
  )
}
export function Matrix({ s }: { s: State }) {
  const { width } = useWindowDimensions()
  return (
    <View style={{ ...row, gap: 7 }}>
      <View style={{ width: width < 360 ? '48%' : '51%', aspectRatio: 1 }}>
        <Radar levels={s.stats.skills.map((x) => x.level)} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        {s.stats.skills.map((v, i) => {
          const Icon = icons[i]
          return (
            <View key={v.name} style={{ ...row, gap: 6 }}>
              <Icon size={14} color={semantic[i]} />
              <T size={width < 360 ? 11 : 13} style={{ flex: 1 }}>
                {v.name}
              </T>
              <Label color={semantic[i]} size={12}>
                {v.level}
              </Label>
            </View>
          )
        })}
      </View>
    </View>
  )
}
export function Skill({ s, i }: { s: State; i: number }) {
  const [open, O] = useState(false)
  const v = s.stats.skills[i],
    def = definitions[i],
    color = semantic[i],
    Icon = icons[i]
  return (
    <Card style={{ padding: 0, gap: 0 }}>
      <Tap
        label={def.name + ' details'}
        expanded={open}
        on={() => O(!open)}
        style={{ gap: 8, padding: 13 }}
      >
        <View style={row}>
          <Icon color={color} size={18} />
          <Head size={17} style={{ flex: 1 }}>
            {v.name}
          </Head>
          <Head size={16} color={color}>
            LV {v.level}
          </Head>
          {open ? <ChevronUp size={17} color={gray} /> : <ChevronDown size={17} color={gray} />}
        </View>
        <Bar color={color} value={(100 * (v.xp % attributeStep)) / attributeStep} />
        <View style={between}>
          <Label color={v.recent ? color : gray}>+{v.recent} this period</Label>
          <Label>
            {v.xp % attributeStep} / {attributeStep} XP
          </Label>
        </View>
      </Tap>
      {open && (
        <Reveal>
          <View style={{ ...line, gap: 12, padding: 13 }}>
            <Note>{def.help}</Note>
            {def.parts.map((name, j) => (
              <View key={name} style={{ gap: 5 }}>
                <View style={between}>
                  <T style={{ flex: 1 }} size={13}>
                    {name}
                  </T>
                  <Label color={v.parts[j] ? color : gray}>
                    {v.parts[j] ? v.parts[j] + ' XP' : 'No data'}
                  </Label>
                </View>
                <Bar height={3} value={v.xp ? (100 * v.parts[j]) / v.xp : 0} color={color} />
              </View>
            ))}
            <Note>
              Share of {v.xp} earned attribute XP. Game levels reflect practice and starting experience.
            </Note>
          </View>
        </Reveal>
      )}
    </Card>
  )
}
export function Progression({ s, go, save }: Props) {
  const [tab, S] = useState<'Attributes' | 'History' | 'Learning'>('Attributes')
  const { ink, tint, accent } = useTheme(),
    { stats } = s
  return (
    <>
      <RankStrip s={s} go={go} detail />
      <View style={row}>
        <Metric name="Total XP" value={stats.xp.toLocaleString()} />
        <Metric name="This period" value={'+' + stats.period} color={ink} />
        <Metric name="Score est." value={s.estimate.score + '/1k'} />
      </View>
      <View style={{ ...row, gap: 0, borderBottomWidth: 1, borderBottomColor: border }}>
        {(['Attributes', 'History', 'Learning'] as const).map((t) => (
          <Tap
            key={t}
            selected={tab === t}
            style={{
              flex: 1,
              alignItems: 'center',
              borderBottomWidth: 2,
              borderBottomColor: tab === t ? accent : 'transparent',
              backgroundColor: tab === t ? tint : 'transparent',
            }}
            on={() => S(t)}
          >
            <Head color={tab === t ? ink : gray} size={15}>
              {t}
            </Head>
          </Tap>
        ))}
      </View>
      {tab === 'Attributes' ? (
        <>
          <Matrix s={s} />
          {definitions.map((a, i) => (
            <Skill key={a.name} s={s} i={i} />
          ))}
          <Note>
            Each 10 attribute XP adds one level. Your class is reassessed separately on the 13th.
          </Note>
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
