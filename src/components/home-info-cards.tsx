import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppIcon } from './app-icon';
import { InfoCard } from './info-card';
import { Pill } from './ui';
import { useTheme } from '../contexts/theme';
import { DEFAULT_VILLAGES, marketDateLabel, marketsOn, nextMarket, toLunarDate, type Village } from '../data/markets';
import { loadWeather, type CurrentWeather } from '../services/weather';
import { weatherIconForCode } from '../config/icons';

const WEATHER_CACHE_KEY = 'daji.weather.v1';

type HomeInfoCardsProps = {
  now: Date;
  villages?: Village[];
  onSelectDate: (date: Date) => void;
  refreshKey: number;
};

export function HomeInfoCards({ now, villages = DEFAULT_VILLAGES, onSelectDate, refreshKey }: HomeInfoCardsProps) {
  const { theme } = useTheme();
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [weatherError, setWeatherError] = useState(false);
  const [weatherRetry, setWeatherRetry] = useState(0);
  const todayMarkets = useMemo(() => marketsOn(now, villages), [now, villages]);
  const next = useMemo(() => nextMarket(now, villages), [now, villages]);
  const lunar = useMemo(() => toLunarDate(now), [now]);

  useEffect(() => {
    let active = true;
    const updateWeather = async () => {
      try {
        const saved = await AsyncStorage.getItem(WEATHER_CACHE_KEY);
        if (active && saved) {
          try { setWeather(JSON.parse(saved) as CurrentWeather); } catch { /* invalid cache will be replaced by the request */ }
        }
      } catch { /* continue to fetch current weather */ }

      try {
        const fresh = await loadWeather();
        if (!active) return;
        setWeather(fresh);
        setWeatherError(false);
        try { await AsyncStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(fresh)); } catch { /* keep the live result in memory */ }
      } catch {
        if (active) setWeatherError(true);
      }
    };
    void updateWeather();
    return () => { active = false; };
  }, [refreshKey, weatherRetry]);

  const weatherTrailing = weatherError ? (
    <Pressable accessibilityRole="button" accessibilityLabel="重试获取天气" hitSlop={8} onPress={() => setWeatherRetry((value) => value + 1)}>
      <AppIcon name="refresh" size={15} color={theme.primary} />
    </Pressable>
  ) : null;

  return (
    <View style={styles.cards}>
      <InfoCard
        icon={todayMarkets.length ? 'todayMarket' : 'todayNoMarket'}
        heading="今日大集"
        primary={todayMarkets.length ? todayMarkets.map((village) => village.name).join('、') : '今天没有集市'}
        secondary={`${lunar.label} · ${todayMarkets.length ? '出门逛逛吧' : '歇一歇，备好下一程'}`}
        trailing={<Pill theme={theme}>{lunar.dayLabel}</Pill>}
        onPress={() => onSelectDate(now)}
      />
      <InfoCard
        icon="upcomingMarket"
        heading="最近大集"
        primary={next.villages.map((village) => village.name).join('、') || '暂无集市安排'}
        secondary={`${new Intl.DateTimeFormat('zh-CN', { weekday: 'long' }).format(next.date)} · 农历${toLunarDate(next.date).dayLabel}`}
        trailing={<Pill theme={theme}>{marketDateLabel(next.date, now)}</Pill>}
        onPress={() => onSelectDate(next.date)}
      />
      <InfoCard
        icon={weatherIconForCode(weather?.weatherCode)}
        heading="家乡天气"
        primary={weather ? `${weather.label} · ${Math.round(weather.temperature)}°` : weatherError ? '天气暂不可用' : '暂无实时天气'}
        secondary={weather ? `风速 ${weather.windSpeed} km/h` : weatherError ? '网络恢复后自动更新' : '获取后自动显示天气'}
        trailing={weatherTrailing}
      />
    </View>
  );
}

const styles = StyleSheet.create({ cards: { gap: 13 } });
