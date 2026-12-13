import type { NoteTopic } from './types';

export const dictionaryMethods: NoteTopic = {
  id: 'dictionary-methods',
  name: 'Dictionary Methods',
  heading: '5. Dictionary Methods',
  cards: [
    {
      title: '1. Reading Values',
      note: 'Note: get returns None, or your fallback, instead of a KeyError.',
      code: 'd = {"a": 1, "b": 2}\nprint(d["a"])\nprint(d.get("z"))\nprint(d.get("z", 0))\nprint("b" in d)',
      output: '1\nNone\n0\nTrue',
    },
    {
      title: '2. Adding and Changing',
      note: 'Note: update overwrites keys that already exist.',
      code: 'd = {"a": 1}\nd["b"] = 2\nd.update({"a": 9, "c": 3})\nprint(d)',
      output: "{'a': 9, 'b': 2, 'c': 3}",
    },
    {
      title: '3. Removing',
      note: 'Note: pop gives back the value it removes.',
      code: 'd = {"a": 1, "b": 2, "c": 3}\nprint(d.pop("a"))\nprint(d.pop("z", "none"))\ndel d["b"]\nprint(d)',
      output: "1\nnone\n{'c': 3}",
    },
    {
      title: '4. keys, values, items',
      note: 'Note: Looping over a dictionary gives you its keys.',
      code: 'd = {"a": 1, "b": 2}\nprint(list(d.keys()))\nprint(list(d.values()))\nfor k, v in d.items():\n    print(k, v)',
      output: "['a', 'b']\n[1, 2]\na 1\nb 2",
    },
    {
      title: '5. Grouping with setdefault',
      note: 'Note: setdefault adds an empty list the first time it sees a key.',
      code: 'groups = {}\nfor w in ["hi", "yo", "hey"]:\n    key = len(w)\n    groups.setdefault(key, [])\n    groups[key].append(w)\nprint(groups)',
      output: "{2: ['hi', 'yo'], 3: ['hey']}",
    },
    {
      title: '6. Joining Two',
      note: 'Note: With |, the value on the right wins.',
      code: 'a = {"x": 1, "y": 2}\nb = {"y": 5, "z": 6}\nprint(a | b)\nprint(b | a)',
      output: "{'x': 1, 'y': 5, 'z': 6}\n{'y': 2, 'z': 6, 'x': 1}",
    },
  ],
};
