'use client';

import React, { useRef, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';

export interface CodeEditorProps {
  value: string;
  onChange: (value: string, meta?: { isAutoIndent?: boolean }) => void;
  language?: string;
  errorLine?: number | null;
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

const KEYWORDS = new Set([
  'if', 'else', 'elif', 'for', 'while', 'do', 'switch', 'case', 'default',
  'break', 'continue', 'return', 'try', 'catch', 'finally', 'throw', 'throws',
  'raise', 'except', 'with', 'as', 'pass', 'yield', 'await', 'async',
  'function', 'def', 'fn', 'func', 'fun', 'sub', 'class', 'struct', 'interface',
  'enum', 'impl', 'trait', 'object', 'extends', 'implements', 'public', 'private',
  'protected', 'static', 'final', 'const', 'let', 'var', 'val', 'mut', 'virtual',
  'override', 'inline', 'constexpr', 'export', 'import', 'from', 'package',
  'using', 'namespace', 'include', 'typedef', 'typename', 'template', 'new',
  'delete', 'sizeof', 'typeof', 'instanceof', 'in', 'of', 'is', 'not', 'and',
  'or', 'lambda', 'match', 'where', 'pub', 'crate', 'mod', 'use', 'echo', 'end',
  'guard', 'defer', 'go', 'select', 'range', 'type',
]);

const BUILTIN_TYPES_AND_LITERALS = new Set([
  'int', 'long', 'short', 'byte', 'char', 'float', 'double', 'bool', 'boolean',
  'void', 'string', 'str', 'usize', 'isize', 'i32', 'i64', 'u32', 'u64', 'f32',
  'f64', 'size_t', 'auto', 'any', 'number', 'never', 'unknown', 'vector',
  'map', 'unordered_map', 'set', 'unordered_set', 'pair', 'queue', 'stack',
  'deque', 'priority_queue', 'list', 'dict', 'tuple', 'array', 'List', 'ArrayList',
  'Map', 'HashMap', 'Set', 'HashSet', 'Arrays', 'Collections', 'Math', 'String',
  'Integer', 'Int', 'IntArray', 'Array', 'Vec', 'StringBuilder', 'Option',
  'Result', 'Some', 'None', 'Ok', 'Err', 'true', 'false', 'null', 'nullptr',
  'nil', 'undefined', 'NULL', 'True', 'False', 'self', 'this', 'super', 'cls',
  'std', 'cin', 'cout', 'fmt', 'println', 'print', 'printf', 'len', 'min', 'max',
  'abs', 'sort', 'push', 'push_back', 'append', 'length', 'size', 'Solution',
]);

interface TokenSpan {
  text: string;
  cls: string;
}

const TOKEN_CLASSES = {
  comment: 'text-neutral-400 dark:text-[#8b949e] italic',
  string: 'text-emerald-700 dark:text-[#a5d6ff]',
  number: 'text-blue-600 dark:text-[#79c0ff]',
  keyword: 'text-rose-600 dark:text-[#ff7b72] font-medium',
  type: 'text-sky-700 dark:text-[#79c0ff]',
  functionCall: 'text-violet-700 dark:text-[#d2a8ff]',
  directive: 'text-purple-600 dark:text-[#d2a8ff]',
  bracket: 'text-amber-700 dark:text-[#ffa657]',
  operator: 'text-cyan-700 dark:text-[#79c0ff]',
  plain: 'text-neutral-900 dark:text-[#e6edf3]',
};

function tokenizeCodeByLine(code: string, language: string): TokenSpan[][] {
  const isPython = language === 'python' || language === 'ruby';
  const isPhp = language === 'php';
  const lines = code.split('\n');
  const result: TokenSpan[][] = [];
  let inBlockComment = false;

  for (const line of lines) {
    const tokens: TokenSpan[] = [];
    let i = 0;
    const n = line.length;

    const pushToken = (text: string, cls: string) => {
      if (!text) return;
      const last = tokens[tokens.length - 1];
      if (last && last.cls === cls) {
        last.text += text;
      } else {
        tokens.push({ text, cls });
      }
    };

    while (i < n) {
      if (inBlockComment) {
        const endIdx = line.indexOf('*/', i);
        if (endIdx === -1) {
          pushToken(line.slice(i), TOKEN_CLASSES.comment);
          i = n;
        } else {
          pushToken(line.slice(i, endIdx + 2), TOKEN_CLASSES.comment);
          i = endIdx + 2;
          inBlockComment = false;
        }
        continue;
      }

      const ch = line[i];
      const next = line[i + 1] || '';

      // Whitespace
      if (ch === ' ' || ch === '\t') {
        let j = i + 1;
        while (j < n && (line[j] === ' ' || line[j] === '\t')) j++;
        pushToken(line.slice(i, j), TOKEN_CLASSES.plain);
        i = j;
        continue;
      }

      // Single-line comments
      if ((!isPython && ch === '/' && next === '/') || (isPython && ch === '#') || (isPhp && ch === '#')) {
        pushToken(line.slice(i), TOKEN_CLASSES.comment);
        break;
      }

      // C-style block comments
      if (!isPython && ch === '/' && next === '*') {
        const endIdx = line.indexOf('*/', i + 2);
        if (endIdx === -1) {
          pushToken(line.slice(i), TOKEN_CLASSES.comment);
          inBlockComment = true;
          break;
        } else {
          pushToken(line.slice(i, endIdx + 2), TOKEN_CLASSES.comment);
          i = endIdx + 2;
          continue;
        }
      }

      // Preprocessor directives / decorators / Rust attributes
      if ((ch === '#' && !isPython && !isPhp) || ch === '@') {
        let j = i + 1;
        while (j < n && /[a-zA-Z0-9_.:]/.test(line[j])) j++;
        pushToken(line.slice(i, j), TOKEN_CLASSES.directive);
        i = j;
        continue;
      }

      // String / char literals
      if (ch === '"' || ch === "'" || ch === '`') {
        const quote = ch;
        let j = i + 1;
        while (j < n) {
          if (line[j] === '\\') {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        pushToken(line.slice(i, j), TOKEN_CLASSES.string);
        i = j;
        continue;
      }

      // Numbers (hex, float, scientific)
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9a-fA-FxXbBoO._]/.test(line[j])) j++;
        pushToken(line.slice(i, j), TOKEN_CLASSES.number);
        i = j;
        continue;
      }

      // Identifiers / keywords / function calls
      if (/[a-zA-Z_$]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[a-zA-Z0-9_$]/.test(line[j])) j++;
        const word = line.slice(i, j);
        // Peek past whitespace for '(' to highlight function names
        let k = j;
        while (k < n && line[k] === ' ') k++;
        if (KEYWORDS.has(word)) {
          pushToken(word, TOKEN_CLASSES.keyword);
        } else if (BUILTIN_TYPES_AND_LITERALS.has(word)) {
          pushToken(word, TOKEN_CLASSES.type);
        } else if (line[k] === '(') {
          pushToken(word, TOKEN_CLASSES.functionCall);
        } else {
          pushToken(word, TOKEN_CLASSES.plain);
        }
        i = j;
        continue;
      }

      // Brackets
      if ('{}[]()'.includes(ch)) {
        pushToken(ch, TOKEN_CLASSES.bracket);
        i++;
        continue;
      }

      // Operators
      if ('+-*/%=<>!&|^~?:'.includes(ch)) {
        pushToken(ch, TOKEN_CLASSES.operator);
        i++;
        continue;
      }

      pushToken(ch, TOKEN_CLASSES.plain);
      i++;
    }

    result.push(tokens);
  }

  return result;
}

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
  errorLine = null,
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
  const highlightRef = useRef<HTMLPreElement | null>(null);

  const indentUnit = getIndentUnit(language);
  const indentLen = indentUnit.length;

  const tokenizedLines = useMemo(
    () => tokenizeCodeByLine(value, language),
    [value, language]
  );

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
    const el = textareaRef.current;
    if (!el) return;
    if (gutterRef.current) {
      gutterRef.current.scrollTop = el.scrollTop;
    }
    if (highlightRef.current) {
      highlightRef.current.scrollTop = el.scrollTop;
      highlightRef.current.scrollLeft = el.scrollLeft;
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

    // 3. CLOSING BRACE / BRACKET
    if (CLOSERS.has(e.key) && start === end) {
      const nextChar = text[start] || '';
      const lineStart = text.lastIndexOf('\n', start - 1) + 1;
      const lineBeforeCursor = text.slice(lineStart, start);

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

      if ((e.key === '"' || e.key === "'" || e.key === '`') && start === end && nextChar === e.key) {
        e.preventDefault();
        setCursor(start + 1);
        return;
      }

      if (start !== end) {
        e.preventDefault();
        const selected = text.slice(start, end);
        const nextVal = text.slice(0, start) + e.key + selected + closeChar + text.slice(end);
        onChange(nextVal, { isAutoIndent: true });
        setCursor(start + 1, end + 1);
        return;
      }

      const canAutoClose = nextChar === '' || /[\s)\]},;:]/.test(nextChar);
      if (canAutoClose) {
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

  const lineCount = tokenizedLines.length;

  return (
    <div
      className={cn(
        'flex w-full h-full overflow-hidden font-mono text-xs bg-[#fafbfc] dark:bg-[#0d1117]',
        className
      )}
    >
      {showLineNumbers && (
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="py-4 px-2.5 select-none text-right bg-neutral-100/80 dark:bg-[#0d1117] border-r border-neutral-200 dark:border-neutral-800 overflow-hidden shrink-0 min-w-[2.75rem]"
        >
          {Array.from({ length: lineCount }, (_, i) => {
            const lineNum = i + 1;
            const isErr = errorLine === lineNum;
            return (
              <div
                key={lineNum}
                className={cn(
                  'leading-6 h-6 text-[11px] font-mono',
                  isErr
                    ? 'text-rose-500 font-bold'
                    : 'text-neutral-400 dark:text-neutral-600'
                )}
              >
                {lineNum}
              </div>
            );
          })}
        </div>
      )}

      {/* Layered Syntax Highlighting Backdrop + Transparent Textarea */}
      <div className="relative flex-1 h-full overflow-hidden">
        <pre
          ref={highlightRef}
          aria-hidden="true"
          className="pointer-events-none m-0 h-full w-full overflow-hidden p-4 font-mono text-xs leading-6 whitespace-pre select-none"
          style={{ tabSize: indentLen }}
        >
          {tokenizedLines.map((lineTokens, idx) => {
            const isErr = errorLine === idx + 1;
            return (
              <div
                key={idx}
                className={cn(
                  'h-6 leading-6 min-w-full w-max',
                  isErr && 'bg-rose-500/15 -mx-4 px-4 border-l-2 border-rose-500'
                )}
              >
                {lineTokens.length === 0 ? (
                  <span>{'\u200B'}</span>
                ) : (
                  lineTokens.map((tok, tIdx) => (
                    <span key={tIdx} className={tok.cls}>
                      {tok.text}
                    </span>
                  ))
                )}
              </div>
            );
          })}
        </pre>

        <textarea
          ref={textareaRef}
          value={value}
          rows={rows}
          disabled={disabled}
          wrap="off"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          onPaste={onPaste}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={placeholder}
          style={{ tabSize: indentLen }}
          className={cn(
            'absolute inset-0 w-full h-full bg-transparent text-transparent caret-neutral-900 dark:caret-sky-400 p-4 font-mono text-xs leading-6 outline-none resize-none overflow-auto whitespace-pre selection:bg-sky-500/25 dark:selection:bg-sky-400/30 placeholder:text-neutral-400 dark:placeholder:text-neutral-600',
            textareaClassName
          )}
        />
      </div>
    </div>
  );
}
