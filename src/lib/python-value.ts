import type { Json } from '../problems/types.ts';

export function toPython(value: Json): string {
  if (value === null) return 'None';
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (Array.isArray(value)) return `[${value.map(toPython).join(', ')}]`;
  return JSON.stringify(value);
}

const token = /\s*(?:([[\](),])|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(?![\w.])|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(True|False|None|true|false|null)\b)/y;
const words: Record<string, Json> = { True: true, true: true, False: false, false: false, None: null, null: null };

// Reads what people type into a test case: Python or JSON literals, without running any code.
export function parsePython(text: string): Json | undefined {
  let at = 0;
  let found: RegExpExecArray | null = null;
  function advance() {
    token.lastIndex = at;
    found = token.exec(text);
    if (found) at = token.lastIndex;
    return found;
  }
  function value(): Json {
    const [, mark, number, string, word] = found ?? [];
    if (number) return Number(number);
    if (word) return words[word];
    if (string) return JSON.parse('"' + string.slice(1, -1).replace(/\\'/g, "'").replace(/(\\.)|"/g, (all, escaped) => escaped ?? '\\"') + '"');
    const close = mark === '[' ? ']' : mark === '(' ? ')' : undefined;
    if (!close) throw new Error('unexpected text');
    const items: Json[] = [];
    for (;;) {
      if (!advance()) throw new Error('missing bracket');
      if (found?.[1] === close) return items;
      items.push(value());
      if (!advance()) throw new Error('missing bracket');
      if (found?.[1] === close) return items;
      if (found?.[1] !== ',') throw new Error('missing comma');
    }
  }
  try {
    if (!advance()) return undefined;
    const result = value();
    return text.slice(at).trim() ? undefined : result;
  } catch { return undefined; }
}
