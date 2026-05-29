import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as PracticeService from '@/services/practice';
import { useAuthStore } from '@/stores/authStore';
import { useLocalDb } from '@/hooks/useLocalDb';
import { PracticeMode, SubmitPracticePayload } from '@/types';

// Chapters and topics come from the bundled on-device SQLite DB.
// Questions are also served locally — zero API calls for content.
// Set-progression state and submit still go to the server.

export function useChapters(subject: string) {
  const cls = useAuthStore((s) => s.user?.class);
  const { getChapters } = useLocalDb();
  return useQuery({
    queryKey: ['chapters', subject, cls],
    queryFn: () => getChapters(subject, cls!),
    enabled: !!subject && !!cls,
    staleTime: Infinity,
  });
}

export function useTopicsInChapter(subject: string, chapter: string) {
  const cls = useAuthStore((s) => s.user?.class);
  const { getTopicsInChapter } = useLocalDb();
  return useQuery({
    queryKey: ['topics', subject, chapter, cls],
    queryFn: () => getTopicsInChapter(subject, chapter, cls!),
    enabled: !!subject && !!chapter && !!cls,
    staleTime: Infinity,
  });
}

export function useQuestions(
  topicId: string,
  mode: PracticeMode,
  enabled: boolean,
  setIndex?: number,
) {
  const { getQuestions } = useLocalDb();
  return useQuery({
    queryKey: ['questions', topicId, mode, setIndex ?? 'all'],
    queryFn: () => getQuestions(topicId, mode, 50, setIndex),
    enabled: !!topicId && enabled,
    // Re-fetch on every set entry so the student gets a fresh shuffle.
    staleTime: setIndex ? 0 : Infinity,
  });
}

export function useSets(topicId: string, mode: PracticeMode, enabled = true) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['sets', topicId, mode],
    queryFn: () => PracticeService.getSets(accessToken!, topicId, mode),
    enabled: !!accessToken && !!topicId && enabled,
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
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
      queryClient.invalidateQueries({
        queryKey: ['sets', variables.topic_id, variables.mode],
      });
    },
  });
}
