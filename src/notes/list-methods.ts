import type { NoteTopic } from './types';

export const listMethods: NoteTopic = {
  id: 'list-methods',
  name: 'List Methods',
  heading: '4. List Methods',
  cards: [
    {
      title: '1. Adding Items',
      note: 'Note: append adds one item, and extend adds each item of another list.',
      code: 'a = [1, 2]\na.append(3)\na.extend([4, 5])\na.insert(0, 99)\nprint(a)',
      output: '[99, 1, 2, 3, 4, 5]',
    },
    {
      title: '2. Removing Items',
      note: 'Note: pop uses a position, and remove uses a value.',
      code: 'a = [5, 6, 7, 6]\nlast = a.pop()\nfirst = a.pop(0)\na.remove(6)\nprint(last, first, a)',
      output: '6 5 [7]',
    },
    {
      title: '3. sort or sorted?',
      note: 'Note: sort changes the list and returns None. sorted makes a new list.',
      code: 'a = [3, 1, 2]\nprint(sorted(a))\nprint(a)\na.sort(reverse=True)\nprint(a)',
      output: '[1, 2, 3]\n[3, 1, 2]\n[3, 2, 1]',
    },
    {
      title: '4. Finding Items',
      note: 'Note: index raises a ValueError if the item is missing, so check with in first.',
      code: 'a = ["x", "y", "x"]\nprint("y" in a)\nprint(a.index("x"))\nprint(a.count("x"))',
      output: 'True\n0\n2',
    },
    {
      title: '5. Copying',
      note: 'Note: b = a is a second name for the same list, not a copy.',
      code: 'a = [1, 2]\nb = a\nc = a.copy()\na.append(3)\nprint(b)\nprint(c)',
      output: '[1, 2, 3]\n[1, 2]',
    },
    {
      title: '6. Turning Around',
      note: 'Note: reverse changes the list. a[::-1] makes a reversed copy.',
      code: 'a = [1, 2, 3]\nprint(a[::-1])\na.reverse()\nprint(a)\na.clear()\nprint(a)',
      output: '[3, 2, 1]\n[3, 2, 1]\n[]',
    },
  ],
};
