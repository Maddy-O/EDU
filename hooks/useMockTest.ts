import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as TestsService from '@/services/tests';
import { useAuthStore } from '@/stores/authStore';
import { MockSubmitAnswer } from '@/types';

const STALE = 5 * 60 * 1000;

export function useMockBlueprints() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['mock', 'blueprints'],
    queryFn: () => TestsService.listMockBlueprints(accessToken!),
    enabled: !!accessToken,
    staleTime: STALE,
  });
}

// Starting a mock is a mutation (it allocates a fresh session per call,
// excludes previously-seen questions, persists state server-side).
export function useStartMockPaper() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useMutation({
    mutationFn: (blueprintId: string) =>
      TestsService.startMockPaper(accessToken!, blueprintId),
  });
}

export function useSubmitMockPaper() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { testId: string; answers: MockSubmitAnswer[] }) =>
      TestsService.submitMockPaper(accessToken!, vars.testId, vars.answers),
    onSuccess: (_data, vars) => {
      // After grading, the result endpoint + user stats are both stale.
      qc.invalidateQueries({ queryKey: ['mock', 'result', vars.testId] });
      qc.invalidateQueries({ queryKey: ['user-stats'] });
    },
  });
}

export function useMockResult(testId: string, enabled = true) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['mock', 'result', testId],
    queryFn: () => TestsService.getMockResult(accessToken!, testId),
    enabled: !!accessToken && !!testId && enabled,
    staleTime: 0,
  });
}
