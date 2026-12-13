import { highlight } from '../learn/highlight';

export function CodeBlock({ code }: { code: string }) {
  return <pre className="code overflow-auto rounded-ctl border border-line bg-raised p-3 font-mono text-[13px] leading-relaxed"><code>{highlight(code.trimEnd()).map((part, index) =>
    part.type ? <span key={index} data-token={part.type}>{part.text}</span> : part.text)}</code></pre>;
}
