import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { localDateKey } from '../data/markets';

const STORAGE_KEY = 'daji.daily-content.v1';
const MAX_DAYS = 7;
const CACHE_DIRECTORY = new Directory(Paths.cache, 'daji-daily');

export type DailyPicture = { uri: string; title: string; copyright: string; copyrightLink: string; date: string };
export type DailyQuote = { text: string; from: string; fromWho: string; date: string };
type CacheData = { pictures: Record<string, DailyPicture>; quotes: Record<string, DailyQuote> };

export const DEFAULT_PICTURE: DailyPicture = {
  uri: '', title: '把日子过成喜欢的模样', copyright: '家乡的大集，日日有新意', copyrightLink: '', date: '',
};
export const DEFAULT_QUOTE: DailyQuote = {
  text: '慢慢来，日子总会热气腾腾。', from: '家乡寄语', fromWho: '', date: '',
};

async function readCache(): Promise<CacheData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { pictures: {}, quotes: {} };
    return JSON.parse(raw) as CacheData;
  } catch {
    return { pictures: {}, quotes: {} };
  }
}

function pruneCache(cache: CacheData, today: string): CacheData {
  const date = new Date(`${today}T12:00:00`);
  date.setDate(date.getDate() - (MAX_DAYS - 1));
  const oldest = localDateKey(date);
  const keys = [...new Set([...Object.keys(cache.pictures), ...Object.keys(cache.quotes)])]
    .filter((key) => key >= oldest && key <= today)
    .sort()
    .slice(-MAX_DAYS);
  const keep = new Set(keys);
  return {
    pictures: Object.fromEntries(Object.entries(cache.pictures).filter(([key]) => keep.has(key))),
    quotes: Object.fromEntries(Object.entries(cache.quotes).filter(([key]) => keep.has(key))),
  };
}

async function persist(cache: CacheData, today: string): Promise<void> {
  const trimmed = pruneCache(cache, today);
  cache.pictures = trimmed.pictures;
  cache.quotes = trimmed.quotes;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  const cachedFiles = CACHE_DIRECTORY.exists ? CACHE_DIRECTORY.list() : [];
  const images = cachedFiles.filter((entry): entry is File => entry instanceof File && entry.name.endsWith('.jpg')).sort((left, right) => left.name.localeCompare(right.name));
  const keptImageNames = new Set(Object.keys(trimmed.pictures).map((key) => `${key}.jpg`));
  for (const image of images.filter((file) => !keptImageNames.has(file.name))) {
    try { image.delete(); } catch { /* expired image may already be absent */ }
  }
}

function removeMissingCachedImages(cache: CacheData): void {
  for (const [date, picture] of Object.entries(cache.pictures)) {
    if (!picture.uri.startsWith('file://')) continue;
    const cachedFile = new File(CACHE_DIRECTORY, `${date}.jpg`);
    if (!cachedFile.exists) {
      delete cache.pictures[date];
    } else {
      cache.pictures[date] = { ...picture, uri: cachedFile.uri };
    }
  }
}

function latestCachedContent(cache: CacheData): { picture: DailyPicture; quote: DailyQuote } | null {
  const latestPicture = Object.keys(cache.pictures).sort().at(-1);
  const latestQuote = Object.keys(cache.quotes).sort().at(-1);
  if (!latestPicture && !latestQuote) return null;
  return {
    picture: latestPicture ? cache.pictures[latestPicture] : { ...DEFAULT_PICTURE },
    quote: latestQuote ? cache.quotes[latestQuote] : { ...DEFAULT_QUOTE },
  };
}

export async function loadCachedDailyContent(date = new Date()): Promise<{ picture: DailyPicture; quote: DailyQuote } | null> {
  const today = localDateKey(date);
  const rawCache = await readCache();
  removeMissingCachedImages(rawCache);
  const cache = pruneCache(rawCache, today);
  await persist(cache, today);
  return latestCachedContent(cache);
}

async function getBingPicture(date: string): Promise<DailyPicture> {
  const response = await fetch('https://www.bing.com/HPImageArchive.aspx?format=js&idx=0&n=1&mkt=zh-CN&mbl=1');
  if (!response.ok) throw new Error('必应图片请求失败');
  const payload = await response.json() as { images?: Array<{ url?: string; urlbase?: string; title?: string; copyright?: string; copyrightlink?: string }> };
  const item = payload.images?.[0];
  const path = item?.urlbase ? `${item.urlbase}_640x360.jpg` : item?.url || '';
  if (!path) throw new Error('必应图片数据为空');
  const uri = path.startsWith('http') ? path : `https://www.bing.com${path}`;
  return { uri, title: item?.title || '必应每日一图', copyright: item?.copyright || 'Bing', copyrightLink: item?.copyrightlink || '', date };
}

async function downloadPicture(uri: string, date: string): Promise<string> {
  try {
    CACHE_DIRECTORY.create({ intermediates: true, idempotent: true });
    const destination = new File(CACHE_DIRECTORY, `${date}.jpg`);
    if (destination.exists) return destination.uri;
    const downloaded = await File.downloadFileAsync(uri, destination, { idempotent: true });
    if (!downloaded.exists || !downloaded.size) throw new Error('图片文件下载不完整');
    return downloaded.uri;
  } catch {
    return uri;
  }
}

async function getQuote(date: string): Promise<DailyQuote> {
  const response = await fetch('https://v1.hitokoto.cn/');
  if (!response.ok) throw new Error('一言请求失败');
  const payload = await response.json() as { hitokoto?: string; from?: string; from_who?: string };
  if (!payload.hitokoto) throw new Error('一言数据为空');
  return { text: payload.hitokoto, from: payload.from || '一言', fromWho: payload.from_who || '', date };
}

export async function loadDailyContent(date = new Date()): Promise<{ picture: DailyPicture; quote: DailyQuote }> {
  const key = localDateKey(date);
  const rawCache = await readCache();
  removeMissingCachedImages(rawCache);
  const cache = pruneCache(rawCache, key);
  await persist(cache, key);
  if (cache.pictures[key] && cache.quotes[key]) {
    return { picture: cache.pictures[key], quote: cache.quotes[key] };
  }
  const recent = latestCachedContent(cache);
  const [pictureResult, quoteResult] = await Promise.allSettled([
    cache.pictures[key] ? Promise.resolve(cache.pictures[key]) : getBingPicture(key).then(async (picture) => ({ ...picture, uri: await downloadPicture(picture.uri, key) })),
    cache.quotes[key] ? Promise.resolve(cache.quotes[key]) : getQuote(key),
  ]);
  const picture = pictureResult.status === 'fulfilled' ? pictureResult.value : cache.pictures[key] || recent?.picture || { ...DEFAULT_PICTURE, date: key };
  const quote = quoteResult.status === 'fulfilled' ? quoteResult.value : cache.quotes[key] || recent?.quote || { ...DEFAULT_QUOTE, date: key };
  if (pictureResult.status === 'fulfilled' || quoteResult.status === 'fulfilled') {
    if (pictureResult.status === 'fulfilled') cache.pictures[key] = picture;
    if (quoteResult.status === 'fulfilled') cache.quotes[key] = quote;
    await persist(cache, key);
  }
  return { picture, quote };
}

export async function clearDailyCache(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
  try { if (CACHE_DIRECTORY.exists) CACHE_DIRECTORY.delete(); } catch { /* cache directory may already be absent */ }
}

export async function getCachedDayCount(): Promise<number> {
  const cache = await readCache();
  return new Set([...Object.keys(cache.pictures), ...Object.keys(cache.quotes)]).size;
}
