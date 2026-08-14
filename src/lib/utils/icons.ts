import { createElement } from 'react';
import {
  Armchair,
  Baby,
  BarChart,
  Building2,
  Cake,
  CheckCircle,
  Circle,
  Flower2,
  Gem,
  GraduationCap,
  Heart,
  Lamp,
  Layout,
  Mail,
  MessageCircle,
  Palette,
  Smartphone,
  Sparkles,
  Star,
  Table2,
  Tent,
  Users,
  Utensils,
  UtensilsCrossed,
  Wine,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  armchair: Armchair,
  baby: Baby,
  'bar-chart': BarChart,
  'building-2': Building2,
  cake: Cake,
  'check-circle': CheckCircle,
  circle: Circle,
  'flower-2': Flower2,
  gem: Gem,
  'graduation-cap': GraduationCap,
  heart: Heart,
  lamp: Lamp,
  layout: Layout,
  mail: Mail,
  'message-circle': MessageCircle,
  palette: Palette,
  smartphone: Smartphone,
  sparkles: Sparkles,
  star: Star,
  table: Table2,
  tent: Tent,
  users: Users,
  utensils: Utensils,
  'utensils-crossed': UtensilsCrossed,
  wine: Wine,
};

function normalizeIconName(iconName: string): string {
  return iconName
    .trim()
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase();
}

export function getLucideIcon(
  iconName: string | null | undefined,
  fallback: LucideIcon = Sparkles
): LucideIcon {
  if (!iconName) return fallback;
  return iconMap[normalizeIconName(iconName)] ?? fallback;
}

export function getEventIcon(iconName: string | null | undefined): LucideIcon {
  return getLucideIcon(iconName, Sparkles);
}

export function LucideIconView({
  name,
  className,
  fallback = Sparkles,
}: {
  name: string | null | undefined;
  className?: string;
  fallback?: LucideIcon;
}) {
  return createElement(getLucideIcon(name, fallback), { className });
}
