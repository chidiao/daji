import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, colors, Eyebrow, Pill } from '../../components/ui';
import { DEFAULT_VILLAGES, localDateKey, marketDateLabel, marketsOn, nextMarket, toLunarDate, type Village } from '../../data/markets';
import { DEFAULT_PICTURE, DEFAULT_QUOTE, loadCachedDailyContent, loadDailyContent, type DailyPicture, type DailyQuote } from '../../services/daily-content';
import { loadWeather, type CurrentWeather } from '../../services/weather';
import { useTheme } from '../../contexts/theme';
import { AppIcon } from '../../components/app-icon';
import { weatherIconForCode } from '../../config/icons';

const dateFormatter = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' });
const greeting = (hour: number) => hour < 10 ? '早上好，赶集人' : hour < 15 ? '中午好，赶集人' : '傍晚好，赶集人';
const blessings = [
  '愿你赶上好天气，也遇见好日子',
  '愿每一次出门，都满载而归',
  '愿家常安暖，日子有滋有味',
  '愿今天的忙碌，都换来踏实欢喜',
  '愿你一路顺风，赶上心仪好物',
  '愿烟火寻常，生活日日有盼头',
  '愿家人平安，四季都有好光景',
  '愿好风景在路上，好心情在身旁',
];

export default function TodayScreen() {
  const [now, setNow] = useState(() => new Date());
  const [villages, setVillages] = useState<Village[]>(DEFAULT_VILLAGES);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [weatherError, setWeatherError] = useState(false);
  const [picture, setPicture] = useState<DailyPicture>({ ...DEFAULT_PICTURE, date: localDateKey() });
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageLoadTimedOut, setImageLoadTimedOut] = useState(false);
  const [contentLoading, setContentLoading] = useState(true);
  const [checkingCache, setCheckingCache] = useState(true);
  const [hasVisibleCache, setHasVisibleCache] = useState(false);
  const [quote, setQuote] = useState<DailyQuote>({ ...DEFAULT_QUOTE, date: localDateKey() });
  const [refreshing, setRefreshing] = useState(false);
  const [blessing, setBlessing] = useState(() => blessings[Math.floor(Math.random() * blessings.length)]);
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const shimmerPosition = useRef(new Animated.Value(-320)).current;
  const hasVisibleCacheRef = useRef(false);
  const todayMarkets = useMemo(() => marketsOn(now, villages), [now, villages]);
  const next = useMemo(() => nextMarket(now, villages), [now, villages]);
  const lunar = useMemo(() => toLunarDate(now), [now]);

  const load = useCallback(async () => {
    setNow(new Date());
    setBlessing(blessings[Math.floor(Math.random() * blessings.length)]);
    setCheckingCache(!hasVisibleCacheRef.current);
    setContentLoading(!hasVisibleCacheRef.current);
    const cachedContent = await loadCachedDailyContent().catch(() => null);
    const hasCache = Boolean(cachedContent);
    setCheckingCache(false);
    if (cachedContent) {
      hasVisibleCacheRef.current = true;
      setHasVisibleCache(true);
      setContentLoading(false);
      setPicture((previous) => {
        if (previous.uri !== cachedContent.picture.uri) setImageLoaded(false);
        return cachedContent.picture;
      });
      setQuote(cachedContent.quote);
    }
    const [savedVillages, weatherResult, content] = await Promise.allSettled([
      import('@react-native-async-storage/async-storage').then((module) => module.default.getItem('daji.villages.v1')),
      loadWeather(),
      loadDailyContent(),
    ]);
    if (savedVillages.status === 'fulfilled' && savedVillages.value) {
      try { setVillages(JSON.parse(savedVillages.value) as Village[]); } catch { setVillages(DEFAULT_VILLAGES); }
    }
    if (weatherResult.status === 'fulfilled') { setWeather(weatherResult.value); setWeatherError(false); }
    else setWeatherError(true);
    if (content.status === 'fulfilled') {
      setPicture((previous) => {
        if (previous.uri !== content.value.picture.uri) setImageLoaded(hasCache);
        return content.value.picture;
      });
      setQuote(content.value.quote);
    }
    hasVisibleCacheRef.current = hasCache;
    setHasVisibleCache(hasCache);
    setContentLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));
  useEffect(() => {
    const animation = Animated.loop(Animated.timing(shimmerPosition, { toValue: 320, duration: 1250, useNativeDriver: true }));
    animation.start();
    return () => animation.stop();
  }, [shimmerPosition]);
  useEffect(() => {
    const waitingForImage = !checkingCache && !hasVisibleCache && (contentLoading || Boolean(picture.uri && !imageLoaded));
    if (!waitingForImage) {
      setImageLoadTimedOut(false);
      return;
    }
    const timeout = setTimeout(() => setImageLoadTimedOut(true), 8000);
    return () => clearTimeout(timeout);
  }, [checkingCache, hasVisibleCache, contentLoading, picture.uri, imageLoaded]);
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(timer); }, []);
  const refresh = async () => { setRefreshing(true); try { await load(); } finally { setRefreshing(false); } };

  const imagePending = !imageLoadTimedOut && !checkingCache && !hasVisibleCache && (contentLoading || Boolean(picture.uri && !imageLoaded));
  const calendarDay = (date: Date) => router.push({ pathname: '/(tabs)/calendar', params: { date: localDateKey(date) } });

  return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={theme.primary} />}>
    <Card style={styles.imageCard}>
      <View style={[styles.imageFallback, !imagePending && styles.imageDefault]}><AppIcon name="dailyImagePlaceholder" size={30} color="#709078" />{imagePending && <><View style={styles.skeletonLine} /><View style={styles.skeletonLineShort} /><Animated.View pointerEvents="none" style={[styles.shimmer, { transform: [{ translateX: shimmerPosition }, { rotate: '18deg' }] }]} /></>}</View>
      {picture.uri && <Image source={{ uri: picture.uri }} contentFit="cover" cachePolicy="disk" style={[styles.image, !imageLoaded && styles.imageHidden]} transition={180} onLoad={() => { setImageLoaded(true); hasVisibleCacheRef.current = true; setHasVisibleCache(true); }} onError={() => { setImageLoaded(false); setPicture({ ...DEFAULT_PICTURE, uri: '', date: localDateKey() }); }} />}
      <View style={[styles.imageShade, !imageLoaded && styles.imageShadeLight]} />
      <View style={styles.imageOverlay}><View style={styles.imageDate}><View style={styles.imageDateYearMonth}><Text style={styles.imageDateMonth}>{now.getFullYear()}年</Text><Text style={styles.imageDateMonth}>{now.getMonth() + 1}月</Text></View><Text style={styles.imageDateDay}>{now.getDate()}</Text></View><Text style={styles.quoteText}>{quote.text}</Text></View>
    </Card>

    <View style={styles.header}>
      <View><Eyebrow>家乡大集 · 赶集日历</Eyebrow><Text style={styles.greeting}>{greeting(now.getHours())}</Text></View>
      <View style={[styles.dateBadge, { backgroundColor: theme.primary }]}><Text style={styles.dateBadgeDay}>{now.getDate()}</Text><Text style={styles.dateBadgeMonth}>{`${now.getMonth() + 1}月`}</Text></View>
    </View>

    <View style={styles.infoCards}>
      <Pressable accessibilityRole="button" onPress={() => calendarDay(now)}><Card style={styles.infoCard}><View style={[styles.infoIcon, { backgroundColor: theme.soft }]}><AppIcon name={todayMarkets.length ? 'todayMarket' : 'todayNoMarket'} size={24} color={theme.primary} /></View><View style={styles.infoBody}><View style={styles.infoTitleRow}><Eyebrow>今日大集</Eyebrow><Text style={styles.infoMeta}>{lunar.label}</Text></View><Text style={styles.infoMain}>{todayMarkets.length ? todayMarkets.map((village) => village.name).join('、') : '今天没有集市'}</Text><Text style={styles.infoDetail}>{dateFormatter.format(now)} · {todayMarkets.length ? '出门逛逛吧' : '歇一歇，备好下一程'}</Text></View></Card></Pressable>
      <Pressable accessibilityRole="button" onPress={() => calendarDay(next.date)}><Card style={styles.infoCard}><View style={[styles.infoIcon, { backgroundColor: theme.soft }]}><AppIcon name="upcomingMarket" size={24} color={theme.primary} /></View><View style={styles.infoBody}><View style={styles.infoTitleRow}><Eyebrow>最近大集</Eyebrow><Pill theme={theme}>{marketDateLabel(next.date, now)}</Pill></View><Text style={styles.infoMain}>{next.villages.map((village) => village.name).join('、')}</Text><Text style={styles.infoDetail}>{dateFormatter.format(next.date)} · 农历{toLunarDate(next.date).dayLabel}</Text></View></Card></Pressable>
      <Card style={styles.infoCard}><View style={[styles.infoIcon, { backgroundColor: theme.soft }]}><AppIcon name={weatherIconForCode(weather?.weatherCode)} size={24} color={theme.primary} /></View><View style={styles.infoBody}><View style={styles.infoTitleRow}><Eyebrow>家乡天气</Eyebrow><Text style={styles.infoMeta}>当前</Text></View><Text style={styles.infoMain}>{weather ? `${weather.label} · ${Math.round(weather.temperature)}°` : weatherError ? '天气暂时获取不到' : '天气加载中'}</Text><Text style={styles.infoDetail}>{weather ? `风速 ${weather.windSpeed} km/h` : '东夏峰天气'}</Text></View>{weatherError && <Pressable onPress={() => void loadWeather().then(setWeather).catch(() => setWeatherError(true))} style={styles.retryButton}><Text style={[styles.infoMeta, { color: theme.primary, fontWeight: '700' }]}>重试</Text></Pressable>}{!weather && !weatherError && <ActivityIndicator color={theme.primary} />}</Card>
    </View>
    <Text style={styles.footer}>{blessing}</Text>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 30, gap: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2, marginBottom: 4 }, greeting: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 7, letterSpacing: -0.6 },
  dateBadge: { backgroundColor: colors.green, borderRadius: 16, width: 55, height: 58, alignItems: 'center', justifyContent: 'center' }, dateBadgeDay: { color: 'white', fontSize: 21, fontWeight: '800', lineHeight: 24 }, dateBadgeMonth: { color: '#E1E8DF', fontSize: 10, fontWeight: '600' },
  infoCards: { gap: 13 }, infoCard: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 15, paddingHorizontal: 16, minHeight: 90 }, infoIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, infoBody: { flex: 1, gap: 4 }, infoTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, infoMeta: { color: colors.muted, fontSize: 10 }, infoMain: { color: colors.ink, fontSize: 15, fontWeight: '800' }, infoDetail: { color: colors.muted, fontSize: 10 }, retryButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  imageCard: { padding: 0, overflow: 'hidden', height: 280, position: 'relative' }, image: { ...StyleSheet.absoluteFill, zIndex: 1 }, imageHidden: { opacity: 0 }, imageFallback: { ...StyleSheet.absoluteFill, backgroundColor: '#E7EDE4', alignItems: 'center', justifyContent: 'center', gap: 12, overflow: 'hidden' }, imageDefault: { backgroundColor: '#DCE8DB' }, skeletonLine: { width: '43%', height: 8, borderRadius: 5, backgroundColor: '#D7E0D5' }, skeletonLineShort: { width: '26%', height: 6, borderRadius: 5, backgroundColor: '#DDE5DB' }, shimmer: { position: 'absolute', top: -90, bottom: -90, width: 68, backgroundColor: 'rgba(255,255,255,0.58)' }, imageShade: { ...StyleSheet.absoluteFill, zIndex: 2, backgroundColor: 'rgba(28,42,34,0.28)' }, imageShadeLight: { backgroundColor: 'rgba(28,42,34,0.06)' }, imageOverlay: { ...StyleSheet.absoluteFill, zIndex: 3, justifyContent: 'flex-end', padding: 20 }, imageDate: { position: 'absolute', top: 20, left: 22, gap: 10 }, imageDateYearMonth: { flexDirection: 'row', gap: 12 }, imageDateMonth: { color: 'white', fontSize: 19, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.48)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }, imageDateDay: { color: 'white', fontSize: 88, lineHeight: 96, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.48)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 }, quoteText: { color: 'white', fontSize: 18, fontWeight: '700', lineHeight: 27, textShadowColor: 'rgba(0,0,0,0.42)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }, footer: { color: '#A2A39A', fontSize: 11, textAlign: 'center', paddingTop: 2 },
});
