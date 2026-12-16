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
import * as Haptics from 'expo-haptics'
import {
  black,
  white,
  gray,
  border,
  surface,
  track,
  useTheme,
  display,
  body,
  mono,
  monoBold,
  radius,
} from './theme'
export { black, white, gray, border, useTheme } from './theme'
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 9 },
  between: ViewStyle = { ...row, justifyContent: 'space-between' },
  center: ViewStyle = { alignItems: 'center', justifyContent: 'center' },
  line: ViewStyle = { borderTopColor: border, borderTopWidth: 1 }
type Kids = { children?: React.ReactNode }
export function T({
  children,
  size = 16,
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
          fontFamily: bold ? display : body,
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
    <T size={14} color={gray}>
      {children}
    </T>
  )
}
export function Label({
  children,
  color = gray,
  size = 11,
  strong = false,
  style,
}: Kids & { color?: string; size?: number; strong?: boolean; style?: TextStyle }) {
  return (
    <T
      color={color}
      size={size}
      style={{
        fontFamily: strong ? monoBold : mono,
        letterSpacing: 0.24,
        textTransform: 'uppercase',
        ...style,
      }}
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
      style={{
        fontFamily: display,
        letterSpacing: size * 0.025,
        lineHeight: Math.ceil(size * 1.2),
        ...style,
      }}
    >
      {children}
    </T>
  )
}
export function Title({ children }: Kids) {
  return <Head size={19}>{children}</Head>
}
export function Brand() {
  return (
    <Head size={19} style={{ letterSpacing: 2.15 }}>
      LIMITBREAK
    </Head>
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
          borderRadius: radius.card,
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
      label={typeof children === 'string' ? children : undefined}
      disabled={disabled}
      style={{
        ...center,
        backgroundColor: ghost ? surface : ink,
        minHeight: 46,
        borderWidth: 1,
        borderColor: ghost ? border : accent,
        borderRadius: radius.control,
        paddingHorizontal: 12,
      }}
    >
      <Head
        size={16}
        style={{ textTransform: 'uppercase', letterSpacing: 0.65, textAlign: 'center' }}
        color={ghost ? white : black}
      >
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
          fontFamily: mono,
          padding: 11,
          borderRadius: radius.control,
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
            borderRadius: radius.chip,
            borderWidth: 1,
            borderColor: x === value ? accent : border,
            backgroundColor: x === value ? tint : surface,
          }}
        >
          <T bold size={15} color={x === value ? ink : white}>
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
        borderRadius: radius.pill,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          backgroundColor: color ?? accent,
          height: '100%',
          width: `${Math.min(100, Math.max(0, value))}%`,
          borderRadius: radius.pill,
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
            borderRadius: radius.chip,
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
        <T bold size={16} style={{ letterSpacing: 0.35 }}>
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
      <View
        style={{
          position: 'absolute',
          width: '92%',
          height: '92%',
          borderWidth: 1,
          borderColor: accent,
          backgroundColor: tint,
          borderRadius: radius.card,
        }}
      />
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
      <Head size={16} color={color} style={{ fontFamily: monoBold }}>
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
    <View
      style={{
        ...row,
        gap: 4,
        padding: 3,
        borderColor: border,
        borderWidth: 1,
        borderRadius: radius.card,
        backgroundColor: surface,
      }}
    >
      {items.map((x) => (
        <Tap
          key={x}
          label={x}
          selected={value === x}
          on={() => set(x)}
          style={{
            ...center,
            flex: 1,
            borderWidth: 1,
            borderRadius: radius.control,
            borderColor: value === x ? accent : 'transparent',
            backgroundColor: value === x ? tint : 'transparent',
          }}
        >
          <Head
            size={15}
            style={{ letterSpacing: 0.55, textTransform: 'uppercase', textAlign: 'center' }}
            color={value === x ? ink : gray}
          >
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
    <View>
      <Card
        style={{
          borderRadius: radius.window,
          borderColor: edge,
          backgroundColor: surface + 'EF',
          ...style,
        }}
      >
        <View
          style={{
            ...between,
            flexWrap: 'wrap',
            borderBottomWidth: 1,
            borderBottomColor: border,
            paddingBottom: 11,
          }}
        >
          <Head
            style={{ flexShrink: 1, letterSpacing: 1.2, textTransform: 'uppercase' }}
            color={ink}
            size={17}
          >
            {'[\u00a0' + title + '\u00a0]'}
          </Head>
          {aside}
        </View>
        {children}
      </Card>
      {/* Quadrants follow the window outline without interrupting touch targets. */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: radius.window,
          height: radius.window,
          borderTopLeftRadius: radius.window,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderColor: accent,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: radius.window,
          height: radius.window,
          borderBottomRightRadius: radius.window,
          borderBottomWidth: 2,
          borderRightWidth: 2,
          borderColor: accent,
        }}
      />
    </View>
  )
}
