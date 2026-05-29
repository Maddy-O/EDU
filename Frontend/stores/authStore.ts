import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  profileComplete: boolean;
  isHydrated: boolean;
  setAuth: (user: User, accessToken: string, profileComplete?: boolean) => void;
  setUser: (user: User) => void;
  setAccessToken: (token: string) => void;
  setProfileComplete: (v: boolean) => void;
  logout: () => void;
  setHydrated: () => void;
}

const secureStorage = Platform.OS === 'web'
  ? AsyncStorage
  : {
      getItem: (key: string) => SecureStore.getItemAsync(key),
      setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
      removeItem: (key: string) => SecureStore.deleteItemAsync(key),
    };

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      profileComplete: true,
      isHydrated: false,
      setAuth: (user, accessToken, profileComplete = true) =>
        set({ user, accessToken, profileComplete }),
      setUser: (user) => set({ user }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setProfileComplete: (profileComplete) => set({ profileComplete }),
      logout: () => set({ user: null, accessToken: null, profileComplete: true }),
      setHydrated: () => set({ isHydrated: true }),
    }),
    {
      name: 'auth-secure-storage',
      storage: createJSONStorage(() => secureStorage),
      partialize: (s) => ({ user: s.user, accessToken: s.accessToken }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
