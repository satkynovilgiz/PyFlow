import type { Compare, Difficulty, Json, Problem, Topic } from './types.ts';

type Definition = {
  id: number; slug: string; title: string; difficulty: Difficulty; level: number; topics: Topic[];
  description: string;
  // One line per example. The first tests become the visible examples, so the two can never disagree.
  examples: string[];
  constraints: string[];
  signature: string;             // two_sum(nums: list[int], target: int) -> list[int]
  starter?: string;              // needed for classes
  tests: [args: Json[], expected: Json][];
  compare?: Compare; checker?: string; inPlace?: Problem['inPlace'];
  hints: string[];
  solution: Problem['solution'];
  related?: string[];
};

export function toPython(value: Json): string {
  if (value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) return `[${value.map(toPython).join(', ')}]`;
  return JSON.stringify(value);
}

// Split on the commas between parameters, not the ones inside brackets such as dict[str, int].
export function parameterNames(signature: string): string[] {
  const inside = signature.slice(signature.indexOf('(') + 1, signature.lastIndexOf(')'));
  let depth = 0;
  let part = '';
  const parts: string[] = [];
  for (const character of inside) {
    if ('[('.includes(character)) depth++;
    if ('])'.includes(character)) depth--;
    if (character === ',' && depth === 0) { parts.push(part); part = ''; } else part += character;
  }
  return [...parts, part].map(item => item.split(/[:=]/)[0].trim()).filter(Boolean);
}

export function problem({ signature, starter, examples, tests, solution, ...rest }: Definition): Problem {
  const kind = starter ? 'class' : 'function';
  const params = kind === 'class' ? ['operations', 'arguments'] : parameterNames(signature);
  return {
    compare: 'exact', related: [], ...rest, kind, params,
    functionName: signature.split('(')[0].trim(),
    starterCode: starter ? starter.trim() + '\n' : `def ${signature}:\n    # Write your solution here\n    pass\n`,
    description: rest.description.trim(),
    solution: { ...solution, code: solution.code.trim() + '\n' },
    examples: examples.map((explanation, index) => ({
      input: tests[index][0].map((value, i) => `${params[i]} = ${toPython(value)}`).join('\n'),
      output: toPython(tests[index][1]),
      ...(explanation && { explanation }),
    })),
    tests: tests.map(([args, expected], index) => ({ args, expected, ...(index >= examples.length && { hidden: true }) })),
  };
}
