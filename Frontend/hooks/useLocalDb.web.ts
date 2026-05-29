import { Chapter, Topic, Question, PracticeMode } from '@/types';

export function useLocalDb() {
  return {
    getChapters: async (_subject: string, _classLevel: number): Promise<Chapter[]> => [],
    getTopicsInChapter: async (
      _subject: string,
      _chapter: string,
      _classLevel: number,
    ): Promise<Topic[]> => [],
    getQuestions: async (
      _topicId: string,
      _mode: PracticeMode,
      _limit?: number,
      _setIndex?: number,
    ): Promise<Question[]> => [],
    countQuestions: async (_topicId: string, _mode: PracticeMode): Promise<number> => 0,
  };
}
