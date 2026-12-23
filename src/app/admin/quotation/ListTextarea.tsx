'use client';

import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { List, ListOrdered } from 'lucide-react';

const MARKER = /^(\s*)(?:[-•*]|\d+[.)])\s+/;

/**
 * Textarea for lists. The buttons turn the selected lines into bullets or
 * numbers, Enter continues the list, and Tab indents a line under the previous one.
 */
export function ListTextarea({
  value,
  onChange,
  rows,
  className,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  rows: number;
  className: string;
  label: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  /**
   * Applies new text and places the cursor. Rendering synchronously matters:
   * a key typed before the cursor is placed would land at the end of the text.
   */
  const apply = (next: string, start: number, end = start) => {
    flushSync(() => onChange(next));
    ref.current?.focus();
    ref.current?.setSelectionRange(start, end);
  };

  const selectedLines = () => {
    const el = ref.current!;
    const start = value.lastIndexOf('\n', el.selectionStart - 1) + 1;
    const newline = value.indexOf('\n', el.selectionEnd);
    return { start, end: newline < 0 ? value.length : newline };
  };

  const replaceLines = (edit: (lines: string[]) => string[]) => {
    const { start, end } = selectedLines();
    const block = edit(value.slice(start, end).split('\n')).join('\n');
    apply(value.slice(0, start) + block + value.slice(end), start, start + block.length);
  };

  const format = (kind: 'bullet' | 'number') => {
    const pattern = kind === 'bullet' ? /^\s*[-•*]\s+/ : /^\s*\d+[.)]\s+/;
    replaceLines((lines) => {
      const filled = lines.filter((l) => l.trim());
      const remove = filled.length > 0 && filled.every((l) => pattern.test(l));
      let n = 0;
      return lines.map((line) => {
        if (!line.trim() && lines.length > 1) return line;
        const indent = /^\s*/.exec(line)![0];
        const text = line.replace(MARKER, '').trimStart();
        if (remove) return indent + text;
        return `${indent}${kind === 'bullet' ? '-' : `${++n}.`} ${text}`;
      });
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;
    const el = e.currentTarget;
    const lineStart = value.lastIndexOf('\n', el.selectionStart - 1) + 1;
    const line = value.slice(lineStart, el.selectionStart);
    const m = /^(\s*)(?:([-•*])|(\d+)([.)]))\s+(.*)$/.exec(line);
    if (!m) return;

    if (e.key === 'Tab') {
      // Only list lines capture Tab, so keyboard users can still leave the field.
      e.preventDefault();
      replaceLines((lines) =>
        lines.map((l) => (e.shiftKey ? l.replace(/^ {1,2}/, '') : `  ${l}`)));
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const after = value.slice(el.selectionEnd);
      if (!m[5] && (after === '' || after.startsWith('\n'))) {
        // Enter on an empty item ends the list.
        apply(value.slice(0, lineStart) + after, lineStart);
        return;
      }
      const insert = `\n${m[1]}${m[2] ?? `${Number(m[3]) + 1}${m[4]}`} `;
      apply(value.slice(0, el.selectionStart) + insert + after, el.selectionStart + insert.length);
    }
  };

  const button =
    'inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-[#205781] hover:bg-[#E0EBF5]';

  return (
    <div>
      <div className="mb-1 flex gap-1">
        <button type="button" className={button} onClick={() => format('number')}>
          <ListOrdered size={16} /> Nomor
        </button>
        <button type="button" className={button} onClick={() => format('bullet')}>
          <List size={16} /> Bullet
        </button>
      </div>
      <textarea
        ref={ref}
        aria-label={label}
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className={className}
      />
    </div>
  );
}
