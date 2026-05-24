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

// Theme: premium indigo + warm coral accent on a cool blue-gray
// background. Replaces the prior emerald-on-white scheme.
export const LightColors: AppColors = {
  primary: '#4F46E5', // indigo-600
  secondary: '#F97066', // warm coral accent
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  bg: '#F4F5FA', // soft cool gray-blue
  card: '#FFFFFF',
  text: '#0F172A', // slate-900
  muted: '#64748B', // slate-500
  border: '#E2E8F0', // slate-200
};

export const DarkColors: AppColors = {
  primary: '#818CF8', // indigo-400
  secondary: '#FB7C72',
  success: '#22C386',
  warning: '#F59E0B',
  error: '#F87171',
  bg: '#0B1020',
  card: '#141A2E',
  text: '#E2E8F0',
  muted: '#94A3B8',
  border: '#1E293B',
};

// Static fallback — use useTheme().colors for reactive colors in components
export const Colors = LightColors;
export type ColorKey = keyof AppColors;
