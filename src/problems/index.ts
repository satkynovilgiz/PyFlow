import sumOfAList from './basics/sum-of-a-list.ts';
import findTheMaximum from './basics/find-the-maximum.ts';
import countVowels from './basics/count-vowels.ts';
import reverseAString from './basics/reverse-a-string.ts';
import isPalindrome from './basics/is-palindrome.ts';
import type { Problem, ProblemMeta } from './types.ts';

export const problems: Problem[] = [
  sumOfAList, findTheMaximum, countVowels, reverseAString, isPalindrome,
];

export const problemMeta: ProblemMeta[] = problems.map(({ id, slug, title, difficulty, level, topics }) => ({ id, slug, title, difficulty, level, topics }));
