import React, { useState, useEffect, useRef } from 'react'
import {
  Image,
  View,
  Text,
  Pressable,
  TextInput,
  Platform,
  Animated,
  AccessibilityInfo,
  type ViewStyle,
  type TextStyle,
} from 'react-native'
import { ChevronRight, Check } from 'lucide-react-native'
import Svg, { Path, Polygon } from 'react-native-svg'
import * as Haptics from 'expo-haptics'
import { black, white, gray, border, surface, track, useTheme, display, mono, wordmark } from './theme'
export { black, white, gray, border, useTheme } from './theme'
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 9 },
  between: ViewStyle = { ...row, justifyContent: 'space-between' },
  center: ViewStyle = { alignItems: 'center', justifyContent: 'center' },
  line: ViewStyle = { borderTopColor: border, borderTopWidth: 1 }
type Kids = { children?: React.ReactNode }
export function T({
  children,
  size = 15,
  color = white,
  bold,
  style,
}: Kids & { size?: number; color?: string; bold?: boolean; style?: TextStyle }) {
  return (
    <Text
      style={[
        {
          color,
          fontSize: size,
          fontWeight: bold ? '600' : '400',
          lineHeight: Math.ceil(size * 1.29),
          fontVariant: ['tabular-nums'],
        },
        style,
      ]}
    >
      {children}
    </Text>
  )
}
export function Note({ children }: Kids) {
  return (
    <T size={13} color={gray}>
      {children}
    </T>
  )
}
export function Label({
  children,
  color = gray,
  size = 10,
  style,
}: Kids & { color?: string; size?: number; style?: TextStyle }) {
  return (
    <T
      color={color}
      size={size}
      style={{ fontFamily: mono, letterSpacing: 0.65, textTransform: 'uppercase', ...style }}
    >
      {children}
    </T>
  )
}
export function Head({
  children,
  size = 21,
  color = white,
  style,
}: Kids & { size?: number; color?: string; style?: TextStyle }) {
  return (
    <T
      size={size}
      color={color}
      style={{ fontFamily: display, lineHeight: Math.ceil(size * 1.18), ...style }}
    >
      {children}
    </T>
  )
}
export function Title({ children }: Kids) {
  return <Head size={18}>{children}</Head>
}
export function Brand() {
  const { accent } = useTheme()
  return (
    <View style={{ ...row, gap: 3 }}>
      <View style={{ ...row, gap: 2, marginHorizontal: 5, transform: [{ skewX: '-24deg' }] }}>
        {[0.4, 0.7, 1].map((x) => (
          <View key={x} style={{ height: 17, width: 4, backgroundColor: accent, opacity: x }} />
        ))}
      </View>
      <T size={21} style={{ fontFamily: wordmark, letterSpacing: -0.8, paddingRight: 4 }}>
        LIMITBREAK
      </T>
    </View>
  )
}
export function Card({ children, style }: Kids & { style?: ViewStyle }) {
  return (
    <View
      style={[
        {
          padding: 14,
          gap: 11,
          borderColor: border,
          borderWidth: 1,
          borderRadius: 8,
          backgroundColor: surface + 'F5',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}
export function Tap({
  children,
  on,
  label,
  style,
  disabled,
  expanded,
  selected,
}: Kids & {
  on: () => void
  label?: string
  style?: ViewStyle
  disabled?: boolean
  expanded?: boolean
  selected?: boolean
}) {
  const { accent } = useTheme(),
    [focus, F] = useState(false)
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded, selected, disabled }}
      accessibilityLabel={label}
      onFocus={() => F(true)}
      onBlur={() => F(false)}
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {})
        on()
      }}
      disabled={disabled}
      style={({ pressed }) => [
        { minHeight: 44, justifyContent: 'center' },
        style,
        { opacity: disabled ? 0.45 : pressed ? 0.65 : 1 },
        focus && Platform.OS !== 'web' ? { outlineColor: accent, outlineWidth: 1 } : {},
      ]}
    >
      {children}
    </Pressable>
  )
}
export function Reveal({ children }: Kids) {
  const opacity = useRef(new Animated.Value(1)).current
  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (active && !reduced) {
        opacity.setValue(0.6)
        Animated.timing(opacity, { toValue: 1, duration: 140, useNativeDriver: true }).start()
      }
    })
    return () => {
      active = false
      opacity.stopAnimation()
    }
  }, [])
  return <Animated.View style={{ opacity, gap: 12 }}>{children}</Animated.View>
}
export function Btn({
  children,
  on,
  ghost,
  disabled,
}: Kids & { on: () => void; ghost?: boolean; disabled?: boolean }) {
  const { accent, ink } = useTheme()
  return (
    <Tap
      on={on}
      disabled={disabled}
      style={{
        ...center,
        backgroundColor: ghost ? surface : ink,
        minHeight: 46,
        borderWidth: 1,
        borderColor: ghost ? border : accent,
        borderRadius: 9,
        paddingHorizontal: 12,
      }}
    >
      <Head size={16} color={ghost ? white : black}>
        {children}
      </Head>
    </Tap>
  )
}
export function Field({
  title,
  value,
  set,
  secret,
  number,
  placeholder,
}: {
  title: string
  value: string
  set: (v: string) => void
  secret?: boolean
  number?: boolean
  placeholder?: string
}) {
  const { accent } = useTheme(),
    [focus, F] = useState(false)
  return (
    <View style={{ gap: 5 }}>
      <Note>{title}</Note>
      <TextInput
        accessibilityLabel={title}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={number ? 'number-pad' : 'default'}
        secureTextEntry={secret}
        placeholder={placeholder}
        placeholderTextColor={gray}
        value={value}
        onChangeText={set}
        onFocus={() => F(true)}
        onBlur={() => F(false)}
        selectionColor={accent}
        style={{
          color: white,
          fontSize: 16,
          padding: 11,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: focus ? accent : border,
          backgroundColor: black,
          minHeight: 45,
        }}
      />
    </View>
  )
}
export function Choices({
  items,
  value,
  set,
}: {
  items: string[]
  value: string
  set: (v: string) => void
}) {
  const { accent, ink, tint } = useTheme()
  return (
    <View style={{ ...row, flexWrap: 'wrap', gap: 6 }}>
      {items.map((x) => (
        <Tap
          key={x}
          selected={x === value}
          on={() => set(x)}
          style={{
            ...center,
            paddingHorizontal: 12,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: x === value ? accent : border,
            backgroundColor: x === value ? tint : surface,
          }}
        >
          <T bold size={14} color={x === value ? ink : white}>
            {x}
          </T>
        </Tap>
      ))}
    </View>
  )
}
export function Bar({
  value,
  large,
  color,
  height,
}: {
  value: number
  large?: boolean
  color?: string
  height?: number
}) {
  const { accent } = useTheme()
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value) }}
      style={{
        height: height ?? (large ? 8 : 5),
        backgroundColor: track,
        borderRadius: 4,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          backgroundColor: color ?? accent,
          height: '100%',
          width: `${Math.min(100, Math.max(0, value))}%`,
          borderRadius: 4,
        }}
      />
    </View>
  )
}
export function Item({
  name,
  sub,
  on,
  done,
  icon,
  right,
}: {
  name: string
  sub?: string
  on: () => void
  done?: boolean
  icon?: React.ReactNode
  right?: string
}) {
  const { accent, ink, tint } = useTheme()
  return (
    <Tap on={on} style={{ ...row, ...line, minHeight: sub ? 53 : 47, gap: 11, paddingVertical: 7 }}>
      {done !== undefined ? (
        <View
          style={{
            ...center,
            width: 30,
            height: 30,
            borderRadius: 8,
            backgroundColor: done ? tint : track,
            borderWidth: 1,
            borderColor: done ? accent : border,
          }}
        >
          {done ? <Check size={16} color={ink} /> : icon}
        </View>
      ) : (
        icon
      )}
      <View style={{ flex: 1, gap: 1 }}>
        <T bold size={14}>
          {name}
        </T>
        {!!sub && <Note>{sub}</Note>}
      </View>
      {!!right && <Note>{right}</Note>}
      <ChevronRight color={gray} size={16} />
    </Tap>
  )
}
export function RankBadge({ rank, size = 67 }: { rank: string; size?: number }) {
  const { accent, ink, tint } = useTheme()
  return (
    <View style={{ ...center, width: size, height: size }}>
      <Svg viewBox="0 0 88 88" width={size} height={size} style={{ position: 'absolute' }}>
        <Polygon
          points="44,2 80,22 80,65 44,86 8,65 8,22"
          fill={tint}
          stroke={accent}
          strokeWidth={1.6}
        />
        <Polygon points="44,8 75,25 75,62 44,80 13,62 13,25" stroke={accent} opacity={0.5} fill="none" />
        <Path d="M28 74L44 83L60 74 M33 11L44 5L55 11" stroke={ink} strokeWidth={3} fill="none" />
      </Svg>
      <Head
        size={Math.round(size * (rank.length === 1 ? 0.55 : rank.length === 2 ? 0.39 : 0.28))}
        color={ink}
      >
        {rank}
      </Head>
    </View>
  )
}
export function Metric({
  name,
  value,
  color,
  sub,
}: {
  name: string
  value: string | number
  color?: string
  sub?: string
}) {
  return (
    <View style={{ flex: 1, gap: 3 }}>
      <Label>{name}</Label>
      <Head size={20} color={color}>
        {value}
      </Head>
      {!!sub && <Note>{sub}</Note>}
    </View>
  )
}
export function Avatar({ index = 0, size = 38 }: { index?: number; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: border,
        overflow: 'hidden',
      }}
    >
      <Image
        source={require('./assets/hunter.png')}
        resizeMode="stretch"
        style={{
          position: 'absolute',
          width: '350%',
          height: '350%',
          top: index === 1 ? '-204%' : '-14%',
          left: '-200%',
        }}
      />
    </View>
  )
}
export function Sections({
  items,
  value,
  set,
}: {
  items: string[]
  value: string
  set: (value: string) => void
}) {
  const { accent, ink, tint } = useTheme()
  return (
    <View style={{ ...row, gap: 0, borderBottomColor: border, borderBottomWidth: 1 }}>
      {items.map((x) => (
        <Tap
          key={x}
          selected={value === x}
          on={() => set(x)}
          style={{
            ...center,
            flex: 1,
            borderBottomWidth: 2,
            borderBottomColor: value === x ? accent : 'transparent',
            backgroundColor: value === x ? tint : 'transparent',
          }}
        >
          <Head size={15} color={value === x ? ink : gray}>
            {x}
          </Head>
        </Tap>
      ))}
    </View>
  )
}

export function Window({
  children,
  title,
  aside,
  style,
}: Kids & { title: string; aside?: React.ReactNode; style?: ViewStyle }) {
  const { accent, ink, edge } = useTheme()
  return (
    <Card style={{ borderRadius: 4, borderColor: edge, backgroundColor: surface + 'EF', ...style }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: 17,
              height: 13,
              borderColor: accent,
              ...(i < 2 ? { top: 0, borderTopWidth: 2 } : { bottom: 0, borderBottomWidth: 2 }),
              ...(i % 2 ? { right: 0, borderRightWidth: 2 } : { left: 0, borderLeftWidth: 2 }),
            }}
          />
        ))}
      </View>
      <View style={between}>
        <Label style={{ flexShrink: 1, letterSpacing: 1.3 }} color={ink} size={12}>
          [ {title} ]
        </Label>
        {aside}
      </View>
      {children}
    </Card>
  )
}
