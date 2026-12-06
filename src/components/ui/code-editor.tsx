'use client';

import React, { useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

export interface CodeEditorProps {
  value: string;
  onChange: (value: string, meta?: { isAutoIndent?: boolean }) => void;
  language?: string;
  onPaste?: React.ClipboardEventHandler<HTMLTextAreaElement>;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  textareaClassName?: string;
  showLineNumbers?: boolean;
  rows?: number;
}

const PAIR_MAP: Record<string, string> = {
  '{': '}',
  '(': ')',
  '[': ']',
  '"': '"',
  "'": "'",
  '`': '`',
};

const CLOSERS = new Set(['}', ')', ']']);

export function getIndentUnit(language?: string): string {
  if (language === 'javascript' || language === 'typescript' || language === 'ruby' || language === 'dart') {
    return '  '; // 2 spaces
  }
  return '    '; // 4 spaces for python, java, cpp, c, csharp, kotlin, swift, scala, php, go, rust
}

/**
 * Auto-formats indentation for the full buffer based on language block structure.
 */
export function formatCodeIndentation(code: string, language?: string): string {
  const indentUnit = getIndentUnit(language);
  const lines = code.split('\n');

  if (language === 'python') {
    // Preserve relative Python indentation while normalizing tabs to 4 spaces
    return lines
      .map((line) => line.replace(/^\t+/, (tabs) => indentUnit.repeat(tabs.length)))
      .join('\n');
  }

  let depth = 0;
  const formatted: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      formatted.push('');
      continue;
    }

    // Dedent before lines starting with closing delimiters or switch case labels
    let leadingDedents = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === '}' || ch === ']' || ch === ')') {
        leadingDedents++;
      } else {
        break;
      }
    }

    const effectiveDepth = Math.max(0, depth - leadingDedents);
    formatted.push(indentUnit.repeat(effectiveDepth) + trimmed);

    // Count net brace balance on this line (ignoring strings & line comments)
    let inStr: string | null = null;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      const next = trimmed[i + 1] || '';
      if (!inStr && ch === '/' && next === '/') break;
      if (inStr) {
        if (ch === '\\') {
          i++;
          continue;
        }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        inStr = ch;
        continue;
      }
      if (ch === '{' || ch === '[' || ch === '(') {
        depth++;
      } else if (ch === '}' || ch === ']' || ch === ')') {
        depth = Math.max(0, depth - 1);
      }
    }
  }

  return formatted.join('\n');
}

