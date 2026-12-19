import React, { useId } from 'react'
import { View, StyleSheet } from 'react-native'
import Svg, { Path, Rect, Defs, Stop, LinearGradient, Pattern } from 'react-native-svg'
import { cyan } from './theme'
export const glow = {
  textShadowColor: '#34c2ff77',
  textShadowOffset: { width: 0, height: 0 },
  textShadowRadius: 11,
}
export function Grid() {
  const id = 'grid' + useId().replace(/[^a-z0-9]/gi, '')
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} patternUnits="userSpaceOnUse" width={66} height={66}>
            <Path d="M0 33H66M33 0V66" fill="none" stroke="#132532" strokeWidth={0.85} />
            <Rect x={31} y={31} width={4} height={4} fill="#1a2c37" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={'url(#' + id + ')'} />
      </Svg>
    </View>
  )
}
export function Wash({
  from = '#152633',
  to = '#0b141f',
  horizontal = false,
}: {
  from?: string
  to?: string
  horizontal?: boolean
}) {
  const id = 'light' + useId().replace(/[^a-z0-9]/gi, '')
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient
            id={id}
            x1="0%"
            x2={horizontal ? '100%' : '65%'}
            y1="0%"
            y2={horizontal ? '0%' : '100%'}
          >
            <Stop offset="0%" stopColor={from} />
            <Stop offset="100%" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={'url(#' + id + ')'} />
      </Svg>
    </View>
  )
}
export function Corners({ small = false, inset = -1 }: { small?: boolean; inset?: number }) {
  const length = small ? 8 : 17
  return (
    <>
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            ...(i < 2 ? { top: inset } : { bottom: inset }),
            ...(i % 2 ? { right: inset } : { left: inset }),
            transform: [{ scaleX: i % 2 ? -1 : 1 }, { scaleY: i > 1 ? -1 : 1 }],
            boxShadow: small ? undefined : '-4px -4px 15px -5px #42caff88',
          }}
        >
          <Svg height={length} width={length} viewBox="0 0 17 17">
            <Path
              d={small ? 'M1.5 17V1.5H17' : 'M1.3 17V5L5 1.3H17'}
              stroke={cyan}
              strokeWidth={2.5}
              fill="none"
            />
          </Svg>
        </View>
      ))}
    </>
  )
}
