import {
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Groceries,
  Image as ImageIcon,
  LandPlot,
  Palette,
  PiggyBank,
  RefreshCw,
  Settings,
  ShoppingCart,
  Sun,
  TentTree,
  Trash2,
} from 'lucide-react-native';
import { ICON_NAMES, type AppIconName } from '../config/icons';

const ICON_COMPONENTS = {
  Groceries,
  Image: ImageIcon,
  CalendarDays,
  Settings,
  ShoppingCart,
  TentTree,
  CalendarClock,
  Palette,
  PiggyBank,
  LandPlot,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Sun,
  Trash2,
  CloudSun,
  Cloud,
  CloudFog,
  CloudRain,
  CloudSnow,
  CloudLightning,
};

type Props = {
  name: AppIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function AppIcon({ name, ...props }: Props) {
  const IconComponent = ICON_COMPONENTS[ICON_NAMES[name]];
  return <IconComponent {...props} />;
}
