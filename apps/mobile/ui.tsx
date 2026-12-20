import * as Haptics from 'expo-haptics'
import { Check, ChevronRight } from 'lucide-react-native'
import React, { useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Animated,
  Image,
  Platform,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  black,
  body,
  border,
  display,
  gray,
  mono,
  monoBold,
  radius,
  surface,
  track,
  useTheme,
  white,
} from './theme'
export { black, border, gray, useTheme, white } from './theme'
// Reserve space for the header, bottom bar, scroll padding and optional sample notice.
export function usePageHeight(demo: boolean, header = 58) {
  const { height } = useWindowDimensions(),
    { top, bottom } = useSafeAreaInsets()
  return Math.min(805, height - top - bottom - header - 60 - (demo ? 16 : 0) - 39)
}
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
    <T size={13} color={gray}>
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
        letterSpacing: 0.62,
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
        letterSpacing: -size * 0.025,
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
    <T bold size={18} style={{ letterSpacing: 1.45 }}>
      LIMITBREAK
    </T>
  )
}
export function Dot({ size = 8, color }: { size?: number; color?: string }) {
  const { accent: cyan } = useTheme()
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color ?? cyan }}
    />
  )
}
export function Metrics({ items }: { items: [string, string | number][] }) {
  return (
    <View style={{ ...row, gap: 0, paddingVertical: 15 }}>
      {items.map(([name, value], i) => (
        <View
          key={name}
          style={{ ...center, flex: 1, gap: 4, borderLeftWidth: i ? 1 : 0, borderColor: border }}
        >
          <T size={12} color={gray}>
            {name}
          </T>
          <Head size={19}>{value}</Head>
        </View>
      ))}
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
          borderRadius: radius.card,
          backgroundColor: surface,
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
        { opacity: disabled && !selected ? 0.45 : pressed ? 0.65 : 1 },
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
  return <Animated.View style={{ opacity, gap: 19 }}>{children}</Animated.View>
}
export function Btn({
  children,
  on,
  ghost,
  disabled,
  lightText,
}: Kids & { on: () => void; ghost?: boolean; disabled?: boolean; lightText?: boolean }) {
  const { accent } = useTheme()
  return (
    <Tap
      on={on}
      label={typeof children === 'string' ? children : undefined}
      disabled={disabled}
      style={{
        ...center,
        backgroundColor: ghost ? surface : accent,
        minHeight: 46,
        borderWidth: 1,
        borderColor: ghost ? border : accent,
        borderRadius: radius.control,
        paddingHorizontal: 12,
      }}
    >
      <Head size={16} style={{ textAlign: 'center' }} color={ghost || lightText ? white : black}>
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
          <T bold size={13} color={x === value ? ink : white}>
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
  threshold,
}: {
  value: number
  large?: boolean
  color?: string
  height?: number
  threshold?: number
}) {
  const { accent: cyan } = useTheme()
  const pct = Math.min(100, Math.max(0, value)),
    h = height ?? (large ? 7 : 5)
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
      style={{ backgroundColor: track, height: h, borderRadius: 10 }}
    >
      <View
        style={{
          height: h,
          width: (pct + '%') as `${number}%`,
          borderRadius: 10,
          backgroundColor: color ?? cyan,
        }}
      />
      {threshold != null && (
        <View
          style={{
            position: 'absolute',
            left: `${threshold}%`,
            marginLeft: -3,
            top: -3,
            width: 6,
            height: h + 6,
            backgroundColor: cyan,
            borderLeftWidth: 2,
            borderRightWidth: 2,
            borderColor: surface,
          }}
        />
      )}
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
  tone,
}: {
  items: string[]
  tone?: 'rail' | 'pill'
  value: string
  set: (value: string) => void
}) {
  const { accent: cyan } = useTheme()
  const compact = useWindowDimensions().width < 365
  return (
    <View
      style={{
        ...row,
        backgroundColor: tone === 'pill' ? surface : track,
        gap: 2,
        padding: 3,
        borderWidth: tone === 'pill' ? 1 : 0,
        borderColor: border,
        borderRadius: tone === 'pill' ? 30 : 10,
      }}
    >
      {items.map((x) => (
        <Tap
          key={x}
          label={x}
          selected={x === value}
          on={() => set(x)}
          style={{
            ...center,
            flex: 1,
            minHeight: tone === 'rail' ? 32 : 36,
            borderRadius: tone === 'pill' ? 28 : 8,
            backgroundColor: value === x ? (tone ? '#1F4B61' : surface) : 'transparent',
            borderWidth: tone === 'pill' ? 1 : 0,
            borderColor: value === x ? cyan : 'transparent',
            ...(!tone && { borderBottomWidth: 2 }),
          }}
        >
          <T
            size={compact ? 12 : 14}
            style={{ textAlign: 'center', fontFamily: value === x ? monoBold : body }}
            color={value === x ? white : gray}
          >
            {x}
          </T>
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
  return (
    <Card style={style}>
      {!!title && (
        <View style={{ ...between, flexWrap: 'wrap' }}>
          <Head size={17} style={{ flexShrink: 1 }}>
            {title}
          </Head>
          {aside}
        </View>
      )}
      {children}
    </Card>
  )
}
export const Frame = Card
