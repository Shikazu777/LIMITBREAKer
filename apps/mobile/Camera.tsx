import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { MediapipeCamera, RunningMode, usePoseDetection } from 'react-native-mediapipe'
import { Camera } from 'react-native-vision-camera'
import { orientWorld, type Point, type WorldPoint } from '../../packages/pose'
import { radius } from './theme'
import { Note } from './ui'
import { Wireframe, type Marker } from './Wireframe'
export type CameraProps = {
  marker?: Marker
  receive: (points: Point[], aspect: number, world?: WorldPoint[]) => void
}
export default function Tracker({ receive, marker }: CameraProps) {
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
        // Draw in the same portrait pixel space as the preview. The coordinator
        // has already applied aspect correction, rotation and mirroring.
        const pixels = raw.map((p) => ({ ...p, ...vc.convertPoint({ width, height }, p) }))
        const visible = pixels.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)) ? pixels : []
        draw(visible)
        const world = r.results[0]?.worldLandmarks?.[0]
        receive(
          visible,
          1,
          world?.length ? orientWorld(world, (p) => vc.convertPoint({ width, height }, p)) : undefined,
        )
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
    <View style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: radius.window, overflow: 'hidden' }}>
      <MediapipeCamera style={{ width: '100%', height: '100%' }} solution={solution} />
      <Wireframe points={pose} marker={marker} />
    </View>
  )
}

// Ask before the API consumes the player's only Sunday attempt.
export async function checkCamera() {
  if ((await Camera.requestCameraPermission()) !== 'granted')
    throw Error('Allow camera access in Settings before starting. Your attempt is still available.')
}
