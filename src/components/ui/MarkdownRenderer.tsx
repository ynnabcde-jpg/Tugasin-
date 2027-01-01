import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import './math.css';

/**
 * Renderer Markdown + matematika (KaTeX) untuk TUGASIN!.
 * Mendukung heading, bold, italic, inline code, code block, list, checklist,
 * blockquote, tabel, link aman http/https, dan LaTeX (\(...\), \[...\], $...$, $$...$$).
 */
const MATH_OR_CODE_RE =
  /(`[^`]+`|\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?!\s)(?:\\.|[^$\\\n])+?(?<!\s)\$(?!\d))/g;
const INLINE_FORMAT_RE = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
const SLOT_RE = /\uE000(\d+)\uE001/g;

function renderKatexHtml(rawTex: string, displayMode: boolean): string {
  const trimmed = rawTex.trim();
  const useDisplayStyle =
    !displayMode &&
    !/\\(?:displaystyle|tfrac|begin\{)/.test(trimmed) &&
    (/\\(?:frac|sqrt|sum|int|prod|lim)\b/.test(trimmed) || trimmed.length > 26);
  const expr = useDisplayStyle ? `\\displaystyle ${trimmed}` : trimmed;
  return katex.renderToString(expr, {
    displayMode,
    throwOnError: false,
    strict: 'ignore',
    trust: false,
    output: 'htmlAndMathml',
  });
}

const MathExpr: React.FC<{ tex: string; display?: boolean }> = ({ tex, display = false }) => {
  const html = renderKatexHtml(tex, display);
  if (display) {
    return (
      <span
        className="tugasin-math-display"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  const shouldScroll =
    tex.length > 26 ||
    (tex.includes('=') && tex.length > 16) ||
    (/\\(?:frac|boxed|sqrt)\b/.test(tex) && /\\times|\\div|=/.test(tex));
  return (
    <span
      className={shouldScroll ? 'tugasin-math-inline-scroll' : 'tugasin-math-inline'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

function restoreSlots(text: string, slots: React.ReactNode[], keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  SLOT_RE.lastIndex = 0;
  while ((match = SLOT_RE.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const slotIdx = Number(match[1]);
    out.push(<React.Fragment key={`${keyPrefix}-s-${match.index}`}>{slots[slotIdx]}</React.Fragment>);
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function renderInline(text: string): React.ReactNode[] {
  const slots: React.ReactNode[] = [];
  const masked = text.replace(MATH_OR_CODE_RE, (token) => {
    const id = slots.length;
    if (token.startsWith('`')) {
      slots.push(
        <code className="rounded-lg bg-[#EBF1FF] dark:bg-[#2C3660] px-1.5 py-0.5 font-mono text-[0.88em]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('$$') || token.startsWith('\\[')) {
      slots.push(<MathExpr tex={token.slice(2, -2).trim()} display />);
    } else if (token.startsWith('\\(')) {
      slots.push(<MathExpr tex={token.slice(2, -2).trim()} />);
    } else {
      slots.push(<MathExpr tex={token.slice(1, -1).trim()} />);
    }
    return `\uE000${id}\uE001`;
  });

  const tokens: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;
  INLINE_FORMAT_RE.lastIndex = 0;
  while ((match = INLINE_FORMAT_RE.exec(masked)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(...restoreSlots(masked.slice(lastIndex, match.index), slots, `t-${idx++}`));
    }
    const token = match[0];
    if (token.startsWith('**')) {
      tokens.push(
        <strong key={`b-${idx++}`} className="font-extrabold">
          {restoreSlots(token.slice(2, -2), slots, `bi-${idx}`)}
        </strong>
      );
    } else if (token.startsWith('*')) {
      tokens.push(
        <em key={`i-${idx++}`}>
          {restoreSlots(token.slice(1, -1), slots, `ii-${idx}`)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(token);
      if (m) {
        tokens.push(
          <a
            key={`a-${idx++}`}
            href={m[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#3478D4] dark:text-[#A2D6FD] underline"
          >
            {restoreSlots(m[1], slots, `ai-${idx}`)}
          </a>
        );
      } else {
        tokens.push(...restoreSlots(token, slots, `l-${idx++}`));
      }
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < masked.length) {
    tokens.push(...restoreSlots(masked.slice(lastIndex), slots, `end-${idx++}`));
  }
  return tokens;
}

type BlockSegment =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string };

function splitDisplayMath(chunk: string): BlockSegment[] {
  const segments: BlockSegment[] = [];
  const re = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\])/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(chunk)) !== null) {
    const token = match[0];
    const start = match.index;
    const end = start + token.length;
    const before = chunk.slice(0, start);
    const after = chunk.slice(end);
    const isMultiLine = token.includes('\n');
    const isStandaloneLine =
      (start === 0 || /(?:^|\n)[ \t]*$/.test(before)) &&
      (end === chunk.length || /^[ \t]*(?:\n|$)/.test(after));

    if (!isMultiLine && !isStandaloneLine) continue;

    if (start > last) {
      segments.push({ type: 'text', value: chunk.slice(last, start) });
    }
    segments.push({ type: 'math', value: token.slice(2, -2).trim() });
    last = end;
  }
  if (last < chunk.length) {
    segments.push({ type: 'text', value: chunk.slice(last) });
  }
  return segments;
}

