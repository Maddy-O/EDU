import { Chapter, Topic } from '@/types';

export const MOCK_CHAPTERS: Record<string, Chapter[]> = {
  math: [
    { name: 'Real Numbers', topic_count: 4 },
    { name: 'Polynomials', topic_count: 5 },
    { name: 'Coordinate Geometry', topic_count: 3 },
    { name: 'Linear Equations in Two Variables', topic_count: 4 },
    { name: 'Lines and Angles', topic_count: 3 },
    { name: 'Triangles', topic_count: 6 },
    { name: 'Quadrilaterals', topic_count: 4 },
    { name: 'Circles', topic_count: 3 },
    { name: "Heron's Formula", topic_count: 2 },
    { name: 'Surface Areas and Volumes', topic_count: 6 },
    { name: 'Statistics', topic_count: 4 },
    { name: 'Probability', topic_count: 3 },
  ],
  science: [
    { name: 'Matter in Our Surroundings', topic_count: 4 },
    { name: 'Is Matter Around Us Pure', topic_count: 3 },
    { name: 'Atoms and Molecules', topic_count: 5 },
    { name: 'Structure of the Atom', topic_count: 4 },
    { name: 'The Fundamental Unit of Life', topic_count: 3 },
    { name: 'Tissues', topic_count: 4 },
    { name: 'Motion', topic_count: 5 },
    { name: 'Force and Laws of Motion', topic_count: 4 },
    { name: 'Gravitation', topic_count: 4 },
    { name: 'Work and Energy', topic_count: 3 },
    { name: 'Sound', topic_count: 4 },
    { name: 'Why Do We Fall Ill', topic_count: 3 },
    { name: 'Natural Resources', topic_count: 3 },
  ],
};

// Generic realistic topics for any chapter — used when API has no data yet
export function getMockTopics(chapter: string): Topic[] {
  const base = chapter.toLowerCase().replace(/\s+/g, '-');
  return [
    { id: `${base}-t1`, name: `Introduction & Key Concepts`, question_count: 15 },
    { id: `${base}-t2`, name: `Core Theorems & Formulae`, question_count: 20 },
    { id: `${base}-t3`, name: `Solved Examples`, question_count: 18 },
    { id: `${base}-t4`, name: `Application Problems`, question_count: 25 },
    { id: `${base}-t5`, name: `Previous Year Questions`, question_count: 30 },
  ];
}
