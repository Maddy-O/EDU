import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as PracticeService from '@/services/practice';
import { useAuthStore } from '@/stores/authStore';
import { PracticeMode, SubmitPracticePayload } from '@/types';

const STALE = 5 * 60 * 1000;

export function useChapters(subject: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const cls = useAuthStore((s) => s.user?.class);
  return useQuery({
    queryKey: ['chapters', subject, cls],
    queryFn: () => PracticeService.getChapters(accessToken!, subject, cls),
    enabled: !!accessToken && !!subject && !!cls,
    staleTime: STALE,
  });
}

export function useTopicsInChapter(subject: string, chapter: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const cls = useAuthStore((s) => s.user?.class);
  return useQuery({
    queryKey: ['topics', subject, chapter, cls],
    queryFn: () => PracticeService.getTopicsInChapter(accessToken!, subject, chapter, cls),
    enabled: !!accessToken && !!subject && !!chapter && !!cls,
    staleTime: STALE,
  });
}

export function useQuestions(
  topicId: string,
  mode: PracticeMode,
  enabled: boolean,
  setIndex?: number,
) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['questions', topicId, mode, setIndex ?? 'all'],
    queryFn: () => PracticeService.getQuestions(accessToken!, topicId, mode, setIndex),
    // Set-bound batches: refetch every visit so re-entering a set re-gates
    // server-side. For "all questions" (legacy path) keep the 5-min cache.
    enabled: !!accessToken && !!topicId && enabled,
    staleTime: setIndex ? 0 : STALE,
  });
}

export function useSets(topicId: string, mode: PracticeMode, enabled = true) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['sets', topicId, mode],
    queryFn: () => PracticeService.getSets(accessToken!, topicId, mode),
    enabled: !!accessToken && !!topicId && enabled,
    // Always fresh — student's progression changes after every set.
    staleTime: 0,
  });
}

export function useSubmitPractice() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitPracticePayload) =>
      PracticeService.submitPractice(accessToken!, payload),
    onSuccess: (_data, variables) => {
      // After a submission the Progress tab + sets list are both stale.
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      queryClient.invalidateQueries({
        queryKey: ['sets', variables.topic_id, variables.mode],
      });
    },
  });
}
