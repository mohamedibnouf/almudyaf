import { createElement } from 'react';
import {
  Baby,
  BarChart,
  Building2,
  Cake,
  CheckCircle,
  Gem,
  GraduationCap,
  Heart,
  Layout,
  Mail,
  MessageCircle,
  Palette,
  Smartphone,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from 'lucide-react';

/**
 * Explicit map of icon names stored in the database (kebab-case) to Lucide
 * components. Unknown names never index into the lucide-react module.
 */
const iconMap: Record<string, LucideIcon> = {
  baby: Baby,
  'bar-chart': BarChart,
  'building-2': Building2,
  cake: Cake,
  'check-circle': CheckCircle,
  gem: Gem,
  'graduation-cap': GraduationCap,
  heart: Heart,
  layout: Layout,
  mail: Mail,
  'message-circle': MessageCircle,
  palette: Palette,
  smartphone: Smartphone,
  sparkles: Sparkles,
  star: Star,
  users: Users,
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
  if (!iconName) {
    return fallback;
  }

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
