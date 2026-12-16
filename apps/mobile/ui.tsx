import React from 'react'
import {
  Image,
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { ChevronRight, Check } from 'lucide-react-native'
export const green = '#70f68b',
  gray = '#b4b5bf',
  border = '#38393e',
  black = '#09090b',
  white = '#f8f8fa'
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 10 },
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
        { color, fontSize: size, fontWeight: bold ? '600' : '400', lineHeight: Math.round(size * 1.32) },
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
export function Title({ children }: Kids) {
  return (
    <T size={19} bold>
      {children}
    </T>
  )
}
export function Card({ children, style }: Kids & { style?: ViewStyle }) {
  return (
    <LinearGradient
      colors={['#151517', '#0d0d0f', '#111113']}
      style={[
        {
          padding: 17,
          gap: 13,
          borderColor: border,
          borderWidth: 1,
          borderRadius: 19,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </LinearGradient>
  )
}
export function Tap({
  children,
  on,
  label,
  style,
  disabled,
}: Kids & { on: () => void; label?: string; style?: ViewStyle; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={on}
      disabled={disabled}
      style={({ pressed }) => [style, { opacity: disabled ? 0.4 : pressed ? 0.62 : 1 }]}
    >
      {children}
    </Pressable>
  )
}
export function Btn({
  children,
  on,
  ghost,
  disabled,
}: Kids & { on: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <Tap
      on={on}
      disabled={disabled}
      style={{
        ...center,
        backgroundColor: ghost ? '#18181c' : green,
        minHeight: 48,
        borderWidth: 1,
        borderColor: ghost ? border : green,
        borderRadius: 13,
        paddingHorizontal: 12,
      }}
    >
      <T bold color={ghost ? white : black}>
        {children}
      </T>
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
  return (
    <View style={{ gap: 6 }}>
      <Note>{title}</Note>
      <TextInput
        accessibilityLabel={title}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={number ? 'number-pad' : 'default'}
        secureTextEntry={secret}
        placeholder={placeholder}
        placeholderTextColor="#96969e"
        value={value}
        onChangeText={set}
        style={{
          color: white,
          fontSize: 16,
          padding: 13,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border,
          backgroundColor: '#101013',
          minHeight: 48,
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
  return (
    <View style={{ ...row, flexWrap: 'wrap', gap: 7 }}>
      {items.map((x) => (
        <Tap
          key={x}
          on={() => set(x)}
          style={{
            ...center,
            minHeight: 43,
            paddingHorizontal: 13,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: x === value ? green : border,
            backgroundColor: x === value ? '#193422' : '#131316',
          }}
        >
          <T size={15} color={x === value ? green : white}>
            {x}
          </T>
        </Tap>
      ))}
    </View>
  )
}
export function Bar({ value, large }: { value: number; large?: boolean }) {
  return (
    <View
      style={{
        height: large ? 10 : 6,
        backgroundColor: '#2b2c31',
        borderRadius: 10,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          backgroundColor: green,
          height: '100%',
          width: (Math.min(100, value) + '%') as any,
          borderRadius: 8,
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
  return (
    <Tap on={on} style={{ ...row, ...line, minHeight: sub ? 68 : 56, gap: 14, paddingVertical: 9 }}>
      {icon ??
        (done !== undefined && (
          <View
            style={{
              ...center,
              width: 27,
              height: 27,
              borderRadius: 15,
              borderWidth: 2,
              borderColor: done ? green : gray,
            }}
          >
            {done && <Check size={17} color={green} />}
          </View>
        ))}
      <View style={{ flex: 1, gap: 2 }}>
        <T bold size={16}>
          {name}
        </T>
        {!!sub && <Note>{sub}</Note>}
      </View>
      {!!right && <Note>{right}</Note>}
      <ChevronRight color={gray} size={19} />
    </Tap>
  )
}
export function Art({ shadow = false, avatar = false }: { shadow?: boolean; avatar?: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: 'black' }]}
    >
      <Image
        source={require('./assets/hunter.png')}
        resizeMode="stretch"
        style={
          avatar
            ? {
                position: 'absolute',
                width: '350%',
                height: '350%',
                top: shadow ? '-204%' : '-14%',
                left: '-200%',
              }
            : {
                position: 'absolute',
                width: '100%',
                height: '200%',
                top: shadow ? '-100%' : '0%',
                opacity: shadow ? 0.71 : 0.86,
              }
        }
      />
      {!avatar && (
        <>
          <LinearGradient
            style={StyleSheet.absoluteFill}
            colors={['#09090b', '#09090b00', '#09090b00', black]}
            locations={[0, 0.21, 0.79, 1]}
          />
          <LinearGradient
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            colors={[black, '#09090bb5', '#09090b00']}
            locations={[0, 0.33, 0.74]}
          />
        </>
      )}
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
        borderColor: '#656569',
        overflow: 'hidden',
      }}
    >
      <Art avatar shadow={index === 1} />
    </View>
  )
}
