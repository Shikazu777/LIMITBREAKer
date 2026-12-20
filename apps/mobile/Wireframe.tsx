import React from 'react'
import Svg, { Line, Circle, Text } from 'react-native-svg'
import type { Point } from '../../packages/pose'
import { useTheme } from './theme'

export type Marker = { side: number; joint: number; angle: number }
export function Wireframe({ points, marker }: { points: Point[]; marker?: Marker }) {
  const joints = [15, 13, 11, 23, 25, 27].map((i) => i + (marker?.side ?? 0))
  const edges = joints.slice(1).map((to, i) => [joints[i], to])
  const pivot = marker && points[marker.joint]
  const [bounds, setBounds] = React.useState({ width: 0, height: 0 })
  const { ink } = useTheme()
  const visible = (n: number) =>
    (points[n]?.visibility ?? 0) >= 0.65 && Number.isFinite(points[n].x) && Number.isFinite(points[n].y)
  return (
    <Svg
      onLayout={(e) => setBounds(e.nativeEvent.layout)}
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
            strokeWidth={1.7}
          />
        ) : null,
      )}
      {joints.map((i) =>
        visible(i) ? <Circle key={i} cx={points[i].x} cy={points[i].y} r={4} fill={ink} /> : null,
      )}
      {marker && pivot && visible(marker.joint) && bounds.width > 0 && (
        <Text
          x={Math.max(4, pivot.x + (pivot.x > bounds.width - 54 ? -45 : 14))}
          y={Math.min(bounds.height - 5, Math.max(16, pivot.y + 12))}
          fontSize={13}
          fill={ink}
          fontWeight="bold"
        >
          {marker.angle}°
        </Text>
      )}
    </Svg>
  )
}
