import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'
import React, { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import type { Point, WorldPoint } from '../../packages/pose'
import { radius } from './theme'
import { Note } from './ui'
import { Wireframe, type Marker } from './Wireframe'
export default function Tracker({
  receive,
  marker,
}: {
  marker?: Marker
  receive: (p: Point[], aspect: number, world?: WorldPoint[]) => void
}) {
  const ref = useRef<HTMLVideoElement>(null),
    send = useRef(receive)
  send.current = receive
  const [pose, draw] = useState<Point[]>([])
  const [msg, M] = useState('Starting on-device model…')
  useEffect(() => {
    let stream: MediaStream | undefined,
      model: PoseLandmarker | undefined,
      alive = true,
      timer: any
    const stop = () => {
      stream?.getTracks().forEach((t) => t.stop())
      model?.close()
      model = undefined
      clearTimeout(timer)
    }
    async function start() {
      const video = ref.current!
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      if (!alive) return stop()
      video.srcObject = stream
      await video.play()
      model = await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/wasm'), {
        baseOptions: { modelAssetPath: '/pose.task' },
        runningMode: 'VIDEO',
      })
      if (!alive) return stop()
      M('')
      let last = -1
      function frame() {
        if (!alive) return
        try {
          if (video.currentTime !== last && video.readyState >= 2) {
            last = video.currentTime
            const result = model!.detectForVideo(video, performance.now())
            const raw = result.landmarks[0] ?? []
            const scale = Math.min(
              video.clientWidth / video.videoWidth,
              video.clientHeight / video.videoHeight,
            )
            draw(
              raw.map((p) => ({
                ...p,
                x: video.clientWidth / 2 + (0.5 - p.x) * video.videoWidth * scale,
                y: video.clientHeight / 2 + (p.y - 0.5) * video.videoHeight * scale,
              })),
            )
            send.current(raw, video.videoWidth / video.videoHeight, result.worldLandmarks[0])
          }
          timer = setTimeout(frame, 100)
        } catch {
          stop()
          M('Camera interrupted. Pause and resume to retry.')
        }
      }
      frame()
    }
    start().catch(() => {
      stop()
      M('Camera unavailable. Check permissions, the local model and a secure connection.')
    })
    return () => {
      alive = false
      stop()
    }
  }, [])
  return (
    <>
      {!!msg && <Note>{msg}</Note>}
      <View style={{ width: '100%', borderRadius: radius.window, overflow: 'hidden' }}>
        <video
          muted
          playsInline
          ref={ref}
          style={{ width: '100%', aspectRatio: '4/3', objectFit: 'contain', transform: 'scaleX(-1)' }}
        />
        <Wireframe points={pose} marker={marker} />
      </View>
    </>
  )
}

export async function checkCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user' },
      audio: false,
    })
    stream.getTracks().forEach((track) => track.stop())
  } catch {
    throw Error(
      'Camera unavailable. Check permissions before starting. Your attempt is still available.',
    )
  }
}
