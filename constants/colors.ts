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
  primary: '#0C8F5F',
  secondary: '#F97066',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  bg: '#FAFBFA',
  card: '#FFFFFF',
  text: '#0D1B14',
  muted: '#6B7280',
  border: '#E6EAE7',
};

export const DarkColors: AppColors = {
  primary: '#22C386',
  secondary: '#FB7C72',
  success: '#22C386',
  warning: '#F59E0B',
  error: '#F87171',
  bg: '#0B1410',
  card: '#15201A',
  text: '#ECF4EF',
  muted: '#9AA59E',
  border: '#1F2C25',
};

// Static fallback — use useTheme().colors for reactive colors in components
export const Colors = LightColors;
export type ColorKey = keyof AppColors;
