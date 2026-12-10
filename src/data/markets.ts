import { Solar } from 'lunar-javascript';

export type Village = {
  id: string;
  name: string;
  suffixes: number[];
  enabled: boolean;
};

export const DEFAULT_VILLAGES: Village[] = [
  { id: 'dong-xiafeng', name: '东夏峰', suffixes: [1, 6], enabled: true },
  { id: 'mengzhuang', name: '孟庄', suffixes: [3, 8], enabled: true },
  { id: 'xi-xiafeng', name: '西夏峰', suffixes: [5, 0], enabled: true },
];

export type LunarDate = {
  month: number;
  day: number;
  isLeapMonth: boolean;
  label: string;
  dayLabel: string;
};

const DAY_NAMES = [
  '', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];
const MONTH_NAMES = ['', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];

export function toLunarDate(date: Date): LunarDate {
  const solar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const lunar = solar.getLunar();
  const day = lunar.getDay();
  const month = Math.abs(lunar.getMonth());
  const isLeapMonth = lunar.getMonth() < 0;
  return {
    month,
    day,
    isLeapMonth,
    label: `${isLeapMonth ? '闰' : ''}${MONTH_NAMES[month]}${DAY_NAMES[day] ?? `${day}日`}`,
    dayLabel: DAY_NAMES[day] ?? `${day}日`,
  };
}

export function marketsOn(date: Date, villages: Village[] = DEFAULT_VILLAGES): Village[] {
  const day = toLunarDate(date).day;
  const suffix = day % 10;
  return villages.filter((village) => village.enabled && village.suffixes.includes(suffix));
}

export function nextMarket(from: Date, villages: Village[] = DEFAULT_VILLAGES): { date: Date; villages: Village[] } {
  for (let offset = 1; offset <= 31; offset += 1) {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
    const markets = marketsOn(date, villages);
    if (markets.length) return { date, villages: markets };
  }
  const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
  return { date, villages: [] };
}

export function marketDateLabel(date: Date, today = new Date()): string {
  const dateNumber = (value: Date) => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate());
  const days = Math.round((dateNumber(date) - dateNumber(today)) / 86_400_000);
  const nearbyLabels = ['今天', '明天', '后天', '大后天'];
  return nearbyLabels[days] ?? toLunarDate(date).dayLabel;
}

export function monthDates(year: number, monthIndex: number): Date[] {
  const first = new Date(year, monthIndex, 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = new Date(year, monthIndex, 1 - mondayOffset);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const total = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
  return Array.from({ length: total }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
}

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatGregorian(date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}
