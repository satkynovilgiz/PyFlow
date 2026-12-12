export type Token = { text: string; type?: 'keyword' | 'builtin' | 'number' | 'string' | 'comment' };

const keywords = new Set(('and as assert async await break class continue def del elif else except finally for from global if import in is '
  + 'lambda nonlocal not or pass raise return try while with yield True False None').split(' '));
const builtins = new Set(('abs all any bool dict divmod enumerate filter float input int isinstance iter len list map max min next open '
  + 'print range repr reversed round set sorted str sum super tuple type zip').split(' '));

// Strings are matched first so a # or a keyword inside quotes keeps its string color.
const pattern = /([rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(#[^\n]*)|(\b\d[\d_]*(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)/gu;

export function highlight(code: string): Token[] {
  const tokens: Token[] = [];
  let end = 0;
  for (const match of code.matchAll(pattern)) {
    if (match.index > end) tokens.push({ text: code.slice(end, match.index) });
    const [text, string, comment, number] = match;
    tokens.push({
      text,
      type: string !== undefined ? 'string' : comment !== undefined ? 'comment' : number !== undefined ? 'number'
        : code[match.index - 1] === '.' ? undefined : keywords.has(text) ? 'keyword' : builtins.has(text) ? 'builtin' : undefined,
    });
    end = match.index + text.length;
  }
  if (end < code.length) tokens.push({ text: code.slice(end) });
  return tokens;
}

export function highlightLines(code: string): Token[][] {
  const lines: Token[][] = [[]];
  for (const token of highlight(code)) token.text.split('\n').forEach((text, index) => {
    if (index) lines.push([]);
    if (text) lines.at(-1)?.push({ ...token, text });
  });
  return lines;
}
