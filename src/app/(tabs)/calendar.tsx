import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Card, colors, Eyebrow, Pill } from '../../components/ui';
import { useTheme } from '../../contexts/theme';
import { AppIcon } from '../../components/app-icon';
import { DEFAULT_VILLAGES, formatGregorian, localDateKey, marketDateLabel, marketsOn, monthDates, nextMarket, toLunarDate, type Village } from '../../data/markets';

const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
const monthTitle = (date: Date) => `${date.getFullYear()}年${date.getMonth() + 1}月`;

export default function CalendarScreen() {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selected, setSelected] = useState(() => new Date());
  const [villages, setVillages] = useState<Village[]>(DEFAULT_VILLAGES);
  const dates = useMemo(() => monthDates(month.getFullYear(), month.getMonth()), [month]);
  const selectedMarkets = marketsOn(selected, villages);
  const selectedLunar = toLunarDate(selected);
  const currentKey = localDateKey();
  const { theme } = useTheme();
  const { date: requestedDate } = useLocalSearchParams<{ date?: string }>();
  const upcoming = useMemo(() => {
    const results: Array<{ date: Date; villages: Village[] }> = [];
    let cursor = new Date();
    for (let count = 0; count < 3; count += 1) {
      const next = nextMarket(cursor, villages);
      results.push(next);
      cursor = next.date;
    }
    return results;
  }, [villages]);
  const moveMonth = (offset: number) => setMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() + offset, 1));
  useFocusEffect(useCallback(() => {
    let active = true;
    void AsyncStorage.getItem('daji.villages.v1').then((saved) => {
      if (!active || !saved) return;
      try { setVillages(JSON.parse(saved) as Village[]); } catch { setVillages(DEFAULT_VILLAGES); }
    });
    return () => { active = false; };
  }, []));
  useEffect(() => {
    if (!requestedDate || !/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) return;
    const [year, monthIndex, day] = requestedDate.split('-').map(Number);
    const target = new Date(year, monthIndex - 1, day);
    setSelected(target);
    setMonth(new Date(year, monthIndex - 1, 1));
  }, [requestedDate]);

  return <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
    <View style={styles.top}><View><Eyebrow>按农历日循环</Eyebrow><Text style={styles.title}>赶集日历</Text></View><View style={[styles.todayBadge, { backgroundColor: theme.soft }]}><Text style={[styles.todayBadgeText, { color: theme.primary }]}>今天 {new Date().getDate()} 日</Text></View></View>
    <Card style={styles.calendarCard}>
      <View style={styles.monthRow}><Pressable accessibilityLabel="上个月" onPress={() => moveMonth(-1)} style={[styles.arrow, { backgroundColor: theme.soft }]}><AppIcon name="previous" size={17} color={theme.primary} /></Pressable><View style={styles.monthCenter}><Text style={styles.monthTitle}>{monthTitle(month)}</Text><Text style={styles.monthCaption}>看一看哪天圩上见</Text></View><Pressable accessibilityLabel="下个月" onPress={() => moveMonth(1)} style={[styles.arrow, { backgroundColor: theme.soft }]}><AppIcon name="next" size={17} color={theme.primary} /></Pressable></View>
      <View style={styles.weekdays}>{weekdays.map((day, index) => <Text key={day} style={[styles.weekday, (index === 0 || index === 6) && styles.weekend]}>{day}</Text>)}</View>
      <View style={styles.weeks}>{Array.from({ length: dates.length / 7 }, (_, weekIndex) => <View key={`${monthTitle(month)}-${weekIndex}`} style={styles.grid}>{dates.slice(weekIndex * 7, weekIndex * 7 + 7).map((date) => {
        const key = localDateKey(date);
        const inMonth = date.getMonth() === month.getMonth();
        const isToday = key === currentKey;
        const isSelected = key === localDateKey(selected);
        const markets = marketsOn(date, villages);
        const lunarDay = toLunarDate(date).day;
        return <Pressable accessibilityRole="button" accessibilityLabel={`${formatGregorian(date)}，农历${toLunarDate(date).label}${markets.length ? `，${markets.map((item) => item.name).join('、')}赶集` : ''}`} key={key} onPress={() => { setSelected(date); if (!inMonth) setMonth(new Date(date.getFullYear(), date.getMonth(), 1)); }} style={[styles.dayCell, isSelected && { backgroundColor: theme.primary }]}>
          <Text style={[styles.dayNumber, !inMonth && styles.outMonth, isToday && { color: theme.primary }, isSelected && styles.selectedNumber]}>{date.getDate()}</Text>
          <Text style={[styles.lunarDay, !inMonth && styles.outMonth, isSelected && styles.selectedLunar]}>{lunarDay === 1 ? `${toLunarDate(date).isLeapMonth ? '闰' : ''}${toLunarDate(date).month}月` : toLunarDate(date).dayLabel}</Text>
          <View style={styles.dots}>{markets.map((village) => <View key={village.id} style={[styles.dot, village.id === 'mengzhuang' && styles.dotGold, village.id === 'xi-xiafeng' && styles.dotOrange, isSelected && styles.selectedDot]} />)}</View>
        </Pressable>;
      })}</View>)}</View>
      <View style={styles.legend}><View style={styles.legendItem}><View style={styles.dot} /><Text style={styles.legendText}>东夏峰</Text></View><View style={styles.legendItem}><View style={[styles.dot, styles.dotGold]} /><Text style={styles.legendText}>孟庄</Text></View><View style={styles.legendItem}><View style={[styles.dot, styles.dotOrange]} /><Text style={styles.legendText}>西夏峰</Text></View></View>
    </Card>
    <View style={styles.detailHeading}><Text style={styles.detailTitle}>这一天</Text><Text style={styles.detailDate}>{formatGregorian(selected)} · {selectedLunar.label}</Text></View>
    {selectedMarkets.length ? selectedMarkets.map((village) => <Card key={village.id} style={styles.marketCard}><View style={[styles.marketIcon, { backgroundColor: theme.soft }]}><AppIcon name="todayMarket" size={22} color={theme.primary} /></View><View style={{ flex: 1 }}><Text style={styles.villageName}>{village.name}</Text><Text style={styles.villageRule}>农历日期逢 {village.suffixes.join('、')}</Text></View><Pill theme={theme}>有大集</Pill></Card>) : <Card style={styles.marketCard}><View style={[styles.marketIcon, { backgroundColor: theme.soft }]}><AppIcon name="todayNoMarket" size={22} color={theme.primary} /></View><View style={{ flex: 1 }}><Text style={styles.villageName}>这天附近没有大集</Text><Text style={styles.villageRule}>歇一歇，挑个好日子再出门</Text></View><Pill theme={theme}>休集</Pill></Card>}
    <Pressable style={[styles.todayLink, { backgroundColor: theme.soft }]} onPress={() => { const today = new Date(); setSelected(today); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); }}><Text style={[styles.todayLinkText, { color: theme.primary }]}>回到今天</Text></Pressable>
    <View style={styles.detailHeading}><Text style={styles.detailTitle}>最近大集</Text><Text style={styles.detailDate}>未来安排</Text></View>
    {upcoming.map(({ date, villages: marketVillages }, index) => <Card key={localDateKey(date)} style={styles.upcomingCard}><View style={[styles.upcomingIndex, index === 0 && { backgroundColor: theme.soft }]}><Text style={[styles.upcomingIndexText, index === 0 && { color: theme.primary }]}>{index + 1}</Text></View><View style={styles.upcomingText}><Text style={styles.upcomingVillage}>{marketVillages.map((village) => village.name).join('、')}</Text><Text style={styles.upcomingDate}>{formatGregorian(date)} 星期{weekdays[date.getDay()]}</Text></View><Pill theme={theme}>{marketDateLabel(date)}</Pill></Card>)}
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { padding: 20, paddingTop: 62, paddingBottom: 30, gap: 16 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, title: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 5 }, todayBadge: { backgroundColor: colors.greenPale, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14 }, todayBadgeText: { color: colors.green, fontSize: 12, fontWeight: '700' },
  calendarCard: { paddingHorizontal: 13, paddingTop: 15, paddingBottom: 13 }, monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 }, arrow: { width: 39, height: 39, borderRadius: 13, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }, arrowText: { color: colors.green, fontSize: 27, lineHeight: 30, fontWeight: '400' }, monthCenter: { alignItems: 'center' }, monthTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' }, monthCaption: { color: colors.muted, fontSize: 10, marginTop: 4 }, weekdays: { flexDirection: 'row', paddingBottom: 7, borderBottomWidth: 1, borderBottomColor: colors.line }, weekday: { flex: 1, textAlign: 'center', color: colors.muted, fontSize: 11, fontWeight: '600' }, weekend: { color: colors.orange }, weeks: { gap: 2 }, grid: { flexDirection: 'row', paddingTop: 4 }, dayCell: { flex: 1, height: 61, borderRadius: 13, alignItems: 'center', justifyContent: 'center', paddingTop: 3 }, daySelected: { backgroundColor: colors.green }, dayNumber: { color: colors.ink, fontSize: 15, fontWeight: '700', lineHeight: 19 }, todayNumber: { color: colors.orange }, selectedNumber: { color: 'white' }, lunarDay: { color: colors.muted, fontSize: 8, marginTop: 1 }, selectedLunar: { color: '#DDE9D9' }, outMonth: { color: '#CCD0C9' }, dots: { flexDirection: 'row', gap: 3, height: 8, alignItems: 'center', marginTop: 1 }, dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.green }, dotGold: { backgroundColor: '#CE9D4F' }, dotOrange: { backgroundColor: colors.orange }, selectedDot: { backgroundColor: 'white' }, legend: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 13, marginTop: 3, flexDirection: 'row', justifyContent: 'center', gap: 18 }, legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 }, legendText: { color: colors.muted, fontSize: 10 },
  detailHeading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 2 }, detailTitle: { color: colors.ink, fontSize: 18, fontWeight: '800' }, detailDate: { color: colors.muted, fontSize: 11 }, marketCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15 }, marketIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: colors.orangePale, alignItems: 'center', justifyContent: 'center' }, villageName: { color: colors.ink, fontSize: 15, fontWeight: '800' }, villageRule: { color: colors.muted, fontSize: 10, marginTop: 4 }, emptyCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 17 }, emptyIconWrap: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, emptyTitle: { color: colors.ink, fontSize: 14, fontWeight: '700' }, emptyCaption: { color: colors.muted, fontSize: 11, marginTop: 4 }, todayLink: { alignSelf: 'center', backgroundColor: colors.greenPale, borderRadius: 30, paddingHorizontal: 15, paddingVertical: 8, marginTop: -3 }, todayLinkText: { color: colors.green, fontWeight: '700', fontSize: 11 }, upcomingCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }, upcomingIndex: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }, upcomingIndexFirst: { backgroundColor: colors.green }, upcomingIndexText: { color: colors.muted, fontSize: 13, fontWeight: '800' }, upcomingIndexTextFirst: { color: 'white' }, upcomingText: { flex: 1 }, upcomingDate: { color: colors.muted, fontSize: 12, fontWeight: '500', marginTop: 8 }, upcomingVillage: { color: colors.ink, fontSize: 15, fontWeight: '800' },
});
