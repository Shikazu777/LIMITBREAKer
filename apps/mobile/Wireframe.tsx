import React from 'react'
import Svg, { Line, Circle } from 'react-native-svg'
import type { Point } from '../../packages/pose'
import { useTheme } from './theme'

const edges = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [25, 27],
  [24, 26],
  [26, 28],
  [27, 31],
  [28, 32],
]
const joints = [...new Set(edges.flat())]
export function Wireframe({ points }: { points: Point[] }) {
  const { ink } = useTheme()
  const visible = (n: number) =>
    (points[n]?.visibility ?? 0) >= 0.65 && Number.isFinite(points[n].x) && Number.isFinite(points[n].y)
  return (
    <Svg
      pointerEvents="none"
      width="100%"
      height="100%"
      style={{ position: 'absolute', top: 0, left: 0 }}
    >
      {edges.map(([a, b]) =>
        visible(a) && visible(b) ? (
          <Line
            key={a + '-' + b}
            x1={points[a].x}
            y1={points[a].y}
            x2={points[b].x}
            y2={points[b].y}
            stroke={ink}
            strokeWidth={2.5}
          />
        ) : null,
      )}
      {joints.map((i) =>
        visible(i) ? (
          <Circle
            key={i}
            cx={points[i].x}
            cy={points[i].y}
            r={4}
            fill={ink}
            stroke="#071011"
            strokeWidth={1.5}
          />
        ) : null,
      )}
    </Svg>
  )
}
