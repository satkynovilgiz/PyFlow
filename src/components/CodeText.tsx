import { tokenClass, tokenize } from '../lib/highlight';

/** Read-only colored Python without line numbers. */
export const CodeText = ({ code }: { code: string }) => (
  <pre className="overflow-x-auto font-mono text-[13px] leading-6">
    <code>
      {code.trimEnd().split('\n').map((line, i) => (
        <span key={i} className="block">
          {tokenize(line).map((token, j) => <span key={j} className={tokenClass[token.kind]}>{token.text}</span>)}
          {line === '' && ' '}
        </span>
      ))}
    </code>
  </pre>
);
