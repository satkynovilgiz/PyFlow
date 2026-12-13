import { memo, useMemo } from 'react';
import { tokenClass, tokenize } from '../lib/highlight';

const Lines = memo(function Lines({ code }: { code: string }) {
  const lines = useMemo(() => code.split('\n').map(tokenize), [code]);
  return lines.map((tokens, i) => (
    <span key={i} className="flex h-[1.9em] items-center whitespace-pre">
      <span aria-hidden className="w-[2.6em] shrink-0 pr-[1.2em] text-right text-gutter select-none">{i + 1}</span>
      <span className="pr-3">
        {tokens.map((token, j) => <span key={j} className={tokenClass[token.kind]}>{token.text}</span>)}
      </span>
    </span>
  ));
});

export function CodePane({ code, line }: { code: string; line: number }) {
  return (
    <div className="overflow-x-auto py-4 lg:py-6">
      <code className="relative block w-max min-w-full font-mono text-[12px] sm:text-[14px] lg:text-[15px]">
        {/* The bar is one line tall, so moving it by 100% is one line. This is a CSS transition because a
            spring keeps its speed between moves and shoots off the page when steps change quickly. */}
        <span
          aria-hidden
          data-testid="line-bar"
          className="absolute inset-x-0 top-0 h-[1.9em] bg-running transition-transform duration-300 ease-out"
          style={{ transform: `translateY(${(line - 1) * 100}%)` }}
        />
        <span className="relative block"><Lines code={code} /></span>
      </code>
    </div>
  );
}
