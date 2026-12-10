import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../components/ui';
import { ThemeProvider } from '../contexts/theme';

export default function RootLayout() {
  return <ThemeProvider><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}><Stack.Screen name="(tabs)" /></Stack></ThemeProvider>;
}
