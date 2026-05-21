import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemePreference } from '../constants/colors';

interface UiState {
  theme: ThemePreference;
  toastMessage: string | null;
  toastType: 'success' | 'error' | 'info' | null;
  setTheme: (theme: ThemePreference) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: 'light',
      toastMessage: null,
      toastType: null,
      setTheme: (theme) => set({ theme }),
      showToast: (message, type = 'info') => set({ toastMessage: message, toastType: type }),
      hideToast: () => set({ toastMessage: null, toastType: null }),
    }),
    {
      name: 'ui-store',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ theme: state.theme }),
      migrate: (persisted, version) => {
        const s = (persisted ?? {}) as Partial<UiState>;
        if (version < 1 && s.theme !== 'light' && s.theme !== 'dark') {
          s.theme = 'light';
        }
        return s;
      },
    },
  ),
);
