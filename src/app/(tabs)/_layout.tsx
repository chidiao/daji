import { Tabs } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppIcon } from '../../components/app-icon';
import type { AppIconName } from '../../config/icons';
import { useTheme } from '../../contexts/theme';

const labels: Record<string, string> = { index: '今日', calendar: '日历', settings: '设置' };
const icons: Record<string, AppIconName> = { index: 'tabHome', calendar: 'tabCalendar', settings: 'tabSettings' };

export default function TabLayout() {
  const { theme } = useTheme();
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false, tabBarActiveTintColor: theme.primary, tabBarInactiveTintColor: '#A1A59F', tabBarLabelPosition: 'below-icon',
    tabBarLabel: labels[route.name] ?? route.name, tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 3, lineHeight: 14 },
    tabBarStyle: { height: 84, paddingTop: 7, paddingBottom: 22, backgroundColor: '#FFFEFB', borderTopColor: '#EFEEE8' },
    tabBarItemStyle: { marginHorizontal: 24, borderRadius: 20, justifyContent: 'center' },
    tabBarButton: (props) => <Pressable style={props.style} accessibilityRole="tab" accessibilityLabel={props.accessibilityLabel} accessibilityState={props.accessibilityState} testID={props.testID} onPress={props.onPress} onLongPress={props.onLongPress} android_ripple={{ color: 'transparent' }}>{props.children}</Pressable>,
    tabBarIcon: ({ color, focused }) => {
      return <View style={{ width: 38, height: 30, borderRadius: 16, backgroundColor: focused ? theme.soft : 'transparent', alignItems: 'center', justifyContent: 'center' }}><AppIcon name={icons[route.name] ?? 'tabHome'} size={20} color={String(color)} strokeWidth={focused ? 2.2 : 1.8} /></View>;
    },
  })}>
    <Tabs.Screen name="index" />
    <Tabs.Screen name="calendar" />
    <Tabs.Screen name="settings" />
  </Tabs>;
}
