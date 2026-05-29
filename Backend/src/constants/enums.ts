export enum ERROR_CODES {
  SUCCESS = 'SUC-200',
  NOT_FOUND = 'ERR-400',
  INCORRECT_PASSWORD = 'ERR-400',
  INVALID_REQUEST = 'ERR-400',
  REQUIRED = 'ERR-400',
  UNAUTHORIZED = 'ERR-401',
  FORBIDDEN = 'ERR-401',
  TOO_MANY_REQUESTS = 'ERR-400',
  BAD_REQUEST = 'ERR-400',
  CONFLICT = 'ERR-409',
  VALIDATION = 'ERR-422',
  INTERNAL = 'ERR-500',
}

export enum DifficultyBucket {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
}

export enum PracticeMode {
  FOUNDATION = 'foundation',
  COMPETITIVE = 'competitive',
}

// Set-based practice progression: students unlock questions 5 at a time.
// Finishing one set advances them to the next; future sets are locked.
// Unlock requires hitting at least PRACTICE_UNLOCK_PCT on the set.
export const PRACTICE_SET_SIZE = 5
export const PRACTICE_UNLOCK_PCT = 80

// Portal split for the two student-facing tracks:
//   FOUNDATION = NCERT-faithful d1-d4 items (NCERT-style language,
//                identification + short-chain reasoning; ramp-up
//                practice for the regular Class-9 syllabus).
//   COMPETITIVE = only the d=5 multi-step HOTS items (the 9.5/10
//                hard bar; Olympiad / JEE-foundation tier; feeds the
//                competitive leaderboard).
// Live bank under this split: ~323 foundation + ~1775 competitive.
export const MODE_RANGE: Record<PracticeMode, [number, number]> = {
  [PracticeMode.FOUNDATION]: [1, 4],
  [PracticeMode.COMPETITIVE]: [5, 5],
}

export enum LeaderboardFilter {
  NATIONAL = 'national',
  CITY = 'city',
  SCHOOL = 'school',
}

// Student-facing difficulty mapping — must mirror mcq/cli.py:
//   Easy = d1-2, Medium = d3-4, Hard = d5 only
export const DIFFICULTY_RANGE: Record<DifficultyBucket, [number, number]> = {
  [DifficultyBucket.EASY]: [1, 2],
  [DifficultyBucket.MEDIUM]: [3, 4],
  [DifficultyBucket.HARD]: [5, 5],
}

// Official CBSE Class-10 Mathematics unit-wise weightage (out of 80).
// A mock paper draws MCQs in these proportions.
export const CBSE_MATH_BLUEPRINT: { unit: string; marks: number;
  chapters: string[] }[] = [
  { unit: 'Number Systems', marks: 6,
    chapters: ['Real Numbers'] },
  { unit: 'Algebra', marks: 20,
    chapters: ['Polynomials',
      'Pair of Linear Equations in Two Variables',
      'Quadratic Equations', 'Arithmetic Progressions'] },
  { unit: 'Coordinate Geometry', marks: 6,
    chapters: ['Coordinate Geometry'] },
  { unit: 'Geometry', marks: 15,
    chapters: ['Triangles', 'Circles'] },
  { unit: 'Trigonometry', marks: 12,
    chapters: ['Introduction to Trigonometry',
      'Some Applications of Trigonometry'] },
  { unit: 'Mensuration', marks: 10,
    chapters: ['Areas Related to Circles',
      'Surface Areas and Volumes'] },
  { unit: 'Statistics & Probability', marks: 11,
    chapters: ['Statistics', 'Probability'] },
]
export const CBSE_MATH_TOTAL_MARKS = 80
