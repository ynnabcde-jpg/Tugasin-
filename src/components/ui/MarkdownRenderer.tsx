import React from 'react';

/**
 * Renderer Markdown aman berbasis React JSX murni (tanpa dangerouslySetInnerHTML).
 * Mendukung heading, bold, italic, inline code, code block, list, checklist, dan link aman http/https.
 */
function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) tokens.push(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      tokens.push(<strong key={idx++} className="font-extrabold">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`')) {
      tokens.push(
        <code key={idx++} className="rounded-lg bg-[#EBF1FF] dark:bg-[#2C3660] px-1.5 py-0.5 font-mono text-[0.88em]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*')) {
      tokens.push(<em key={idx++}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
      if (m) {
        tokens.push(
          <a key={idx++} href={m[2]} target="_blank" rel="noopener noreferrer" className="font-bold text-[#3478D4] dark:text-[#A2D6FD] underline">
            {m[1]}
          </a>
        );
      } else {
        tokens.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) tokens.push(text.slice(lastIndex));
  return tokens;
}

export const MarkdownRenderer: React.FC<{ content: string; className?: string }> = ({ content, className = '' }) => {
  const blocks = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className={`space-y-2 text-sm leading-relaxed break-words ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '');
          return (
            <pre key={bIdx} className="overflow-x-auto rounded-2xl bg-[#182058] p-3 text-xs text-[#E8ECFA] font-mono">
              <code>{inner}</code>
            </pre>
          );
        }
        const lines = block.split('\n');
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trim = line.trim();
              if (!trim) return <div key={lIdx} className="h-1" />;
              if (trim.startsWith('### ')) return <h4 key={lIdx} className="font-display text-sm font-extrabold pt-1">{renderInline(trim.slice(4))}</h4>;
              if (trim.startsWith('## ')) return <h3 key={lIdx} className="font-display text-base font-extrabold pt-1">{renderInline(trim.slice(3))}</h3>;
              if (trim.startsWith('# ')) return <h2 key={lIdx} className="font-display text-lg font-extrabold pt-1">{renderInline(trim.slice(2))}</h2>;
              if (trim.startsWith('- [x] ') || trim.startsWith('- [X] ')) {
                return <div key={lIdx} className="flex items-start gap-2"><span className="text-[#21835E] font-bold">☑</span><span className="line-through opacity-75">{renderInline(trim.slice(6))}</span></div>;
              }
              if (trim.startsWith('- [ ] ')) {
                return <div key={lIdx} className="flex items-start gap-2"><span className="opacity-60">☐</span><span>{renderInline(trim.slice(6))}</span></div>;
              }
              if (trim.startsWith('- ') || trim.startsWith('* ')) {
                return <div key={lIdx} className="flex items-start gap-2 pl-2"><span>•</span><span>{renderInline(trim.slice(2))}</span></div>;
              }
              if (/^\d+\.\s/.test(trim)) {
                const idx = trim.indexOf('. ');
                return <div key={lIdx} className="flex items-start gap-2 pl-2"><span className="font-bold">{trim.slice(0, idx + 1)}</span><span>{renderInline(trim.slice(idx + 2))}</span></div>;
              }
              return <p key={lIdx}>{renderInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};
