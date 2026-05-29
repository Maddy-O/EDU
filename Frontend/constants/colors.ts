export type ThemePreference = 'light' | 'dark';

export interface AppColors {
  // Core semantic tokens
  primary: string;
  primaryContainer: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  errorContainer: string;
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  // Obsidian Intelligence surface hierarchy
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceBright: string;
  outlineVariant: string;
}

// Obsidian Intelligence — dark-first primary theme
export const DarkColors: AppColors = {
  primary: '#c2c1ff',
  primaryContainer: '#5e5ce6',
  secondary: '#c8c6c8',
  success: '#a8d5b5',
  warning: '#e8c56c',
  error: '#ffb4ab',
  errorContainer: '#93000a',
  bg: '#131314',
  card: '#201f20',
  text: '#e5e2e3',
  muted: '#c7c4d7',
  border: '#918fa0',
  surfaceContainerLowest: '#0e0e0f',
  surfaceContainerLow: '#1c1b1c',
  surfaceContainerHigh: '#2a2a2b',
  surfaceContainerHighest: '#353436',
  surfaceBright: '#39393a',
  outlineVariant: '#464554',
};

// Light adaptation — same scholarly aesthetic, inverted luminance
export const LightColors: AppColors = {
  primary: '#5e5ce6',
  primaryContainer: '#e8e8ff',
  secondary: '#6f6e70',
  success: '#2d7d5a',
  warning: '#9a6f00',
  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  bg: '#f7f7ff',
  card: '#ffffff',
  text: '#1a1a1b',
  muted: '#464554',
  border: '#c4c4d0',
  surfaceContainerLowest: '#f0f0f8',
  surfaceContainerLow: '#f7f7ff',
  surfaceContainerHigh: '#ebebf5',
  surfaceContainerHighest: '#e0e0ec',
  surfaceBright: '#ffffff',
  outlineVariant: '#d5d4e0',
};

// Static fallback — use useTheme().colors for reactive colors in components
export const Colors = DarkColors;
export type ColorKey = keyof AppColors;
