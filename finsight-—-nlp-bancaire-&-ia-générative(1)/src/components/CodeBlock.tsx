import React from 'react';

export interface CodeLineToken {
  text: string;
  type?: 'plain' | 'kw' | 'fn' | 'str' | 'num' | 'comment';
}

interface CodeBlockProps {
  title: string;
  lines: readonly (readonly CodeLineToken[])[];
  compact?: boolean;
}

const TOKEN_CLASSES: Record<NonNullable<CodeLineToken['type']>, string> = {
  plain: 'text-[#e8e5f4]',
  kw: 'text-[#c2a9ff]',
  fn: 'text-[#9bd7ff]',
  str: 'text-[#d0f296]',
  num: 'text-[#ffcd84]',
  comment: 'text-[#9e96b2]',
};

export const CodeBlock: React.FC<CodeBlockProps> = ({
  title,
  lines,
  compact = false,
}) => {
  return (
    <div className="keep-dark rounded-md border border-[#383447] bg-[#13121b] overflow-hidden text-left shadow-md">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#1c1a27] border-b border-[#322e42]">
        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 rounded-sm bg-[#d7c9ff] text-[#261b3a] font-mono-code text-[10px] font-bold">
            Py
          </span>
          <span className="font-mono-code text-xs text-[#e6e1f5] truncate">
            {title}
          </span>
        </div>
        <span className="font-mono-code text-[10px] tracking-widest uppercase text-[#a9a0bf]">
          PYTHON
        </span>
      </div>

      <pre
        className={`m-0 overflow-x-auto font-mono-code ${
          compact ? 'p-3 text-xs leading-6' : 'p-4 text-xs sm:text-sm leading-6 sm:leading-7'
        }`}
      >
        <code>
          {lines.map((tokens, lineIdx) => (
            <div key={lineIdx} className="flex gap-3">
              <span
                aria-hidden="true"
                className="select-none w-5 text-right text-[#6e6782] shrink-0"
              >
                {lineIdx + 1}
              </span>
              <span className="whitespace-pre-wrap break-words">
                {tokens.map((tok, tokIdx) => (
                  <span
                    key={tokIdx}
                    className={TOKEN_CLASSES[tok.type ?? 'plain']}
                  >
                    {tok.text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
};
