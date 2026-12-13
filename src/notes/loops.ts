import type { NoteTopic } from './types';

export const loops: NoteTopic = {
  id: 'loops',
  name: 'Loops',
  heading: '3. Loops',
  cards: [
    {
      title: '1. for with range',
      note: 'Note: range(start, stop, step) never reaches stop.',
      code: 'for i in range(3):\n    print(i)\nfor i in range(10, 4, -3):\n    print(i)',
      output: '0\n1\n2\n10\n7',
    },
    {
      title: '2. for over a List',
      note: 'Note: The loop hands you the items, not their positions.',
      code: 'for pet in ["cat", "dog"]:\n    print(pet, len(pet))',
      output: 'cat 3\ndog 3',
    },
    {
      title: '3. enumerate',
      note: 'Note: Use it when you need the position too.',
      code: 'pets = ["cat", "dog"]\nfor i, p in enumerate(pets, 1):\n    print(i, p)',
      output: '1 cat\n2 dog',
    },
    {
      title: '4. while',
      note: 'Note: Change the variable inside, or the loop never ends.',
      code: 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("Go!")',
      output: '3\n2\n1\nGo!',
    },
    {
      title: '5. break and continue',
      note: 'Note: continue skips one turn, and break ends the loop.',
      code: 'for i in range(10):\n    if i % 2 == 0:\n        continue\n    if i > 6:\n        break\n    print(i)',
      output: '1\n3\n5',
    },
    {
      title: '6. Loop in a Loop',
      note: 'Note: The inner loop runs fully for each outer turn.',
      code: 'for a in range(1, 4):\n    for b in range(1, 4):\n        print(a * b, end=" ")\n    print()',
      output: '1 2 3 \n2 4 6 \n3 6 9 ',
    },
  ],
};
