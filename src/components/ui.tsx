import React from 'react';
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  background: '#F7F5EF', paper: '#FFFFFF', ink: '#24342C', muted: '#89918A', green: '#46684D',
  greenPale: '#E9EFE7', orange: '#D78249', orangePale: '#F8EEE4', line: '#ECEAE2', red: '#BD6255',
};

export const themePresets = [
  { id: 'forest', name: '森林绿', primary: '#46684D', soft: '#E9EFE7', contrast: '#FFFFFF' },
  { id: 'teal', name: '海松绿', primary: '#28766C', soft: '#E3F0ED', contrast: '#FFFFFF' },
  { id: 'blue', name: '湖水蓝', primary: '#3974A5', soft: '#E7F0F8', contrast: '#FFFFFF' },
  { id: 'sky', name: '天空蓝', primary: '#478EAA', soft: '#E8F3F7', contrast: '#FFFFFF' },
  { id: 'lavender', name: '薰衣草紫', primary: '#7865A8', soft: '#EFEAF7', contrast: '#FFFFFF' },
  { id: 'coral', name: '珊瑚橙', primary: '#C66E4C', soft: '#F8ECE6', contrast: '#FFFFFF' },
  { id: 'brick', name: '砖红', primary: '#A9534F', soft: '#F5E9E7', contrast: '#FFFFFF' },
] as const;

export type ThemePreset = (typeof themePresets)[number];
export const DEFAULT_THEME = themePresets[0];

export function getTheme(presetId: string): ThemePreset {
  return themePresets.find((preset) => preset.id === presetId) ?? DEFAULT_THEME;
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Eyebrow({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[styles.eyebrow, style]}>{children}</Text>;
}

export function Pill({ children, warm = false, theme }: { children: React.ReactNode; warm?: boolean; theme?: ThemePreset }) {
  return <View style={[styles.pill, warm && styles.pillWarm, theme && { backgroundColor: theme.soft }]}><Text style={[styles.pillText, warm && styles.pillTextWarm, theme && { color: theme.primary }]}>{children}</Text></View>;
}

export function ActionButton({ title, onPress, disabled = false, destructive = false, theme }: { title: string; onPress: () => void; disabled?: boolean; destructive?: boolean; theme?: ThemePreset }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, destructive && styles.buttonDanger, theme && !destructive && { backgroundColor: theme.primary }, disabled && styles.disabled, pressed && styles.pressed]}><Text style={[styles.buttonText, destructive && styles.buttonDangerText]}>{title}</Text></Pressable>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.paper, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#F0EEE8' },
  eyebrow: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase' },
  pill: { backgroundColor: colors.greenPale, borderRadius: 30, paddingHorizontal: 11, paddingVertical: 6 },
  pillWarm: { backgroundColor: colors.orangePale },
  pillText: { color: colors.green, fontSize: 12, fontWeight: '700' },
  pillTextWarm: { color: '#A75E32' },
  button: { minHeight: 50, borderRadius: 16, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  buttonDanger: { backgroundColor: colors.orangePale },
  buttonText: { color: 'white', fontSize: 15, fontWeight: '700' },
  buttonDangerText: { color: colors.red },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
});
