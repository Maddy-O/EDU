export type ThemePreference = 'light' | 'dark';

export interface AppColors {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  bg: string;
  card: string;
  text: string;
  muted: string;
  border: string;
}

export const LightColors: AppColors = {
  primary: '#6C63FF',
  secondary: '#FF6584',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  bg: '#F8F9FA',
  card: '#FFFFFF',
  text: '#1A1A2E',
  muted: '#6B7280',
  border: '#E5E7EB',
};

export const DarkColors: AppColors = {
  primary: '#7B74FF',
  secondary: '#FF6584',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  bg: '#0F0F14',
  card: '#1C1C27',
  text: '#F0EFF8',
  muted: '#9CA3AF',
  border: '#2E2E3A',
};

// Static fallback — use useTheme().colors for reactive colors in components
export const Colors = LightColors;
export type ColorKey = keyof AppColors;
