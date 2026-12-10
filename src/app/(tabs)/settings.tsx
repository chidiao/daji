import { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActionButton, Card, colors, Eyebrow, Pill, themePresets } from '../../components/ui';
import { DEFAULT_VILLAGES, type Village } from '../../data/markets';
import { clearDailyCache, getCachedDayCount } from '../../services/daily-content';
import { AppIcon } from '../../components/app-icon';
import { useTheme } from '../../contexts/theme';

export default function SettingsScreen() {
  const [cacheDays, setCacheDays] = useState(0);
  const [villages, setVillages] = useState<Village[]>(DEFAULT_VILLAGES);
  const [clearing, setClearing] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const { theme, setTheme } = useTheme();
  const refresh = useCallback(async () => {
    const [count, raw] = await Promise.all([getCachedDayCount(), AsyncStorage.getItem('daji.villages.v1')]);
    setCacheDays(count);
    if (raw) { try { setVillages(JSON.parse(raw) as Village[]); } catch { setVillages(DEFAULT_VILLAGES); } }
  }, []);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const toggleVillage = async (id: string) => {
    const next = villages.map((village) => village.id === id ? { ...village, enabled: !village.enabled } : village);
    setVillages(next);
    await AsyncStorage.setItem('daji.villages.v1', JSON.stringify(next));
  };
  const confirmClear = async () => {
    setClearing(true);
    try { await clearDailyCache(); setCacheDays(0); setShowClearDialog(false); }
    finally { setClearing(false); }
  };

  return <><ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <View><Eyebrow>让赶集日子更顺手</Eyebrow><Text style={styles.title}>设置</Text><Text style={styles.intro}>管理附近集市和每日内容</Text></View>
    <View style={styles.groupLabel}><Text style={styles.groupTitle}>主题颜色</Text><Text style={styles.groupHint}>只调整交互强调色</Text></View>
    <Card style={styles.themeCard}><View style={styles.themeTitleRow}><View style={[styles.themeIcon, { backgroundColor: theme.soft }]}><AppIcon name="theme" size={19} color={theme.primary} /></View><View><Text style={styles.cacheTitle}>{theme.name}</Text><Text style={styles.cacheDescription}>应用到按钮、标签和选中状态</Text></View></View><View style={styles.palette}>{themePresets.map((preset) => <Pressable key={preset.id} accessibilityRole="radio" accessibilityState={{ checked: theme.id === preset.id }} accessibilityLabel={preset.name} onPress={() => void setTheme(preset.id)} style={[styles.swatchOuter, theme.id === preset.id && { borderColor: preset.soft, backgroundColor: preset.soft }]}><View style={[styles.swatch, { backgroundColor: preset.primary }]}>{theme.id === preset.id && <View style={styles.swatchCheck} />}</View></Pressable>)}</View><View style={styles.paletteLabels}>{themePresets.map((preset) => <Text key={preset.id} style={[styles.paletteLabel, theme.id === preset.id && { color: theme.primary, fontWeight: '800' }]}>{preset.name}</Text>)}</View></Card>
    <View style={styles.groupLabel}><Text style={styles.groupTitle}>附近村庄</Text><Text style={styles.groupHint}>点按开关参与赶集日历</Text></View>
    <Card style={styles.villageCard}>{villages.map((village, index) => <View key={village.id} style={[styles.villageRow, index > 0 && styles.rowBorder]}><View style={[styles.villageMark, { backgroundColor: theme.soft }]}><Text style={[styles.villageMarkText, { color: theme.primary }]}>{village.name[0]}</Text></View><View style={{ flex: 1 }}><Text style={styles.villageName}>{village.name}</Text><Text style={styles.villageRule}>农历日期尾数 · {village.suffixes.join('、')}</Text></View><Pressable accessibilityRole="switch" accessibilityState={{ checked: village.enabled }} onPress={() => void toggleVillage(village.id)} style={[styles.switch, village.enabled && { backgroundColor: theme.primary }]}><View style={[styles.switchKnob, village.enabled && styles.switchKnobOn]} /></Pressable></View>)}</Card>

    <View style={styles.groupLabel}><Text style={styles.groupTitle}>每日内容</Text><Pill theme={theme}>{cacheDays} / 7 天</Pill></View>
    <Card style={styles.cacheCard}><View style={[styles.cacheIcon, { backgroundColor: theme.soft }]}><AppIcon name="settingsDailyContent" size={23} color={theme.primary} /></View><View style={{ flex: 1 }}><Text style={styles.cacheTitle}>每日一图与一言</Text><Text style={styles.cacheDescription}>缓存最近 7 天内容，离线也能回看</Text></View></Card>
    <ActionButton title={clearing ? '正在清除…' : '清除缓存'} onPress={() => setShowClearDialog(true)} disabled={clearing || cacheDays === 0} destructive />
    <Text style={styles.cacheNote}>清除后，再次打开首页会重新获取今日内容。</Text>

    <View style={styles.groupLabel}><Text style={styles.groupTitle}>家乡天气</Text></View>
    <Card style={styles.weatherCard}><AppIcon name="location" size={22} color={theme.primary} /><View style={{ flex: 1 }}><Text style={styles.cacheTitle}>东夏峰附近</Text><Text style={styles.cacheDescription}>35.425° N · 113.828° E</Text></View><Pill theme={theme}>已设置</Pill></Card>
    <Card style={{ ...styles.aboutCard, backgroundColor: theme.soft, borderColor: theme.soft }}><Text style={[styles.aboutTitle, { color: theme.primary }]}>家乡大集</Text><Text style={styles.aboutText}>乡里的日子有自己的节奏。愿这份小日历，帮你记得每一个热闹日。</Text><Text style={styles.version}>按农历轮换 · 闰月照常赶集</Text></Card>
    <Text style={{ textAlign: 'center', color: '#ADB1AA', fontSize: 10, marginTop: 2, paddingVertical: 4 }}>版本 {Constants.expoConfig?.version ?? '—'} · Expo SDK {Constants.expoConfig?.sdkVersion ?? '—'}</Text>
  </ScrollView><Modal transparent visible={showClearDialog} animationType="fade" onRequestClose={() => setShowClearDialog(false)}><View style={styles.modalRoot}><Pressable style={styles.modalScrim} onPress={() => setShowClearDialog(false)} /><View style={styles.dialog}><View style={[styles.dialogIcon, { backgroundColor: theme.soft }]}><AppIcon name="clearCache" size={23} color={theme.primary} /></View><Text style={styles.dialogTitle}>清除每日缓存？</Text><Text style={styles.dialogDescription}>将移除最多 7 天保存的每日一图和一言。下次打开首页时会重新获取。</Text><View style={styles.dialogActions}><Pressable style={styles.dialogCancel} onPress={() => setShowClearDialog(false)}><Text style={styles.dialogCancelText}>暂不清除</Text></Pressable><Pressable disabled={clearing} style={[styles.dialogConfirm, { backgroundColor: theme.primary }, clearing && styles.disabled]} onPress={() => void confirmClear()}><Text style={styles.dialogConfirmText}>{clearing ? '正在清除…' : '确认清除'}</Text></Pressable></View></View></View></Modal></>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { padding: 20, paddingTop: 62, paddingBottom: 32, gap: 13 }, title: { color: colors.ink, fontSize: 28, fontWeight: '800', marginTop: 5 }, intro: { color: colors.muted, fontSize: 12, marginTop: 4 }, groupLabel: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 7 }, groupTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' }, groupHint: { color: colors.muted, fontSize: 10 }, themeCard: { padding: 15 }, themeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 11 }, themeIcon: { width: 37, height: 37, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, palette: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 }, swatchOuter: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' }, swatch: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, swatchCheck: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'white' }, paletteLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }, paletteLabel: { width: 39, color: colors.muted, fontSize: 8, textAlign: 'center' }, villageCard: { paddingHorizontal: 15, paddingVertical: 4 }, villageRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 13 }, rowBorder: { borderTopWidth: 1, borderTopColor: colors.line }, villageMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.greenPale, alignItems: 'center', justifyContent: 'center' }, villageMarkText: { color: colors.green, fontWeight: '800' }, villageName: { color: colors.ink, fontSize: 14, fontWeight: '700' }, villageRule: { color: colors.muted, fontSize: 10, marginTop: 4 }, switch: { height: 25, width: 43, borderRadius: 15, backgroundColor: '#D6D8D1', justifyContent: 'center', paddingHorizontal: 3 }, switchKnob: { width: 19, height: 19, borderRadius: 11, backgroundColor: 'white' }, switchKnobOn: { alignSelf: 'flex-end' },
  cacheCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15 }, cacheIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.greenPale, alignItems: 'center', justifyContent: 'center' }, cacheIconText: { color: colors.green, fontSize: 22, fontWeight: '600' }, cacheTitle: { color: colors.ink, fontSize: 13, fontWeight: '700' }, cacheDescription: { color: colors.muted, fontSize: 10, marginTop: 4 }, cacheNote: { textAlign: 'center', color: colors.muted, fontSize: 10, marginTop: -5 }, weatherCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }, weatherIcon: { color: colors.green, fontSize: 27, width: 32, textAlign: 'center' }, aboutCard: { marginTop: 5, backgroundColor: '#EFF2E9', borderColor: '#E9EDE2' }, aboutTitle: { color: colors.green, fontSize: 13, fontWeight: '800' }, aboutText: { color: '#707B6E', fontSize: 11, lineHeight: 18, marginTop: 7 }, version: { color: '#939B90', fontSize: 10, marginTop: 10 }, disabled: { opacity: 0.7 }, modalRoot: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 }, modalScrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(25,35,28,0.42)' }, dialog: { width: '100%', maxWidth: 360, backgroundColor: 'white', borderRadius: 26, padding: 23, alignItems: 'center' }, dialogIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: colors.orangePale, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }, dialogIconText: { color: colors.orange, fontSize: 28 }, dialogTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' }, dialogDescription: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 9 }, dialogActions: { flexDirection: 'row', width: '100%', gap: 10, marginTop: 21 }, dialogCancel: { flex: 1, height: 47, borderRadius: 15, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }, dialogCancelText: { color: colors.ink, fontSize: 13, fontWeight: '700' }, dialogConfirm: { flex: 1, height: 47, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }, dialogConfirmText: { color: 'white', fontSize: 13, fontWeight: '700' },
});