export function CodeEditor({
  value,
  onChange,
  language = 'typescript',
  onPaste,
  disabled = false,
  placeholder = 'Write your solution here...',
  className,
  textareaClassName,
  showLineNumbers = true,
  rows,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const indentUnit = getIndentUnit(language);
  const indentLen = indentUnit.length;

  const setCursor = useCallback((start: number, end: number = start) => {
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.selectionStart = start;
        el.selectionEnd = end;
      }
    });
  }, []);

  const handleScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (disabled) return;
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = value;

    // 1. TAB / SHIFT+TAB
    if (e.key === 'Tab') {
      e.preventDefault();

      if (start === end && !e.shiftKey) {
        const nextVal = text.slice(0, start) + indentUnit + text.slice(end);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(start + indentLen);
        return;
      }

      const lineStart = text.lastIndexOf('\n', start - 1) + 1;
      const lineEndIdx = text.indexOf('\n', end);
      const blockEnd = lineEndIdx === -1 ? text.length : lineEndIdx;
      const selectedBlock = text.slice(lineStart, blockEnd);
      const blockLines = selectedBlock.split('\n');

      if (e.shiftKey) {
        let removedFirst = 0;
        let totalRemoved = 0;
        const dedented = blockLines.map((line, idx) => {
          let removeCount = 0;
          if (line.startsWith(indentUnit)) {
            removeCount = indentLen;
          } else if (line.startsWith('\t')) {
            removeCount = 1;
          } else {
            const spaces = line.match(/^ +/)?.[0].length || 0;
            removeCount = Math.min(spaces, indentLen);
          }
          if (idx === 0) removedFirst = removeCount;
          totalRemoved += removeCount;
          return line.slice(removeCount);
        });

        const nextVal = text.slice(0, lineStart) + dedented.join('\n') + text.slice(blockEnd);
        onChange(nextVal, { isAutoIndent: true });
        const newStart = Math.max(lineStart, start - removedFirst);
        const newEnd = Math.max(newStart, end - totalRemoved);
        setCursor(newStart, newEnd);
      } else {
        const indented = blockLines.map((line) => indentUnit + line);
        const nextVal = text.slice(0, lineStart) + indented.join('\n') + text.slice(blockEnd);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(start + indentLen, end + indentLen * blockLines.length);
      }
      return;
    }

    // 2. ENTER: Automatic smart indentation
    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = text.lastIndexOf('\n', start - 1) + 1;
      const lineBeforeCursor = text.slice(lineStart, start);
      const baseIndent = lineBeforeCursor.match(/^[\t ]*/)?.[0] || '';
      const trimmedBefore = lineBeforeCursor.trim();
      const prevChar = text[start - 1] || '';
      const nextChar = text[end] || '';

      // Case A: Split matching pair like {|} or [|] or (|)
      const isMatchingPair =
        (prevChar === '{' && nextChar === '}') ||
        (prevChar === '[' && nextChar === ']') ||
        (prevChar === '(' && nextChar === ')');

      if (isMatchingPair) {
        const insertion = `\n${baseIndent}${indentUnit}\n${baseIndent}`;
        const nextVal = text.slice(0, start) + insertion + text.slice(end);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(start + 1 + baseIndent.length + indentLen);
        return;
      }

      let nextIndent = baseIndent;

      // Strip inline comment before checking line ending
      const codeBeforeComment =
        language === 'python'
          ? trimmedBefore.split('#')[0].trim()
          : trimmedBefore.split('//')[0].trim();

      const opensBlock =
        language === 'python'
          ? codeBeforeComment.endsWith(':') ||
            codeBeforeComment.endsWith('(') ||
            codeBeforeComment.endsWith('[') ||
            codeBeforeComment.endsWith('{')
          : codeBeforeComment.endsWith('{') ||
            codeBeforeComment.endsWith('(') ||
            codeBeforeComment.endsWith('[') ||
            /^(case\b.*:|default\s*:)$/.test(codeBeforeComment);

      if (opensBlock) {
        nextIndent = baseIndent + indentUnit;
      } else if (
        language === 'python' &&
        /^(return|pass|break|continue|raise)\b/.test(codeBeforeComment) &&
        baseIndent.length >= indentLen
      ) {
        nextIndent = baseIndent.slice(0, baseIndent.length - indentLen);
      }

      const insertion = `\n${nextIndent}`;
      const nextVal = text.slice(0, start) + insertion + text.slice(end);
      onChange(nextVal, { isAutoIndent: true });
      setCursor(start + insertion.length);
      return;
    }

    // 3. CLOSING BRACE / BRACKET: Auto-dedent line or skip over already-inserted closer
    if (CLOSERS.has(e.key) && start === end) {
      const nextChar = text[start] || '';
      const lineStart = text.lastIndexOf('\n', start - 1) + 1;
      const lineBeforeCursor = text.slice(lineStart, start);

      // If line currently has only indentation spaces, dedent before inserting closer
      if (lineBeforeCursor.length >= indentLen && /^[ ]+$/.test(lineBeforeCursor)) {
        e.preventDefault();
        const dedentedLine = lineBeforeCursor.slice(0, lineBeforeCursor.length - indentLen);
        const skipExtra = nextChar === e.key ? 1 : 0;
        const nextVal = text.slice(0, lineStart) + dedentedLine + e.key + text.slice(start + skipExtra);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(lineStart + dedentedLine.length + 1);
        return;
      }

      if (nextChar === e.key) {
        e.preventDefault();
        setCursor(start + 1);
        return;
      }
    }

    // 4. AUTO-PAIR / SKIP-OVER QUOTES & OPENING BRACKETS
    if (PAIR_MAP[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const closeChar = PAIR_MAP[e.key];
      const nextChar = text[end] || '';

      // Skip over closing quote if already positioned right before it
      if ((e.key === '"' || e.key === "'" || e.key === '`') && start === end && nextChar === e.key) {
        e.preventDefault();
        setCursor(start + 1);
        return;
      }

      // Wrap selected text
      if (start !== end) {
        e.preventDefault();
        const selected = text.slice(start, end);
        const nextVal = text.slice(0, start) + e.key + selected + closeChar + text.slice(end);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(start + 1, end + 1);
        return;
      }

      // Auto-close if followed by whitespace, EOL, or closer
      const canAutoClose = nextChar === '' || /[\s)\]},;:]/.test(nextChar);
      if (canAutoClose) {
        // For quotes, avoid auto-closing if line has an odd number of that quote already
        if (e.key === '"' || e.key === "'") {
          const lineStart = text.lastIndexOf('\n', start - 1) + 1;
          const lineBefore = text.slice(lineStart, start);
          const count = (lineBefore.match(new RegExp(`(?<!\\\\)${e.key}`, 'g')) || []).length;
          if (count % 2 === 1) return;
        }
        e.preventDefault();
        const nextVal = text.slice(0, start) + e.key + closeChar + text.slice(end);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(start + 1);
        return;
      }
    }

    // 5. BACKSPACE: Delete empty pair together
    if (e.key === 'Backspace' && start === end && start > 0) {
      const prevChar = text[start - 1];
      const nextChar = text[start];
      if (PAIR_MAP[prevChar] === nextChar) {
        e.preventDefault();
        const nextVal = text.slice(0, start - 1) + text.slice(start + 1);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(start - 1);
      }
    }
  };

  const lineCount = Math.max(1, value.split('\n').length);

  return (
    <div className={cn('flex w-full h-full overflow-hidden font-mono text-xs', className)}>
      {showLineNumbers && (
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="py-4 px-2.5 select-none text-right text-neutral-400 dark:text-neutral-600 bg-neutral-100/80 dark:bg-[#0d1117] border-r border-neutral-200 dark:border-neutral-800 overflow-hidden leading-relaxed shrink-0 min-w-[2.75rem]"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>
      )}
      <textarea
        ref={textareaRef}
        value={value}
        rows={rows}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        onPaste={onPaste}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        placeholder={placeholder}
        className={cn(
          'flex-1 w-full h-full bg-[#fafbfc] dark:bg-[#0d1117] text-neutral-900 dark:text-neutral-100 p-4 font-mono text-xs leading-relaxed outline-none resize-none selection:bg-brand-500/20 dark:selection:bg-brand-500/40',
          textareaClassName
        )}
      />
    </div>
  );
}
