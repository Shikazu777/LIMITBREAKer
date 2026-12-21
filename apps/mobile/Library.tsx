import { ExerciseMuscles } from './ExerciseMuscles'
import React, { useState, useEffect } from 'react'
import { AccessibilityInfo, View } from 'react-native'
import Svg, { Circle, Polyline, Path } from 'react-native-svg'
import { library, eligible } from '../../packages/library'
import { Btn, Card, Choices, Field, Label, Note, T, Title, Tap, useTheme } from './ui'
import type { Props } from './client'
// Head, shoulder, elbow, hand, hip, knee and ankle in two key poses.
type Pose = number[]
const stand = [104, 22, 110, 39, 116, 60, 109, 78, 114, 82, 106, 112, 113, 144]
const plank = [42, 62, 63, 64, 63, 102, 63, 139, 125, 87, 166, 111, 208, 138]
const low = [42, 110, 63, 110, 88, 128, 63, 139, 126, 118, 166, 128, 208, 138]
const bend = [92, 44, 100, 60, 75, 60, 50, 60, 126, 100, 92, 108, 110, 144]
const reach = [110, 22, 110, 39, 81, 30, 60, 12, 110, 82, 110, 112, 110, 144]
const lying = [32, 126, 53, 129, 80, 129, 110, 129, 125, 129, 160, 129, 199, 129]
function poses(x: (typeof library)[number]): Pose[] {
  const n = x.name
  if (n === 'Plank') return [plank, [42, 82, 63, 92, 63, 139, 30, 139, 125, 111, 166, 124, 208, 138]]
  if (n === 'Wall handstand hold' || n === 'Wall walk')
    return [plank, [93, 128, 112, 112, 112, 128, 112, 144, 112, 70, 112, 40, 112, 9]]
  if (n === 'Knee push-up')
    return [
      [42, 70, 63, 70, 63, 102, 63, 139, 115, 109, 154, 139, 198, 134],
      [42, 110, 63, 110, 88, 128, 63, 139, 115, 126, 154, 139, 198, 134],
    ]
  if (n === 'Incline push-up')
    return [
      [52, 24, 72, 37, 72, 65, 72, 102, 126, 80, 164, 110, 200, 139],
      [52, 64, 72, 70, 95, 90, 72, 102, 126, 99, 164, 120, 200, 139],
    ]
  if (n === 'Dumbbell shoulder press' || n === 'Overhead triceps extension')
    return [
      [
        110,
        47,
        110,
        60,
        n === 'Dumbbell shoulder press' ? 85 : 110,
        35,
        n === 'Dumbbell shoulder press' ? 85 : 128,
        n === 'Dumbbell shoulder press' ? 9 : 57,
        110,
        94,
        110,
        119,
        110,
        144,
      ],
      [110, 47, 110, 60, 110, 35, 110, 9, 110, 94, 110, 119, 110, 144],
    ]
  if (n === 'Leg raise' || n === 'Hollow body hold')
    return [lying, [32, 112, 53, 121, 80, 125, 110, 129, 125, 129, 137, 94, 147, 56]]
  if (n === 'Hanging knee raise')
    return [
      [110, 42, 110, 56, 105, 32, 110, 9, 110, 96, 110, 122, 110, 149],
      [110, 42, 110, 56, 105, 32, 110, 9, 110, 96, 78, 80, 78, 112],
    ]
  if (n === 'Shadow boxing')
    return [
      [98, 22, 105, 39, 90, 58, 85, 30, 111, 82, 98, 112, 103, 144],
      [98, 22, 105, 39, 75, 37, 45, 35, 111, 82, 98, 112, 103, 144],
    ]
  if (n === 'Inverted row')
    return [
      [48, 103, 64, 109, 64, 82, 64, 55, 126, 121, 164, 129, 205, 139],
      [48, 58, 64, 67, 90, 74, 64, 55, 126, 99, 164, 119, 205, 139],
    ]
  if (n === 'Cat-cow' || n === 'Thoracic rotation')
    return [
      [47, 69, 68, 83, 68, 110, 68, 140, 130, 83, 130, 140, 170, 140],
      [51, 89, 68, 78, 68, 109, 68, 140, 130, 83, 130, 140, 170, 140],
    ]
  if (n === 'Lateral raise' || n === 'Front raise')
    return [stand, [...stand.slice(0, 4), 83, 39, 57, 39, ...stand.slice(8)]]

  if (/Wall push|Supported triceps/.test(n))
    return [
      [84, 30, 87, 45, 63, 46, 37, 46, 101, 87, 111, 115, 121, 144],
      [55, 35, 64, 50, 75, 71, 37, 46, 84, 89, 101, 118, 121, 144],
    ]
  if (/bridge/.test(n))
    return [
      [...lying.slice(0, 10), 154, 95, 182, 133],
      [...lying.slice(0, 8), 120, 108, 154, 95, 182, 133],
    ]
  if (/jack/.test(n)) return [stand, [...reach.slice(0, 10), 95, 112, 75, 144]]
  if (/Plank|plank|Shoulder taps|climbers|crawl/.test(n) && x.pattern === 'Brace')
    return [
      plank,
      [
        ...plank.slice(0, 6),
        /taps/.test(n) ? 74 : 63,
        /taps/.test(n) ? 73 : 139,
        125,
        85,
        ...(/climbers/.test(n) ? [89, 116, 135, 134] : plank.slice(10)),
      ],
    ]
  if (/Bird dog|Cat-cow|Thoracic/.test(n))
    return [
      [47, 69, 68, 83, 68, 110, 68, 140, 130, 83, 130, 140, 170, 140],
      [48, 69, 68, 83, 43, 83, 15, 83, 130, 83, 166, 83, 203, 83],
    ]
  if (/row|deadlift|Rear delt/.test(n))
    return [
      n.includes('deadlift') ? stand : [59, 55, 74, 66, 74, 92, 74, 117, 127, 82, 116, 110, 126, 144],
      [59, 55, 74, 66, 100, 58, 83, 82, 127, 82, 116, 110, 126, 144],
    ]
  if (/Pull-up|Chin-up|Hanging/.test(n))
    return [
      [110, 42, 110, 56, 105, 32, 110, 9, 110, 96, 110, 122, 110, 149],
      [110, 14, 110, 28, 85, 32, 110, 9, 110, 68, 110, 94, 110, 121],
    ]
  switch (x.pattern) {
    case 'Press':
      return [plank, low]
    case 'Inverted press':
      return [
        [65, 75, 80, 91, 68, 116, 51, 140, 124, 42, 155, 89, 185, 141],
        [53, 115, 65, 110, 82, 128, 51, 140, 124, 59, 155, 96, 185, 141],
      ]
    case 'Lunge':
      return [stand, [94, 45, 94, 62, 89, 84, 96, 105, 95, 104, 55, 104, 55, 144]]
    case 'Squat':
      return [stand, bend]
    case 'Transition':
      return [bend, plank]
    case 'Rise':
      return [stand, stand.map((v, i) => (i % 2 ? v - 8 : v))]
    case 'Stride':
      return [stand, [...stand.slice(0, 10), 78, 86, 72, 117]]
    case 'Curl':
      return [stand, [...stand.slice(0, 4), 109, 60, 89, 43, ...stand.slice(8)]]
    case 'Prone':
      return [lying, [34, 109, 54, 115, 35, 100, 13, 88, 125, 129, 160, 126, 199, 124]]
    case 'Floor press':
      return [
        [...lying.slice(0, 4), 78, 120, 79, 94, ...lying.slice(8)],
        [...lying.slice(0, 4), 53, 100, 53, 74, ...lying.slice(8)],
      ]
    case 'Flexion':
    case 'Brace':
      return [lying, [43, 88, 59, 104, 85, 98, 109, 89, 125, 129, 124, 90, 160, 90]]
    default:
      return [stand, reach]
  }
}
export function Demo({ name }: { name: string }) {
  const x = library.find((x) => x.name === name)!
  const [phase, P] = useState(0.5),
    { ink } = useTheme()
  useEffect(() => {
    let on = true,
      t: ReturnType<typeof setInterval> | undefined
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (on && !reduce) t = setInterval(() => P((1 - Math.cos(Date.now() / 520)) / 2), 60)
    })
    return () => {
      on = false
      clearInterval(t)
    }
  }, [])
  const [a, b] = poses(x)
  const points = a.map((v, i) => v + (b[i] - v) * (x.hold ? 0.96 + 0.03 * phase : phase))
  const line = (...keys: number[]) => keys.map((i) => points.slice(i * 2, i * 2 + 2).join(',')).join(' ')
  return (
    <View>
      <Svg
        width="100%"
        height={144}
        viewBox="0 0 230 160"
        accessibilityLabel={x.pattern + ' movement guide'}
      >
        <Path d="M10 149H220" stroke="#464653" />
        <Circle cx={points[0]} cy={points[1]} r={10} fill={ink} />
        {[line(0, 1, 4, 5, 6), line(1, 2, 3)].map((p, i) => (
          <Polyline
            key={i}
            points={p}
            fill="none"
            stroke={i ? ink : '#D8DFEA'}
            strokeWidth={7}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
      </Svg>
      <Note>{x.pattern} · movement pattern illustration</Note>
    </View>
  )
}
export function Library({ go, s }: Props) {
  const [group, G] = useState('All'),
    [query, Q] = useState(''),
    [name, N] = useState(''),
    [fit, F] = useState(false)
  const x = library.find((x) => x.name === name)
  if (x)
    return (
      <Card>
        <Title>{x.name}</Title>
        <Demo name={name} />
        <ExerciseMuscles key={name} name={name} />
        <Label>
          {x.method} · {x.gear}
        </Label>
        <T>
          {x.primary} · assists {x.secondary}
        </T>
        <Note>
          {x.sets} sets × {x.amount} · rest {x.rest}s
        </Note>
        <T>{x.instructions}</T>
        <Note>
          Avoid {x.mistake.toLowerCase()}. {x.safety}
        </Note>
        <Note>Easier · {x.easier}</Note>
        <Note>Progression · {x.harder}</Note>
        {x.verification === 'Guide only' ? (
          <Note>Guide only · no verified completion or rewards.</Note>
        ) : (
          <Btn disabled={s.plan.rest} on={() => go(x.name === 'Walking' ? 'Walk' : 'Train/' + name)}>
            Start tracking
          </Btn>
        )}
        <Btn ghost on={() => N('')}>
          All exercises
        </Btn>
      </Card>
    )
  return (
    <>
      <Title>Exercise library</Title>
      <Field title="Search exercises, equipment or movement" value={query} set={Q} />
      <Choices items={['All', ...new Set(library.map((x) => x.group))]} value={group} set={G} />
      <Btn ghost on={() => F(!fit)}>
        {fit ? 'Show all levels' : 'Match my equipment and level'}
      </Btn>
      {library
        .filter(
          (x) =>
            (group === 'All' || group === x.group) &&
            (!fit || (!s.plan.rest && eligible(x, s.p.profile.assessment))) &&
            [x.name, x.pattern, x.primary, x.method, x.gear]
              .join(' ')
              .toLowerCase()
              .includes(query.toLowerCase()),
        )
        .map((x) => (
          <Tap key={x.name} on={() => N(x.name)}>
            <Card>
              <T bold>{x.name}</T>
              <Note>
                {x.gear} · {['Easy', 'Moderate', 'Advanced'][x.level - 1]} · {x.verification}
              </Note>
            </Card>
          </Tap>
        ))}
      {fit && s.plan.rest && <Note>Recovery day. No movements assigned.</Note>}
    </>
  )
}
