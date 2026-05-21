import { useQuery, useMutation } from '@tanstack/react-query';
import * as PracticeService from '@/services/practice';
import { useAuthStore } from '@/stores/authStore';
import { PracticeMode, SubmitPracticePayload } from '@/types';

const STALE = 5 * 60 * 1000;

export function useChapters(subject: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['chapters', subject],
    queryFn: () => PracticeService.getChapters(accessToken!, subject),
    enabled: !!accessToken && !!subject,
    staleTime: STALE,
  });
}

export function useTopicsInChapter(subject: string, chapter: string) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['topics', subject, chapter],
    queryFn: () => PracticeService.getTopicsInChapter(accessToken!, subject, chapter),
    enabled: !!accessToken && !!subject && !!chapter,
    staleTime: STALE,
  });
}

export function useQuestions(topicId: string, mode: PracticeMode, enabled: boolean) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['questions', topicId, mode],
    queryFn: () => PracticeService.getQuestions(accessToken!, topicId, mode),
    enabled: !!accessToken && !!topicId && enabled,
    staleTime: STALE,
  });
}

export function useSubmitPractice() {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useMutation({
    mutationFn: (payload: SubmitPracticePayload) =>
      PracticeService.submitPractice(accessToken!, payload),
  });
}
