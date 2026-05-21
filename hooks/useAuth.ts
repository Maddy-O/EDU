import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import * as AuthService from '@/services/auth';
import { useAuthStore } from '@/stores/authStore';

// ─── Email auth ───────────────────────────────────────────────────────────────

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: AuthService.login,
    onSuccess: async (data) => {
      await AuthService.saveTokens(data.access_token, data.refresh_token);
      setAuth(data.user, data.access_token, data.profile_complete ?? true);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: AuthService.signup,
    // No auth state set — user must verify email before logging in
  });
}

export function useVerifyOtp() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: ({ email, otp }: { email: string; otp: string }) =>
      AuthService.verifyOtp(email, otp),
    onSuccess: async (data) => {
      await AuthService.saveTokens(data.access_token, data.refresh_token);
      setAuth(data.user, data.access_token, data.profile_complete ?? true);
    },
  });
}

export function useResendOtp() {
  return useMutation({
    mutationFn: (email: string) => AuthService.resendOtp(email),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => AuthService.forgotPassword(email),
  });
}

// ─── Google OAuth ─────────────────────────────────────────────────────────────

export function useGoogleLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: (idToken: string) => AuthService.googleAuth(idToken),
    onSuccess: async (data) => {
      await AuthService.saveTokens(data.access_token, data.refresh_token);
      setAuth(data.user, data.access_token, data.profile_complete ?? true);
    },
  });
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export function useLogout() {
  const { accessToken, logout } = useAuthStore();
  return async () => {
    try {
      const [, refreshToken] = await AuthService.loadTokens();
      if (accessToken && refreshToken) {
        await AuthService.logout(accessToken, refreshToken);
      }
    } catch {
      // always clear local state even if server call fails
    } finally {
      await AuthService.deleteTokens();
      logout();
    }
  };
}

// ─── Update profile ───────────────────────────────────────────────────────────

export function useUpdateProfile() {
  const { accessToken, user, setUser } = useAuthStore();
  return useMutation({
    mutationFn: (payload: AuthService.UpdateProfilePayload) => {
      if (!accessToken) throw new Error('Not authenticated');
      return AuthService.updateProfile(accessToken, payload);
    },
    onSuccess: (updatedUser, payload) => {
      if (updatedUser?.id) {
        setUser(updatedUser);
      } else if (user) {
        setUser({ ...user, ...payload } as typeof user);
      }
    },
  });
}

// ─── Complete profile (Google OAuth users) ────────────────────────────────────

export function useCompleteProfile() {
  const { accessToken, setUser, setProfileComplete } = useAuthStore();
  return useMutation({
    mutationFn: (payload: AuthService.CompleteProfilePayload) => {
      if (!accessToken) throw new Error('Not authenticated');
      return AuthService.completeProfile(accessToken, payload);
    },
    onSuccess: (user) => {
      setUser(user);
      setProfileComplete(true);
    },
  });
}

// ─── Username availability ────────────────────────────────────────────────────

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export function useCheckUsername(username: string) {
  const [debounced, setDebounced] = useState(username);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(username), 500);
    return () => clearTimeout(t);
  }, [username]);

  return useQuery({
    queryKey: ['username-check', debounced],
    queryFn: () => AuthService.checkUsername(debounced),
    enabled: USERNAME_REGEX.test(debounced),
    staleTime: 30_000,
    retry: false,
  });
}

// ─── Bootstrap (app start token validation) ───────────────────────────────────

export function useBootstrap() {
  const [ready, setReady] = useState(false);
  const { setAuth, logout, isHydrated } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;

    async function bootstrap() {
      try {
        const [storedAccess, storedRefresh] = await AuthService.loadTokens();
        if (!storedAccess || !storedRefresh) { logout(); setReady(true); return; }

        try {
          const user = await AuthService.getMe(storedAccess);
          setAuth(user, storedAccess);
          setReady(true);
          return;
        } catch {
          // access token expired — try refresh
        }

        const tokens = await AuthService.refreshTokens(storedRefresh);
        await AuthService.saveTokens(tokens.access_token, tokens.refresh_token);
        const user = await AuthService.getMe(tokens.access_token);
        setAuth(user, tokens.access_token);
      } catch {
        await AuthService.deleteTokens();
        logout();
      } finally {
        setReady(true);
      }
    }

    bootstrap();
  }, [isHydrated]);

  return ready;
}
