import type { NoteTopic } from './types';

const outputLabel = 'Output (n = 5)';

export const starPatterns: NoteTopic = {
  id: 'star-patterns',
  name: 'Star Patterns',
  heading: '1. Star Patterns (*)',
  cards: [
    {
      title: '1. Square',
      note: 'Note: Every row is the same: n stars.',
      code: 'n = 5\nfor i in range(n):\n    print("*" * n)',
      output: '*****\n*****\n*****\n*****\n*****',
      outputLabel,
    },
    {
      title: '2. Right-Angled Triangle',
      note: 'Note: Row i prints (i + 1) stars: 1, 2, 3, 4, 5.',
      code: 'n = 5\nfor i in range(n):\n    print("*" * (i + 1))',
      output: '*\n**\n***\n****\n*****',
      outputLabel,
    },
    {
      title: '3. Inverted Triangle',
      note: 'Note: Row i prints (n - i) stars: 5, 4, 3, 2, 1.',
      code: 'n = 5\nfor i in range(n):\n    print("*" * (n - i))',
      output: '*****\n****\n***\n**\n*',
      outputLabel,
    },
    {
      title: '4. Right-Aligned Triangle (Mirror)',
      note: 'Note: Print (n - i - 1) spaces first, then (i + 1) stars.',
      code: 'n = 5\nfor i in range(n):\n    gap = " " * (n - i - 1)\n    print(gap + "*" * (i + 1))',
      output: '    *\n   **\n  ***\n ****\n*****',
      outputLabel,
    },
    {
      title: '5. Pyramid',
      note: 'Note: Row i prints (2 * i + 1) stars: 1, 3, 5, 7, 9.',
      code: 'n = 5\nfor i in range(n):\n    gap = " " * (n - i - 1)\n    print(gap + "*" * (2 * i + 1))',
      output: '    *\n   ***\n  *****\n *******\n*********',
      outputLabel,
    },
    {
      title: '6. Diamond',
      note: 'Note: A pyramid going up, then the same rows going down without the widest one.',
      code: 'n = 5\nup = list(range(n))\ndown = up[-2::-1]\nfor i in up + down:\n    gap = " " * (n - i - 1)\n    print(gap + "*" * (2 * i + 1))',
      output: '    *\n   ***\n  *****\n *******\n*********\n *******\n  *****\n   ***\n    *',
      outputLabel,
    },
  ],
};
