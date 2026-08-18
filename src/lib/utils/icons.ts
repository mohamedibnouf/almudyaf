import { createElement } from 'react';
import {
  Armchair,
  Baby,
  BarChart,
  Building2,
  Cake,
  CheckCircle,
  Coffee,
  Flower2,
  Gem,
  GraduationCap,
  Heart,
  Lamp,
  Layers,
  Layout,
  Mail,
  MessageCircle,
  Mic,
  Palette,
  Smartphone,
  Snowflake,
  Sofa,
  Sparkles,
  Star,
  Tent,
  Utensils,
  Users,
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
  coffee: Coffee,
  flower: Flower2,
  gem: Gem,
  'graduation-cap': GraduationCap,
  heart: Heart,
  lamp: Lamp,
  layers: Layers,
  layout: Layout,
  mail: Mail,
  'message-circle': MessageCircle,
  mic: Mic,
  palette: Palette,
  smartphone: Smartphone,
  snowflake: Snowflake,
  sofa: Sofa,
  sparkles: Sparkles,
  star: Star,
  table: Layers,
  tent: Tent,
  utensils: Utensils,
  users: Users,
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
