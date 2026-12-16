import React, { useEffect, useState } from 'react'
import { Camera } from 'react-native-vision-camera'
import { MediapipeCamera, RunningMode, usePoseDetection } from 'react-native-mediapipe'
import type { Point } from '../../packages/pose'
import { Note } from './ui'
export type CameraProps = { receive: (points: Point[], aspect: number) => void }
export default function Tracker({ receive }: CameraProps) {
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
        receive(r.results[0]?.landmarks[0] ?? [], width / height)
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
    <MediapipeCamera style={{ width: '100%', height: 350 }} solution={solution} />
  )
}
