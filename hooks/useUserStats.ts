import { useQuery } from '@tanstack/react-query';
import * as UserService from '@/services/user';
import { useAuthStore } from '@/stores/authStore';

export function useUserStats() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['user-stats'],
    queryFn: () => UserService.getUserStats(accessToken!),
    enabled: !!accessToken,
    // Stats change on every submission — refetch on focus, never stale-serve.
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
