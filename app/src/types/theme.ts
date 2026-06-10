export type ThemeName = 'gray' | 'green' | 'pink' | 'blue' | 'purple';

export interface ThemeConfig {
  name: ThemeName;
  label: string;
  // Primary color (main brand color - muted/sage version)
  primary: string;        // HSL value
  primaryForeground: string;
  primaryLight: string;   // Very light tint for backgrounds
  primaryMuted: string;   // Muted version for tags/badges
  // Background
  background: string;
  backgroundWarm: string; // Slightly warm tinted bg
  // Card
  card: string;
  cardForeground: string;
  // Text
  foreground: string;
  mutedForeground: string;
  // Accent (secondary actions)
  accent: string;
  accentForeground: string;
  // Border
  border: string;
  input: string;
  ring: string;
  // Special UI
  heroGradient: string;   // Hero section gradient
  statCard1: string;      // Stat card accent color 1
  statCard2: string;      // Stat card accent color 2
  statCard3: string;      // Stat card accent color 3
  success: string;        // Success/green tint
  warning: string;        // Warning/yellow tint
  danger: string;         // Danger/red tint
  // RGB for opacity variations
  primaryRgb: string;
}

export const THEMES: Record<ThemeName, ThemeConfig> = {
  gray: {
    name: 'gray',
    label: '淡雾灰',
    primary: '220 9% 46%',
    primaryForeground: '0 0% 100%',
    primaryLight: '220 20% 97%',
    primaryMuted: '220 14% 90%',
    background: '0 0% 99%',
    backgroundWarm: '220 14% 97%',
    card: '0 0% 100%',
    cardForeground: '220 20% 20%',
    foreground: '220 20% 18%',
    mutedForeground: '220 9% 56%',
    accent: '220 14% 94%',
    accentForeground: '220 20% 20%',
    border: '220 13% 90%',
    input: '220 13% 90%',
    ring: '220 9% 46%',
    heroGradient: 'from-slate-500 to-slate-600',
    statCard1: '210 20% 55%',
    statCard2: '215 18% 48%',
    statCard3: '220 15% 42%',
    success: '145 30% 55%',
    warning: '38 60% 58%',
    danger: '0 55% 60%',
    primaryRgb: '107 114 128',
  },
  green: {
    name: 'green',
    label: '淡薄荷',
    primary: '158 35% 42%',
    primaryForeground: '0 0% 100%',
    primaryLight: '150 30% 96%',
    primaryMuted: '150 22% 88%',
    background: '145 20% 99%',
    backgroundWarm: '145 18% 97%',
    card: '0 0% 100%',
    cardForeground: '155 25% 18%',
    foreground: '155 25% 16%',
    mutedForeground: '150 15% 50%',
    accent: '150 20% 92%',
    accentForeground: '155 25% 18%',
    border: '150 18% 88%',
    input: '150 18% 88%',
    ring: '158 35% 42%',
    heroGradient: 'from-emerald-500 to-teal-600',
    statCard1: '158 40% 50%',
    statCard2: '165 35% 45%',
    statCard3: '150 30% 42%',
    success: '145 35% 52%',
    warning: '38 55% 58%',
    danger: '0 50% 60%',
    primaryRgb: '72 161 125',
  },
  pink: {
    name: 'pink',
    label: '淡桃粉',
    primary: '345 45% 55%',
    primaryForeground: '0 0% 100%',
    primaryLight: '340 30% 97%',
    primaryMuted: '340 25% 90%',
    background: '340 15% 99%',
    backgroundWarm: '340 12% 97%',
    card: '0 0% 100%',
    cardForeground: '340 25% 20%',
    foreground: '340 20% 18%',
    mutedForeground: '340 15% 52%',
    accent: '340 18% 93%',
    accentForeground: '340 25% 20%',
    border: '340 15% 90%',
    input: '340 15% 90%',
    ring: '345 45% 55%',
    heroGradient: 'from-rose-400 to-pink-500',
    statCard1: '345 50% 60%',
    statCard2: '340 45% 55%',
    statCard3: '335 40% 52%',
    success: '145 30% 55%',
    warning: '38 60% 58%',
    danger: '350 55% 58%',
    primaryRgb: '207 112 138',
  },
  blue: {
    name: 'blue',
    label: '淡天蓝',
    primary: '210 50% 52%',
    primaryForeground: '0 0% 100%',
    primaryLight: '210 40% 97%',
    primaryMuted: '210 30% 90%',
    background: '210 20% 99%',
    backgroundWarm: '210 15% 97%',
    card: '0 0% 100%',
    cardForeground: '215 30% 18%',
    foreground: '215 25% 16%',
    mutedForeground: '210 18% 52%',
    accent: '210 22% 92%',
    accentForeground: '215 30% 18%',
    border: '210 20% 90%',
    input: '210 20% 90%',
    ring: '210 50% 52%',
    heroGradient: 'from-sky-400 to-blue-500',
    statCard1: '205 55% 58%',
    statCard2: '210 50% 52%',
    statCard3: '215 45% 48%',
    success: '145 30% 55%',
    warning: '38 60% 58%',
    danger: '0 55% 60%',
    primaryRgb: '66 143 194',
  },
  purple: {
    name: 'purple',
    label: '淡薰衣草',
    primary: '270 40% 55%',
    primaryForeground: '0 0% 100%',
    primaryLight: '270 30% 97%',
    primaryMuted: '270 22% 90%',
    background: '270 15% 99%',
    backgroundWarm: '270 12% 97%',
    card: '0 0% 100%',
    cardForeground: '270 25% 18%',
    foreground: '270 22% 16%',
    mutedForeground: '270 15% 52%',
    accent: '270 18% 92%',
    accentForeground: '270 25% 18%',
    border: '270 15% 90%',
    input: '270 15% 90%',
    ring: '270 40% 55%',
    heroGradient: 'from-violet-400 to-purple-500',
    statCard1: '268 45% 60%',
    statCard2: '270 40% 55%',
    statCard3: '272 35% 50%',
    success: '145 30% 55%',
    warning: '38 60% 58%',
    danger: '340 50% 58%',
    primaryRgb: '147 100 188',
  },
};

export const DEFAULT_THEME: ThemeName = 'pink';
