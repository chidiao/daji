export const ICON_NAMES = {
  tabHome: 'Groceries',
  tabCalendar: 'CalendarDays',
  tabSettings: 'Settings',
  todayMarket: 'ShoppingCart',
  todayNoMarket: 'TentTree',
  upcomingMarket: 'CalendarClock',
  dailyImagePlaceholder: 'Image',
  settingsDailyContent: 'PiggyBank',
  theme: 'Palette',
  location: 'LandPlot',
  refresh: 'RefreshCw',
  previous: 'ChevronLeft',
  next: 'ChevronRight',
  clearCache: 'Trash2',
  weatherSun: 'Sun',
  weatherPartlyCloudy: 'CloudSun',
  weatherCloudy: 'Cloud',
  weatherFog: 'CloudFog',
  weatherRain: 'CloudRain',
  weatherSnow: 'CloudSnow',
  weatherStorm: 'CloudLightning',
} as const;

export type AppIconName = keyof typeof ICON_NAMES;

export function weatherIconForCode(code?: number): AppIconName {
  if (code == null) return 'weatherCloudy';
  if (code === 0) return 'weatherSun';
  if (code === 1 || code === 2) return 'weatherPartlyCloudy';
  if (code === 3) return 'weatherCloudy';
  if (code === 45 || code === 48) return 'weatherFog';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'weatherSnow';
  if (code >= 95) return 'weatherStorm';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'weatherRain';
  return 'weatherCloudy';
}
