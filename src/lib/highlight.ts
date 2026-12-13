export type TokenKind = 'keyword' | 'function' | 'number' | 'string' | 'comment' | 'plain';
export type Token = { kind: TokenKind; text: string };

const keywords = new Set(
  'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '),
);

// Comments, strings (with an optional prefix), numbers, names. Anything between them is plain text.
const pattern = /(#.*)|((?:\b[rbfu]{1,2})?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)/gi;

/** Split one line of Python into colored pieces. Strings that span lines are not supported. */
export function tokenize(line: string): Token[] {
  const tokens: Token[] = [];
  let end = 0;
  for (const match of line.matchAll(pattern)) {
    const text = match[0];
    if (match.index > end) tokens.push({ kind: 'plain', text: line.slice(end, match.index) });
    end = match.index + text.length;
    let kind: TokenKind = 'plain';
    if (match[1]) kind = 'comment';
    else if (match[2]) kind = 'string';
    else if (match[3]) kind = 'number';
    else if (keywords.has(text)) kind = 'keyword';
    else if (/^\s*\(/.test(line.slice(end))) kind = 'function';
    tokens.push({ kind, text });
  }
  if (end < line.length) tokens.push({ kind: 'plain', text: line.slice(end) });
  return tokens;
}

export const tokenClass: Record<TokenKind, string> = {
  keyword: 'text-keyword',
  function: 'text-call',
  number: 'text-call',
  string: 'text-ink',
  comment: 'text-muted',
  plain: 'text-ink',
};
