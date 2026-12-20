import React, { useState } from 'react'
import { View } from 'react-native'
import type { Slug } from 'react-native-body-highlighter'
import { bodyBack } from 'react-native-body-highlighter/dist/assets/bodyBack'
import { bodyFront } from 'react-native-body-highlighter/dist/assets/bodyFront'
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop, Text as Caption } from 'react-native-svg'
import { regions, type Region } from './guide'

import { Card, Head, Note, T, Tap, gray, row, useTheme } from './ui'
// Horizontal offset from the centreline and vertical position in the body asset.
const anchors: Record<Region, [number, number]> = {
  chest: [72, 380],
  deltoids: [142, 355],
  triceps: [154, 467],
  abs: [28, 525],
  obliques: [84, 539],
  'upper-back': [80, 460],
  quadriceps: [66, 832],
  gluteal: [62, 689],
  hamstring: [67, 845],
  calves: [75, 1125],
}
export function MuscleMap({ areas, children }: { areas: Region[]; children: React.ReactNode }) {
  const upper = areas.includes('deltoids') && areas.includes('upper-back')
  const [selected, select] = useState<Region>(upper ? 'upper-back' : areas[0])
  const { ink, accent } = useTheme()
  const appearsBehind = (area: Region) => !bodyFront.some((p) => p.slug === area)
  const [back, B] = useState(appearsBehind(selected))
  const [tips, open] = useState(false)
  function show(a: Region) {
    open(true)
    select(a)
    B(appearsBehind(a))
  }
  const visible = areas.filter((area) => (back ? bodyBack : bodyFront).some((p) => p.slug === area))
  const callouts = [...new Set([selected, ...visible])]
    .filter((area) => visible.includes(area))
    .slice(0, 2)
  const mid = back ? 1086 : 362
  const [label, movement, tip] = regions[selected]
  const isArea = (slug?: Slug): slug is Region => areas.includes(slug as Region)
  return (
    <View style={{ gap: 6 }}>
      <View style={{ width: '100%', aspectRatio: 1.03 }}>
        <Svg
          width="100%"
          height="100%"
          viewBox={back ? '340 0 1492 1448' : '-384 0 1492 1448'}
          accessibilityLabel={back ? 'Posterior muscle groups' : 'Anterior muscle groups'}
        >
          <Defs>
            <LinearGradient id="muscles" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor={accent} />
              <Stop offset="1" stopColor="#1B2630" />
            </LinearGradient>
          </Defs>
          {[back ? bodyBack : bodyFront].map((parts) => (
            <React.Fragment key={String(back)}>
              {parts.map(({ path, slug }) => {
                const highlight = isArea(slug),
                  chosen = selected === slug
                return Object.values(path ?? {})
                  .flat()
                  .map((d, j) => (
                    <Path
                      key={slug! + j}
                      d={d}
                      onPress={
                        highlight
                          ? () => {
                              select(slug)
                              open(true)
                            }
                          : undefined
                      }
                      fill={highlight ? 'url(#muscles)' : '#212127'}
                      stroke={chosen ? accent : highlight ? '#3981A4' : '#43434B'}
                      strokeWidth={chosen ? 4 : 2.8}
                    />
                  ))
              })}
            </React.Fragment>
          ))}
          {callouts.map((area, i) => {
            const [offset, y] = anchors[area]
            const side = i ? 1 : -1
            const x = mid + offset * side,
              end = mid + 330 * side,
              top = y - 85 * side
            return (
              <G
                key={area}
                onPress={() => {
                  select(area)
                  open(true)
                }}
              >
                <Path
                  d={`M${x} ${y} L${end - side * 64} ${top} H${end}`}
                  stroke="#888993"
                  strokeWidth={5}
                  fill="none"
                />
                <Circle cx={x} cy={y} r={14} fill={ink} />
                <Caption
                  fontFamily="InterMedium"
                  x={end + side * 22}
                  y={top - 7}
                  fontSize={45}
                  textAnchor={i ? 'start' : 'end'}
                  fill="#F2F2F7"
                >
                  {regions[area][0].toUpperCase()}
                </Caption>
                <Caption
                  fontFamily="InterMedium"
                  x={end + side * 22}
                  y={top + 51}
                  fontSize={39}
                  textAnchor={i ? 'start' : 'end'}
                  fill="#A5A5AF"
                >
                  {area === areas[0] ? 'PRIMARY' : 'SUPPORT'}
                </Caption>
              </G>
            )
          })}
        </Svg>
      </View>
      <Tap
        style={{ alignItems: 'center', minHeight: 32 }}
        label={back ? 'Front' : 'Back view'}
        on={() => B(!back)}
      >
        <T color={gray} size={12}>
          Target Muscle Focus Matrix •{' '}
          <T size={12} color={ink}>
            {back ? 'Front' : 'Back view'}
          </T>
        </T>
      </Tap>
      <View style={{ gap: 24, marginTop: 14, marginBottom: 40 }}>{children}</View>
      <View style={{ ...row, justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
        {areas.map((a) => (
          <Tap key={a} on={() => show(a)} selected={selected === a} style={{ minHeight: 34 }}>
            <T size={12} color={a === selected ? ink : gray}>
              {regions[a][0]}
            </T>
          </Tap>
        ))}
      </View>
      {tips && (
        <Card>
          <Head size={17}>
            {label} · {movement}
          </Head>
          <Note>{tip}</Note>
        </Card>
      )}
    </View>
  )
}
