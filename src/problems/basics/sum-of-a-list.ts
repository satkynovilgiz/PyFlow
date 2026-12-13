import { problem } from '../define.ts';

export default problem({
  id: 1, slug: 'sum-of-a-list', title: 'Sum of a List', difficulty: 'Easy', level: 1, topics: ['Basics', 'Arrays'],
  description: `
A shop writes down every sale of the day in a list called \`nums\`. Refunds are stored as negative numbers.

Return the total of all the numbers. An empty day has a total of \`0\`.

Try it with a loop first, without the built-in \`sum()\`.`,
  examples: ['4 + 7 + 1 = 12.', 'The refund cancels the first sale.'],
  constraints: ['0 <= len(nums) <= 10,000', '-1,000,000 <= nums[i] <= 1,000,000'],
  signature: 'sum_list(nums: list[int]) -> int',
  tests: [[[[4, 7, 1]], 12], [[[5, -5]], 0], [[[]], 0], [[[9]], 9], [[[-3, -2, -1]], -6], [[[0, 0, 0]], 0], [[[1000000, 1000000]], 2000000], [[[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], 55]],
  hints: ['Keep a running total in a variable that starts at 0.', 'Add each number to the total inside a for loop, then return it after the loop.'],
  solution: {
    code: `
def sum_list(nums):
    total = 0
    for n in nums:
        total += n
    return total`,
    explanation: 'The total starts at 0, which is also the right answer for an empty list. Each number is added once.', time: 'O(n)', space: 'O(1)',
  },
  related: ['find-the-maximum', 'running-sum'],
});
