import { problem } from '../define.ts';

export default problem({
  id: 2, slug: 'find-the-maximum', title: 'Find the Maximum', difficulty: 'Easy', level: 1, topics: ['Basics', 'Arrays'],
  description: `
A weather station sends you its temperature readings in a list \`nums\`.

Return the highest reading. The point of this exercise is to do the search yourself, so leave \`max()\` and sorting aside.`,
  examples: ['17 is higher than every other reading.', 'With only negative numbers, the one closest to zero wins.'],
  constraints: ['1 <= len(nums) <= 10,000', '-1,000,000 <= nums[i] <= 1,000,000'],
  signature: 'find_max(nums: list[int]) -> int',
  tests: [[[[3, 17, 9]], 17], [[[-8, -2, -5]], -2], [[[6]], 6], [[[1, 2, 3, 4]], 4], [[[4, 3, 2, 1]], 4], [[[7, 7, 7]], 7], [[[0, -1]], 0], [[[-1000000, 1000000, 0]], 1000000]],
  hints: ['Remember the best number you have seen so far.', 'Start with the first item, not with 0. Otherwise a list of negative numbers gives a wrong answer.'],
  solution: {
    code: `
def find_max(nums):
    best = nums[0]
    for n in nums:
        if n > best:
            best = n
    return best`,
    explanation: '`best` always holds the largest number seen so far. Starting from the first item keeps the answer correct when everything is negative.', time: 'O(n)', space: 'O(1)',
  },
  related: ['second-largest', 'sum-of-a-list'],
});