const isTableSep = (line: string): boolean =>
  /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line.trim());

const splitTableRow = (line: string): string[] =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));

function renderTextBlock(text: string, keyPrefix: string): React.ReactNode[] {
  const lines = text.split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trim = line.trim();
    const key = `${keyPrefix}-${i}`;

    if (!trim) {
      nodes.push(<div key={key} className="h-1" />);
      i++;
      continue;
    }

    if (i + 1 < lines.length && trim.includes('|') && isTableSep(lines[i + 1])) {
      const headers = splitTableRow(trim);
      const rows: string[][] = [];
      let j = i + 2;
      while (j < lines.length && lines[j].trim() && lines[j].includes('|')) {
        rows.push(splitTableRow(lines[j]));
        j++;
      }
      nodes.push(
        <div
          key={key}
          className="my-1.5 max-w-full overflow-x-auto rounded-xl border border-[#DCE4FA] dark:border-[#34406B]"
        >
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#EBF1FF]/80 dark:bg-[#2C3660]">
                {headers.map((h, hi) => (
                  <th
                    key={hi}
                    className="border-b border-[#DCE4FA] dark:border-[#34406B] px-2.5 py-1.5 font-extrabold"
                  >
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-b last:border-b-0 border-[#E8EEFC] dark:border-[#2F3A66]">
                  {headers.map((_, ci) => (
                    <td key={ci} className="px-2.5 py-1.5 align-top">
                      {renderInline(r[ci] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      i = j;
      continue;
    }

    if (/^[-*_]{3,}$/.test(trim)) {
      nodes.push(<hr key={key} className="my-2 border-[#DCE4FA] dark:border-[#34406B]" />);
    } else if (trim.startsWith('> ')) {
      nodes.push(
        <blockquote key={key} className="border-l-2 border-[#76B5FC] pl-3 opacity-90 max-w-full min-w-0">
          {renderInline(trim.slice(2))}
        </blockquote>
      );
    } else if (trim.startsWith('### ')) {
      nodes.push(
        <h4 key={key} className="font-display text-sm font-extrabold pt-1 max-w-full min-w-0">
          {renderInline(trim.slice(4))}
        </h4>
      );
    } else if (trim.startsWith('## ')) {
      nodes.push(
        <h3 key={key} className="font-display text-base font-extrabold pt-1 max-w-full min-w-0">
          {renderInline(trim.slice(3))}
        </h3>
      );
    } else if (trim.startsWith('# ')) {
      nodes.push(
        <h2 key={key} className="font-display text-lg font-extrabold pt-1 max-w-full min-w-0">
          {renderInline(trim.slice(2))}
        </h2>
      );
    } else if (trim.startsWith('- [x] ') || trim.startsWith('- [X] ')) {
      nodes.push(
        <div key={key} className="flex items-start gap-2 min-w-0">
          <span className="text-[#21835E] font-bold shrink-0">☑</span>
          <span className="min-w-0 flex-1 line-through opacity-75">{renderInline(trim.slice(6))}</span>
        </div>
      );
    } else if (trim.startsWith('- [ ] ')) {
      nodes.push(
        <div key={key} className="flex items-start gap-2 min-w-0">
          <span className="opacity-60 shrink-0">☐</span>
          <span className="min-w-0 flex-1">{renderInline(trim.slice(6))}</span>
        </div>
      );
    } else if (trim.startsWith('- ') || trim.startsWith('* ')) {
      nodes.push(
        <div key={key} className="flex items-start gap-2 pl-2 min-w-0">
          <span className="shrink-0">•</span>
          <span className="min-w-0 flex-1">{renderInline(trim.slice(2))}</span>
        </div>
      );
    } else if (/^\d+\.\s/.test(trim)) {
      const idx = trim.indexOf('. ');
      nodes.push(
        <div key={key} className="flex items-start gap-2 pl-1 min-w-0">
          <span className="font-bold shrink-0">{trim.slice(0, idx + 1)}</span>
          <span className="min-w-0 flex-1">{renderInline(trim.slice(idx + 2))}</span>
        </div>
      );
    } else {
      nodes.push(
        <p key={key} className="max-w-full min-w-0">
          {renderInline(line)}
        </p>
      );
    }
    i++;
  }

  return nodes;
}

export const MarkdownRenderer: React.FC<{ content: string; className?: string }> = ({
  content,
  className = '',
}) => {
  const blocks = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className={`tugasin-md space-y-2 text-sm leading-relaxed break-words max-w-full min-w-0 ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '');
          return (
            <pre key={bIdx} className="overflow-x-auto rounded-2xl bg-[#182058] p-3 text-xs text-[#E8ECFA] font-mono">
              <code>{inner}</code>
            </pre>
          );
        }
        const segments = splitDisplayMath(block);
        return (
          <div key={bIdx} className="space-y-1.5 max-w-full min-w-0">
            {segments.map((seg, sIdx) =>
              seg.type === 'math' ? (
                <div
                  key={sIdx}
                  className="tugasin-math-display"
                  dangerouslySetInnerHTML={{ __html: renderKatexHtml(seg.value, true) }}
                />
              ) : (
                <React.Fragment key={sIdx}>{renderTextBlock(seg.value, `${bIdx}-${sIdx}`)}</React.Fragment>
              )
            )}
          </div>
        );
      })}
    </div>
  );
};
