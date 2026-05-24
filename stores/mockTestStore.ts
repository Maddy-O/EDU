import { create } from 'zustand';

// In-progress paper state for the mock-test runner.
//
// The server is the source of truth for the question list and session
// status — this store only holds CLIENT-ONLY ephemera:
//   - timer deadline (when this paper auto-submits)
//   - the running map of selected answers (kept here so the user can
//     navigate Q1 → Q2 → back to Q1 without losing their pick)
//   - the optimistic "submitting" flag
//
// Cleared whenever the runner unmounts after a successful submit.

import { MockAnswerLabel } from '@/types';

interface PaperState {
  testId: string;
  deadlineMs: number | null; // epoch ms when paper auto-submits
  answers: Record<string, MockAnswerLabel | null>; // template_id -> label
  submitting: boolean;
}

interface MockTestStore {
  paper: PaperState | null;
  startPaper: (testId: string, durationMinutes?: number) => void;
  setAnswer: (templateId: string, label: MockAnswerLabel | null) => void;
  setSubmitting: (v: boolean) => void;
  clear: () => void;
}

export const useMockTestStore = create<MockTestStore>((set) => ({
  paper: null,
  startPaper: (testId, durationMinutes) =>
    set({
      paper: {
        testId,
        deadlineMs: durationMinutes
          ? Date.now() + durationMinutes * 60 * 1000
          : null,
        answers: {},
        submitting: false,
      },
    }),
  setAnswer: (templateId, label) =>
    set((s) => {
      if (!s.paper) return {};
      return {
        paper: {
          ...s.paper,
          answers: { ...s.paper.answers, [templateId]: label },
        },
      };
    }),
  setSubmitting: (v) =>
    set((s) => (s.paper ? { paper: { ...s.paper, submitting: v } } : {})),
  clear: () => set({ paper: null }),
}));
