export type CurrentWeather = { temperature: number; windSpeed: number; weatherCode: number; label: string };

const weatherLabels: Record<number, string> = {
  0: '晴', 1: '大致晴朗', 2: '局部多云', 3: '阴', 45: '有雾', 48: '雾凇', 51: '毛毛雨', 53: '毛毛雨',
  55: '毛毛雨', 61: '小雨', 63: '中雨', 65: '大雨', 71: '小雪', 73: '中雪', 75: '大雪', 80: '阵雨',
  81: '阵雨', 82: '强阵雨', 95: '雷雨', 96: '雷雨伴冰雹', 99: '强雷雨',
};

export async function loadWeather(): Promise<CurrentWeather> {
  const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=35.425&longitude=113.828&current_weather=true&timezone=Asia%2FShanghai');
  if (!response.ok) throw new Error('天气暂时不可用');
  const payload = await response.json() as { current_weather?: { temperature?: number; windspeed?: number; weathercode?: number } };
  const current = payload.current_weather;
  if (!current || current.temperature == null) throw new Error('天气数据暂时不可用');
  const weatherCode = current.weathercode ?? -1;
  return { temperature: current.temperature, windSpeed: current.windspeed ?? 0, weatherCode, label: weatherLabels[weatherCode] ?? '天气舒适' };
}
