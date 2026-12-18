import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from './app-icon';
import { Card, colors } from './ui';
import { useTheme } from '../contexts/theme';
import type { AppIconName } from '../config/icons';

type InfoCardProps = {
  icon: AppIconName;
  heading: string;
  primary: string;
  secondary: string;
  trailing?: ReactNode;
  onPress?: () => void;
};

export function InfoCard({ icon, heading, primary, secondary, trailing, onPress }: InfoCardProps) {
  const { theme } = useTheme();
  const card = (
    <Card style={styles.card}>
      <View style={[styles.icon, { backgroundColor: theme.soft }]}>
        <AppIcon name={icon} size={24} color={theme.primary} />
      </View>
      <View style={styles.body}>
        <View style={styles.headingRow}>
          <Text numberOfLines={1} style={styles.heading}>{heading}</Text>
        </View>
        <Text numberOfLines={1} style={styles.primary}>{primary}</Text>
        <Text numberOfLines={1} style={styles.secondary}>{secondary}</Text>
      </View>
      {trailing != null && <View style={styles.trailing}>{trailing}</View>}
    </Card>
  );

  if (!onPress) return card;
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>{card}</Pressable>;
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 15, paddingHorizontal: 16, minHeight: 90, position: 'relative' },
  icon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 4, minWidth: 0 },
  headingRow: { justifyContent: 'center', minHeight: 14 },
  heading: { color: colors.muted, fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  trailing: { alignSelf: 'stretch', minWidth: 54, justifyContent: 'center', alignItems: 'flex-end' },
  primary: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  secondary: { color: colors.muted, fontSize: 10 },
  pressed: { opacity: 0.86 },
});
