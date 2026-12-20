import { manipulateAsync, SaveFormat } from 'expo-image-manipulator'
import React, { useEffect, useState } from 'react'
import { Image, Platform, View } from 'react-native'
import { File } from 'expo-file-system'
import * as Picker from 'expo-image-picker'
import Svg, { Path, Circle } from 'react-native-svg'
import { vault } from './device'
import { Btn, Card, Title, Note, Choices, T } from './ui'
import type { Props } from './client'
export async function capture(upload = false) {
  if (Platform.OS === 'web' && !upload) {
    const stream = await navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
    if (!stream) throw Error('Camera unavailable. Use HTTPS or localhost.')
    try {
      const video = document.createElement('video')
      video.srcObject = stream
      video.muted = true
      video.playsInline = true
      await video.play()
      await new Promise((r) => setTimeout(r, 700))
      const canvas = document.createElement('canvas')
      canvas.width = 640
      canvas.height = Math.round((640 * video.videoHeight) / video.videoWidth)
      canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/jpeg', 0.65).split(',')[1]
    } finally {
      stream.getTracks().forEach((t) => t.stop())
    }
  }
  if (!upload && !(await Picker.requestCameraPermissionsAsync()).granted)
    throw Error('Camera access denied. Enable it in device settings.')
  const result = await (upload ? Picker.launchImageLibraryAsync : Picker.launchCameraAsync)({
    base64: true,
    quality: 0.4,
    mediaTypes: ['images'],
    exif: false,
  })
  if (result.canceled) return
  const asset = result.assets[0]
  if (Platform.OS !== 'web') {
    const resized = await manipulateAsync(asset.uri, [{ resize: { width: upload ? 240 : 640 } }], {
      format: SaveFormat.JPEG,
      compress: 0.65,
      base64: true,
    })
    if (resized.uri !== asset.uri) new File(resized.uri).delete()
    asset.base64 = resized.base64
  }
  if (Platform.OS !== 'web' && asset.uri.startsWith('file:') && asset.uri.includes('/ImagePicker/'))
    new File(asset.uri).delete()
  if (!asset.base64) throw Error('No photo captured.')
  return asset.base64
}
export function Photos({ go, run }: Props) {
  const [angle, A] = useState('Front'),
    [consent, C] = useState(false)
  const [photos, P] = useState<Record<string, { at: number; data: string }>>({})
  useEffect(() => {
    run(async () => P((await vault('photos')) ?? {}))
  }, [])
  async function change(key: string, data?: string) {
    const next = { ...photos }
    if (data) next[key] = { at: Date.now(), data }
    else delete next[key]
    await vault('photos', next)
    P(next)
  }
  return (
    <>
      <Title>Progress photos</Title>
      <Note>
        Optional, fully clothed reference photos. No body measurements are inferred. Native photos stay
        encrypted on this device until deletion or sign-out. Your camera app may retain its own copies.
      </Note>
      {Platform.OS === 'web' ? (
        <Note>Private photo storage requires the native app.</Note>
      ) : (
        <>
          <Choices items={['Front', 'Back', 'Left', 'Right']} value={angle} set={A} />
          <Card>
            <Svg width="100%" height={150} viewBox="0 0 100 180">
              <Circle cx={50} cy={18} r={13} fill="#344754" />
              <Path
                transform={['Left', 'Right'].includes(angle) ? 'translate(23 0) scale(.54 1)' : ''}
                d="M43 32L22 40 10 95 19 97 32 57 29 100 35 171 45 171 50 108 55 171 65 171 71 100 68 57 81 97 90 95 78 40 57 32Z"
                fill="#344754"
              />
            </Svg>
            <Note>
              Face {angle.toLowerCase()}. Frame head to feet using the same distance and lighting.
            </Note>
            {!consent && (
              <Btn ghost on={() => C(true)}>
                I agree to private device storage
              </Btn>
            )}
            {['Baseline', 'Latest'].map((k) => {
              const key = angle + k,
                p = photos[key]
              return (
                <View key={k} style={{ gap: 8 }}>
                  {p && (
                    <>
                      <T>
                        {k} · {new Date(p.at).toLocaleDateString()}
                      </T>
                      <Image
                        source={{ uri: 'data:image/jpeg;base64,' + p.data }}
                        style={{ height: 230 }}
                        resizeMode="contain"
                      />
                      <Btn ghost on={() => run(() => change(key))}>
                        Delete {k}
                      </Btn>
                    </>
                  )}
                  {consent && (!p || k === 'Latest') && (
                    <Btn
                      on={() =>
                        run(async () => {
                          const data = await capture()
                          if (data) await change(key, data)
                        })
                      }
                    >
                      Capture {k}
                    </Btn>
                  )}
                </View>
              )
            })}
          </Card>
        </>
      )}
      <Btn on={() => go('Home')}>Continue to Home</Btn>
    </>
  )
}
