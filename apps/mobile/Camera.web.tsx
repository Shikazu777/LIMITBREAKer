import React, { useEffect, useRef, useState } from 'react'
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'
import type { Point } from '../../packages/pose'
import { Note } from './ui'
export default function Tracker({ receive }: { receive: (p: Point[], aspect: number) => void }) {
  const ref = useRef<HTMLVideoElement>(null),
    send = useRef(receive)
  send.current = receive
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
            send.current(result.landmarks[0] ?? [], video.videoWidth / video.videoHeight)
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
      <video
        muted
        playsInline
        ref={ref}
        style={{ width: '100%', maxHeight: 350, transform: 'scaleX(-1)' }}
      />
    </>
  )
}
