import { radius } from './theme'
import { Wireframe } from './Wireframe'
import { View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Camera } from 'react-native-vision-camera'
import { MediapipeCamera, RunningMode, usePoseDetection } from 'react-native-mediapipe'
import type { Point } from '../../packages/pose'
import { Note } from './ui'
export type CameraProps = { receive: (points: Point[], aspect: number) => void }
export default function Tracker({ receive }: CameraProps) {
  const [pose, draw] = useState<Point[]>([])
  const [status, set] = useState('Requesting camera…')
  useEffect(() => {
    Camera.requestCameraPermission()
      .then((v) => set(v === 'granted' ? '' : 'Camera access denied. Enable it in Settings.'))
      .catch((e) => set(e.message))
  }, [])
  const solution = usePoseDetection(
    {
      onResults: (r, vc) => {
        const { width, height } = vc.getFrameDims(r)
        const raw = r.results[0]?.landmarks[0] ?? []
        // Measure in the same portrait pixel space as the preview. The coordinator
        // has already applied aspect correction, rotation and mirroring.
        const pixels = raw.map((p) => ({ ...p, ...vc.convertPoint({ width, height }, p) }))
        const visible = pixels.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)) ? pixels : []
        draw(visible)
        receive(visible, 1)
      },
      onError: (e) => set(e.message),
    },
    RunningMode.LIVE_STREAM,
    'pose.task',
    { fpsMode: 10 },
  )
  return status ? (
    <Note>{status}</Note>
  ) : (
    <View style={{ width: '100%', height: 300, borderRadius: radius.window, overflow: 'hidden' }}>
      <MediapipeCamera style={{ width: '100%', height: 300 }} solution={solution} />
      <Wireframe points={pose} />
    </View>
  )
}
