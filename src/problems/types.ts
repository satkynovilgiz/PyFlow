export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Expert'];

export const topics = ['Basics', 'Strings', 'Arrays', 'Hash Map', 'Set', 'Two Pointers', 'Sliding Window', 'Stack', 'Queue', 'Binary Search',
  'Recursion', 'Dynamic Programming', 'Graph', 'BFS/DFS', 'Heap', 'Design', 'Math', 'Sorting'] as const;
export type Topic = typeof topics[number];

export type Json = null | boolean | number | string | Json[];
export type TestCase = { args: Json[]; expected: Json; hidden?: boolean };
export type Compare = 'exact' | 'unordered' | 'float' | 'custom';

export type Problem = {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  level: number;                 // 1 to 7, the node on the roadmap
  topics: Topic[];
  description: string;           // Markdown
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  kind: 'function' | 'class';
  functionName: string;
  params: string[];
  starterCode: string;
  tests: TestCase[];
  compare: Compare;
  checker?: string;              // Python: def check(args, result, expected) -> bool
  // The answer is the changed first argument: all of it, or the first k items when the function returns k.
  inPlace?: 'all' | 'prefix';
  hints: string[];
  solution: { code: string; explanation: string; time: string; space: string };
  related: string[];
};

// What lists, search and the roadmap need. Solutions and tests load only on the problem page.
export type ProblemMeta = Pick<Problem, 'id' | 'slug' | 'title' | 'difficulty' | 'level' | 'topics'>;
