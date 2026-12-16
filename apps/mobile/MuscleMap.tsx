import { radius } from './theme'
import React, { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import Svg, { Path, Line, Defs, LinearGradient, Stop, Rect } from 'react-native-svg'
import { bodyFront } from 'react-native-body-highlighter/dist/assets/bodyFront'
import { bodyBack } from 'react-native-body-highlighter/dist/assets/bodyBack'
import type { Slug } from 'react-native-body-highlighter'
import { Card, Tap, Label, Head, Note, T, between, row, useTheme, border, gray } from './ui'
import { regions, type Region } from './guide'
export function MuscleMap({ areas }: { areas: Region[] }) {
  const [selected, select] = useState(areas[0])
  const { ink, accent, tint, edge } = useTheme()
  const { width } = useWindowDimensions()
  const size = Math.min(134, (width - 86) / 2)
  const [label, movement, tip] = regions[selected]
  const isArea = (slug?: Slug): slug is Region => areas.includes(slug as Region)
  return (
    <Card style={{ backgroundColor: '#0C1016', borderColor: edge, gap: 8 }}>
      <View style={between}>
        <Label color={ink}>Muscle X-ray</Label>
        <Label>Training focus</Label>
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
        {[bodyFront, bodyBack].map((parts, i) => (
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
                    fill={chosen ? ink : highlight ? accent : '#24313F'}
                    stroke={chosen ? '#ECFFF9' : highlight ? ink : '#607284'}
                    strokeWidth={chosen ? 3.5 : 2}
                    fillOpacity={chosen ? 1 : highlight ? 0.65 : 0.6}
                  />
                ))
            })}
          </Svg>
        ))}
      </View>
      <View style={{ ...row, flexWrap: 'wrap', gap: 5 }}>
        {areas.map((a) => (
          <Tap
            key={a}
            on={() => select(a)}
            selected={selected === a}
            style={{
              paddingHorizontal: 10,
              borderRadius: radius.chip,
              borderWidth: 1,
              borderColor: selected === a ? accent : border,
              backgroundColor: selected === a ? tint : 'transparent',
            }}
          >
            <T bold size={13} color={selected === a ? ink : gray}>
              {regions[a][0]}
            </T>
          </Tap>
        ))}
      </View>
      <Head size={17}>
        {label} · {movement}
      </Head>
      <Note>{tip}</Note>
    </Card>
  )
}
