import { useEffect } from 'react';
import { useColorScheme } from 'nativewind';
import { LightColors, DarkColors, type AppColors, type ThemePreference } from '../constants/colors';
import { useUiStore } from '../stores/uiStore';

interface UseThemeReturn {
  colors: AppColors;
  theme: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemePreference) => void;
}

export function useTheme(): UseThemeReturn {
  const rawTheme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const { setColorScheme } = useColorScheme();

  // Normalize in case a stale 'system' value survived the migration
  const theme: ThemePreference = rawTheme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    setColorScheme(theme);
  }, [theme, setColorScheme]);

  return {
    colors: theme === 'dark' ? DarkColors : LightColors,
    theme,
    resolvedTheme: theme,
    setTheme,
  };
}
