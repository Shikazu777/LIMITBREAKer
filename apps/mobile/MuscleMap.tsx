import { radius } from './theme'
import React, { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import Svg, { Path, Line, Defs, LinearGradient, Stop, Rect } from 'react-native-svg'
import { bodyFront } from 'react-native-body-highlighter/dist/assets/bodyFront'
import { bodyBack } from 'react-native-body-highlighter/dist/assets/bodyBack'
import type { Slug } from 'react-native-body-highlighter'
import { Card, Tap, Label, Head, Note, between, row, useTheme, gray } from './ui'
import { regions, type Region } from './guide'
export function MuscleMap({ areas }: { areas: Region[] }) {
  const [selected, select] = useState(areas[0])
  const { ink, accent, edge } = useTheme()
  const { width } = useWindowDimensions()
  const size = Math.min(138, (width - 70) * 0.4)
  const appearsBehind = (area: Region) => !bodyFront.some((p) => p.slug === area)
  const [back, B] = useState(appearsBehind(areas[0]))
  function show(a: Region) {
    select(a)
    B(appearsBehind(a))
  }
  const [label, movement, tip] = regions[selected]
  const isArea = (slug?: Slug): slug is Region => areas.includes(slug as Region)
  return (
    <Card style={{ backgroundColor: '#06101ac9', borderColor: edge, gap: 8 }}>
      <View style={between}>
        <Label color={ink}>Muscle X-ray</Label>
        <View style={row}>
          {['Front', 'Back view'].map((x, i) => (
            <Tap label={x} key={x} on={() => B(!!i)} selected={back === !!i}>
              <Label color={back === !!i ? ink : gray}>{x}</Label>
            </Tap>
          ))}
        </View>
      </View>
      <View style={{ ...row, justifyContent: 'space-evenly', paddingVertical: 4 }}>
        <View
          style={{
            position: 'absolute',
            width: '100%',
            height: size * 2,
            borderRadius: radius.control,
            overflow: 'hidden',
          }}
          pointerEvents="none"
        >
          <Svg width="100%" height="100%" viewBox="0 0 320 260" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="mist" x1="0%" y1="0%" x2="0%" y2="100%">
                <Stop offset="0" stopColor={accent} stopOpacity="0" />
                <Stop offset=".45" stopColor={accent} stopOpacity=".11" />
                <Stop offset="1" stopColor={accent} stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect width={320} height={260} fill="url(#mist)" />
            {Array.from({ length: 14 }, (_, i) => (
              <Line key={i} x1={0} y1={i * 20} x2={320} y2={i * 20} stroke="#52657C" opacity={0.18} />
            ))}
            {Array.from({ length: 17 }, (_, i) => (
              <Line key={i} y1={0} x1={i * 20} y2={260} x2={i * 20} stroke="#52657C" opacity={0.13} />
            ))}
            <Path
              d="M1 14Q1 1 14 1 M319 246Q319 259 306 259"
              stroke={accent}
              fill="none"
              strokeWidth={1.5}
            />
          </Svg>
        </View>
        <View style={{ flex: 1, gap: 18, alignItems: 'flex-end' }}>
          {areas
            .filter((_, i) => i % 2 === 0)
            .map((a) => (
              <Tap key={a} on={() => show(a)} style={{ alignItems: 'flex-end', gap: 4 }}>
                <Label size={10} style={{ textAlign: 'right' }} color={a === selected ? ink : '#cce9fa'}>
                  {regions[a][0]}
                </Label>
                <View style={{ width: 34, height: 1, backgroundColor: accent }} />
              </Tap>
            ))}
        </View>
        {[bodyFront, bodyBack].map(
          (parts, i) =>
            back === !!i && (
              <Svg
                key={i}
                width={size}
                height={size * 2}
                viewBox={i ? '724 0 724 1448' : '0 0 724 1448'}
                accessibilityLabel={i ? 'Posterior muscle groups' : 'Anterior muscle groups'}
              >
                {parts.map(({ path, slug }) => {
                  const highlight = isArea(slug),
                    chosen = selected === slug
                  return Object.values(path ?? {})
                    .flat()
                    .map((d, j) => (
                      <Path
                        key={slug! + j}
                        d={d}
                        onPress={highlight ? () => select(slug) : undefined}
                        fill={chosen ? ink : highlight ? accent : '#15405a'}
                        stroke={chosen ? '#ECFFF9' : highlight ? ink : '#4ba6c6'}
                        strokeWidth={chosen ? 4 : 2.8}
                        fillOpacity={chosen ? 1 : highlight ? 0.65 : 0.6}
                      />
                    ))
                })}
              </Svg>
            ),
        )}
        <View style={{ flex: 1, gap: 18 }}>
          {areas
            .filter((_, i) => i % 2 === 1)
            .map((a) => (
              <Tap key={a} on={() => show(a)} style={{ gap: 4 }}>
                <Label size={10} color={a === selected ? ink : '#cce9fa'}>
                  {regions[a][0]}
                </Label>
                <View style={{ width: 34, height: 1, backgroundColor: accent }} />
              </Tap>
            ))}
        </View>
      </View>
      <Head size={17}>
        {label} · {movement}
      </Head>
      <Note>{tip}</Note>
    </Card>
  )
}
