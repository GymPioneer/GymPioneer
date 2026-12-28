import React from 'react'
import {
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
  TextInputProps,
} from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
export const accent = '#ef4444',
  muted = '#a1a1aa',
  bg = '#101012',
  panel = '#19191c'
export type Icon = React.ComponentProps<typeof Ionicons>['name']
export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  card: {
    backgroundColor: panel,
    borderRadius: 14,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#303036',
  },
  title: {
    fontSize: 26,
    fontFamily: 'InterBold',
    color: '#f5f5f5',
    letterSpacing: -1,
  },
  heading: { fontSize: 18, fontFamily: 'InterBold', color: '#f5f5f5' },
  text: { color: '#f5f5f5', fontSize: 15, fontFamily: 'InterSemi' },
  sub: { color: muted, fontSize: 14, fontFamily: 'Inter' },
  input: {
    padding: 12,
    backgroundColor: '#111113',
    borderRadius: 9,
    fontFamily: 'Inter',
    color: 'white',
    fontSize: 16,
    minHeight: 44,
  },
})
export function Button({
  label,
  icon,
  onPress,
  primary,
  small,
  disabled,
  flex,
}: {
  label: string
  icon?: Icon
  onPress: () => void
  primary?: boolean
  small?: boolean
  disabled?: boolean
  flex?: boolean
}) {
  const color = primary ? 'white' : '#f5f5f5'
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          flex: flex ? 1 : undefined,
          justifyContent: 'center',
          paddingHorizontal: small ? 10 : 16,
          minHeight: small ? 44 : 50,
          minWidth: small ? 44 : undefined,
          flexShrink: 1,
          backgroundColor: primary ? '#dc2626' : '#29292d',
          borderRadius: 10,
          opacity: disabled ? 0.4 : pressed ? 0.65 : 1,
          gap: 6,
        },
      ]}
    >
      {icon && <Ionicons name={icon} size={small ? 18 : 21} color={color} />}
      {(!icon || !small) && (
        <Text
          style={[
            styles.text,
            { color, fontSize: small ? 13 : 15, textAlign: 'center' },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  )
}
export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={muted}
      keyboardAppearance="dark"
      selectionColor={accent}
      {...props}
      style={[styles.input, props.style]}
    />
  )
}
export function Row({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>
}
export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>
}
export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.sub}>{children}</Text>
}
export function Heading({ children }: { children: React.ReactNode }) {
  return <Text style={styles.heading}>{children}</Text>
}
export function Chips({
  values,
  value,
  select,
}: {
  values: string[]
  value: string
  select: (v: string) => void
}) {
  return (
    <View style={[styles.row, { flexWrap: 'wrap', gap: 6 }]}>
      {values.map((v) => (
        <Button
          key={v}
          label={v}
          small
          primary={v === value}
          onPress={() => select(v)}
        />
      ))}
    </View>
  )
}
