import * as Haptics from 'expo-haptics'
import { ChevronRight, Hexagon, X } from 'lucide-react-native'
import React, { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Platform, View } from 'react-native'
import type { Signal } from '../../packages/rules'
import type { Props } from './client'
import { radius } from './theme'
import { Card, center, gray, Label, line, Note, row, T, Tap, useTheme } from './ui'
export function Mark() {
  const { ink } = useTheme()
  return (
    <View style={{ ...center, width: 30, height: 32 }}>
      <Hexagon size={30} color={ink} strokeWidth={1.5} />
      <View style={{ position: 'absolute' }}>
        <T size={17} bold color={ink}>
          !
        </T>
      </View>
    </View>
  )
}
export function Pulse({ notice, close, go }: { notice: Signal; close: () => void; go: Props['go'] }) {
  const { ink, edge } = useTheme()
  const offset = useRef(new Animated.Value(0)).current
  useEffect(() => {
    let mounted = true
    const timer = setTimeout(close, 5500)
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!mounted || reduced) return
      offset.setValue(12)
      Animated.timing(offset, { toValue: 0, duration: 190, useNativeDriver: true }).start()
      if (Platform.OS !== 'web')
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
    })
    return () => {
      mounted = false
      clearTimeout(timer)
      offset.stopAnimation()
    }
  }, [notice.key])
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={{
        ...row,
        gap: 1,
        marginHorizontal: 12,
        marginVertical: 5,
        borderColor: edge,
        borderWidth: 1,
        borderLeftWidth: 3,
        borderRadius: radius.card,
        backgroundColor: '#15151a',
        transform: [{ translateY: offset }],
      }}
    >
      <Tap
        style={{ ...row, flex: 1, padding: 10 }}
        on={() => {
          close()
          go(notice.route)
        }}
      >
        <Mark />
        <View style={{ flex: 1, gap: 2 }}>
          <Label color={ink}>{notice.title}</Label>
          <T size={13}>{notice.detail}</T>
        </View>
      </Tap>
      <Tap label="Dismiss notification" on={close} style={{ ...center, width: 44 }}>
        <X color={gray} size={16} />
      </Tap>
    </Animated.View>
  )
}
export function Inbox({ s, go }: Props) {
  const { ink } = useTheme()
  return (
    <Card style={{ gap: 0, paddingVertical: 3 }}>
      {!s.p.signals?.length && <Note>No system messages yet.</Note>}
      {s.p.signals?.map((m, i) => (
        <Tap
          key={m.key}
          style={{ ...row, ...(i ? line : {}), paddingVertical: 12 }}
          on={() => go(m.route)}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Label color={ink}>
              {new Date(m.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ·{' '}
              {new Date(m.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </Label>
            <T bold>{m.title}</T>
            <Note>{m.detail}</Note>
          </View>
          <ChevronRight color={gray} size={16} />
        </Tap>
      ))}
    </Card>
  )
}
