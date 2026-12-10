import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_THEME, getTheme, type ThemePreset } from '../components/ui';

const THEME_KEY = 'daji.theme.v1';
type ThemeContextValue = { theme: ThemePreset; setTheme: (id: string) => Promise<void> };
const ThemeContext = createContext<ThemeContextValue>({ theme: DEFAULT_THEME, setTheme: async () => undefined });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeValue] = useState<ThemePreset>(DEFAULT_THEME);
  useEffect(() => {
    void AsyncStorage.getItem(THEME_KEY).then((stored) => { if (stored) setThemeValue(getTheme(stored)); });
  }, []);
  const setTheme = useCallback(async (id: string) => {
    const next = getTheme(id);
    setThemeValue(next);
    await AsyncStorage.setItem(THEME_KEY, next.id);
  }, []);
  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
