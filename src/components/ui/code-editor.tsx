'use client';

import React, { useRef, useCallback, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface CodeEditorProps {
  value: string;
  onChange: (value: string, meta?: { isAutoIndent?: boolean }) => void;
  language?: string;
  errorLine?: number | null;
  resetKey?: string;
  onPaste?: React.ClipboardEventHandler<HTMLTextAreaElement>;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  textareaClassName?: string;
  showLineNumbers?: boolean;
  rows?: number;
}

interface HistorySnapshot {
  value: string;
  start: number;
  end: number;
}

const PAIR_MAP: Record<string, string> = {
  '{': '}',
  '(': ')',
  '[': ']',
  '"': '"',
  "'": "'",
  '`': '`',
};

const MATCH_OPEN_TO_CLOSE: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
const MATCH_CLOSE_TO_OPEN: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

function findMatchingBracketPair(text: string, caret: number): Set<number> {
  const result = new Set<number>();
  const tryAt = (idx: number): boolean => {
    if (idx < 0 || idx >= text.length) return false;
    const ch = text[idx];
    if (MATCH_OPEN_TO_CLOSE[ch]) {
      const target = MATCH_OPEN_TO_CLOSE[ch];
      let depth = 0;
      for (let i = idx; i < text.length; i++) {
        if (text[i] === ch) depth++;
        else if (text[i] === target) {
          depth--;
          if (depth === 0) {
            result.add(idx);
            result.add(i);
            return true;
          }
        }
      }
    } else if (MATCH_CLOSE_TO_OPEN[ch]) {
      const target = MATCH_CLOSE_TO_OPEN[ch];
      let depth = 0;
      for (let i = idx; i >= 0; i--) {
        if (text[i] === ch) depth++;
        else if (text[i] === target) {
          depth--;
          if (depth === 0) {
            result.add(idx);
            result.add(i);
            return true;
          }
        }
      }
    }
    return false;
  };
  if (!tryAt(caret)) tryAt(caret - 1);
  return result;
}

function getCaretRowCol(text: string, caret: number): { line: number; col: number } {
  const clamped = Math.max(0, Math.min(caret, text.length));
  const before = text.slice(0, clamped);
  const lastNl = before.lastIndexOf('\n');
  const line = (before.match(/\n/g)?.length ?? 0);
  const col = lastNl === -1 ? clamped : clamped - lastNl - 1;
  return { line, col };
}

const CLOSERS = new Set(['}', ')', ']']);

const CONTROL_KEYWORDS = new Set([
  'if', 'else', 'elif', 'for', 'while', 'do', 'switch', 'case', 'default',
  'break', 'continue', 'return', 'try', 'catch', 'finally', 'throw', 'throws',
  'raise', 'except', 'with', 'as', 'pass', 'yield', 'await', 'async',
  'export', 'import', 'from', 'package', 'using', 'namespace', 'include',
  'match', 'where', 'use', 'select', 'range', 'defer', 'go',
]);

const DECL_KEYWORDS = new Set([
  'function', 'def', 'fn', 'func', 'fun', 'sub', 'class', 'struct', 'interface',
  'enum', 'impl', 'trait', 'object', 'extends', 'implements', 'public', 'private',
  'protected', 'static', 'final', 'const', 'let', 'var', 'val', 'mut', 'virtual',
  'override', 'inline', 'constexpr', 'typedef', 'typename', 'template', 'new',
  'delete', 'sizeof', 'typeof', 'instanceof', 'in', 'of', 'is', 'not', 'and',
  'or', 'lambda', 'pub', 'crate', 'mod', 'echo', 'end', 'guard', 'type',
  'int', 'long', 'short', 'byte', 'char', 'float', 'double', 'bool', 'boolean',
  'void', 'any', 'number', 'never', 'unknown', 'auto', 'size_t', 'usize', 'isize',
  'i32', 'i64', 'u32', 'u64', 'f32', 'f64', 'true', 'false', 'null', 'nullptr',
  'nil', 'undefined', 'NULL', 'True', 'False', 'self', 'this', 'super', 'cls',
]);

const BUILTIN_TYPES = new Set([
  'string', 'str', 'vector', 'map', 'unordered_map', 'set', 'unordered_set',
  'pair', 'queue', 'stack', 'deque', 'priority_queue', 'list', 'dict', 'tuple',
  'array', 'List', 'ArrayList', 'Map', 'HashMap', 'Set', 'HashSet', 'Arrays',
  'Collections', 'Math', 'String', 'Integer', 'Int', 'IntArray', 'Array', 'Vec',
  'StringBuilder', 'Option', 'Result', 'Some', 'None', 'Ok', 'Err', 'std',
  'cin', 'cout', 'fmt', 'Solution', 'LRUCache', 'ListNode', 'TreeNode',
]);

interface TokenSpan {
  text: string;
  cls: string;
}

const TOKEN_CLASSES = {
  comment: 'mg-tok-comment',
  string: 'mg-tok-string',
  number: 'mg-tok-number',
  control: 'mg-tok-control',
  keyword: 'mg-tok-keyword',
  type: 'mg-tok-type',
  functionCall: 'mg-tok-function',
  directive: 'mg-tok-directive',
  bracket: 'mg-tok-bracket',
  operator: 'mg-tok-operator',
  plain: 'mg-tok-plain',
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

      if (ch === ' ' || ch === '\t') {
        let j = i + 1;
        while (j < n && (line[j] === ' ' || line[j] === '\t')) j++;
        pushToken(line.slice(i, j), TOKEN_CLASSES.plain);
        i = j;
        continue;
      }

      if ((!isPython && ch === '/' && next === '/') || (isPython && ch === '#') || (isPhp && ch === '#')) {
        pushToken(line.slice(i), TOKEN_CLASSES.comment);
        break;
      }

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

      if ((ch === '#' && !isPython && !isPhp) || ch === '@') {
        let j = i + 1;
        while (j < n && /[a-zA-Z0-9_.:]/.test(line[j])) j++;
        pushToken(line.slice(i, j), TOKEN_CLASSES.directive);
        i = j;
        continue;
      }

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

      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9a-fA-FxXbBoO._]/.test(line[j])) j++;
        pushToken(line.slice(i, j), TOKEN_CLASSES.number);
        i = j;
        continue;
      }

      if (/[a-zA-Z_$]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[a-zA-Z0-9_$]/.test(line[j])) j++;
        const word = line.slice(i, j);
        let k = j;
        while (k < n && line[k] === ' ') k++;
        if (CONTROL_KEYWORDS.has(word)) {
          pushToken(word, TOKEN_CLASSES.control);
        } else if (DECL_KEYWORDS.has(word)) {
          pushToken(word, TOKEN_CLASSES.keyword);
        } else if (BUILTIN_TYPES.has(word)) {
          pushToken(word, TOKEN_CLASSES.type);
        } else if (line[k] === '(') {
          pushToken(word, TOKEN_CLASSES.functionCall);
        } else if (/^[A-Z][a-zA-Z0-9_]*$/.test(word)) {
          pushToken(word, TOKEN_CLASSES.type);
        } else {
          pushToken(word, TOKEN_CLASSES.plain);
        }
        i = j;
        continue;
      }

      if ('{}[]()'.includes(ch)) {
        pushToken(ch, TOKEN_CLASSES.bracket);
        i++;
        continue;
      }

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
    return '  ';
  }
  return '    ';
}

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
  resetKey,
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

  // Explicit Undo/Redo stack (survives programmatic Tab, Enter, auto-pairs, and Format)
  const undoStackRef = useRef<HistorySnapshot[]>([]);
  const redoStackRef = useRef<HistorySnapshot[]>([]);
  const lastCommittedValueRef = useRef<string>(value);
  const lastEditTimeRef = useRef<number>(0);
  const lastCursorRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const internalUpdateRef = useRef<boolean>(false);
  const prevResetKeyRef = useRef<string | undefined>(resetKey);

  const indentUnit = getIndentUnit(language);
  const indentLen = indentUnit.length;

  const tokenizedLines = useMemo(
    () => tokenizeCodeByLine(value, language),
    [value, language]
  );

  // Reset history when problem or language changes; push undo entry on external Format/Reset edits
  useEffect(() => {
    if (prevResetKeyRef.current !== resetKey) {
      prevResetKeyRef.current = resetKey;
      undoStackRef.current = [];
      redoStackRef.current = [];
      lastCommittedValueRef.current = value;
      return;
    }

    if (!internalUpdateRef.current && value !== lastCommittedValueRef.current) {
      undoStackRef.current.push({
        value: lastCommittedValueRef.current,
        start: lastCursorRef.current.start,
        end: lastCursorRef.current.end,
      });
      if (undoStackRef.current.length > 200) undoStackRef.current.shift();
      redoStackRef.current = [];
      lastCommittedValueRef.current = value;
    }
    internalUpdateRef.current = false;
  }, [value, resetKey]);

  const setCursor = useCallback((start: number, end: number = start) => {
    lastCursorRef.current = { start, end };
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.selectionStart = start;
        el.selectionEnd = end;
      }
    });
  }, []);

  const commitProgrammaticEdit = useCallback(
    (nextVal: string, curStart: number, curEnd: number, nextStart: number, nextEnd: number = nextStart, meta?: { isAutoIndent?: boolean }) => {
      if (nextVal !== value) {
        undoStackRef.current.push({ value, start: curStart, end: curEnd });
        if (undoStackRef.current.length > 200) undoStackRef.current.shift();
        redoStackRef.current = [];
        lastCommittedValueRef.current = nextVal;
        lastEditTimeRef.current = Date.now();
        internalUpdateRef.current = true;
        onChange(nextVal, meta);
      }
      setCursor(nextStart, nextEnd);
    },
    [value, onChange, setCursor]
  );

  const performUndo = useCallback(() => {
    const prev = undoStackRef.current.pop();
    if (!prev) return;
    const el = textareaRef.current;
    const curStart = el?.selectionStart ?? lastCursorRef.current.start;
    const curEnd = el?.selectionEnd ?? lastCursorRef.current.end;

    redoStackRef.current.push({ value, start: curStart, end: curEnd });
    lastCommittedValueRef.current = prev.value;
    internalUpdateRef.current = true;
    onChange(prev.value, { isAutoIndent: true });
    setCursor(prev.start, prev.end);
  }, [value, onChange, setCursor]);

  const performRedo = useCallback(() => {
    const nextSnap = redoStackRef.current.pop();
    if (!nextSnap) return;
    const el = textareaRef.current;
    const curStart = el?.selectionStart ?? lastCursorRef.current.start;
    const curEnd = el?.selectionEnd ?? lastCursorRef.current.end;

    undoStackRef.current.push({ value, start: curStart, end: curEnd });
    lastCommittedValueRef.current = nextSnap.value;
    internalUpdateRef.current = true;
    onChange(nextSnap.value, { isAutoIndent: true });
    setCursor(nextSnap.start, nextSnap.end);
  }, [value, onChange, setCursor]);

  const handleNativeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    if (nextVal === value) return;

    const now = Date.now();
    const el = e.currentTarget;
    const prevCursor = lastCursorRef.current;
    const isWhitespaceBoundary =
      Math.abs(nextVal.length - value.length) > 1 ||
      /\s/.test(nextVal[Math.max(0, (el.selectionStart ?? 1) - 1)] || '');

    // Start a fresh undo group after a pause (>400ms), paste, multi-char delete, or word boundary
    if (
      undoStackRef.current.length === 0 ||
      now - lastEditTimeRef.current > 400 ||
      isWhitespaceBoundary
    ) {
      undoStackRef.current.push({
        value,
        start: prevCursor.start,
        end: prevCursor.end,
      });
      if (undoStackRef.current.length > 200) undoStackRef.current.shift();
    }

    redoStackRef.current = [];
    lastCommittedValueRef.current = nextVal;
    lastEditTimeRef.current = now;
    lastCursorRef.current = {
      start: el.selectionStart ?? nextVal.length,
      end: el.selectionEnd ?? nextVal.length,
    };
    internalUpdateRef.current = true;
    onChange(nextVal);
  };

  const trackCursor = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    lastCursorRef.current = {
      start: el.selectionStart ?? 0,
      end: el.selectionEnd ?? 0,
    };
  };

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
    lastCursorRef.current = { start, end };
    const text = value;

    // 0. UNDO (Ctrl+Z / Cmd+Z) & REDO (Ctrl+Y / Ctrl+Shift+Z / Cmd+Shift+Z)
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'z') {
        e.preventDefault();
        if (e.shiftKey) performRedo();
        else performUndo();
        return;
      }
      if (k === 'y') {
        e.preventDefault();
        performRedo();
        return;
      }
    }

    // 1. TAB / SHIFT+TAB
    if (e.key === 'Tab') {
      e.preventDefault();

      if (start === end && !e.shiftKey) {
        const nextVal = text.slice(0, start) + indentUnit + text.slice(end);
        commitProgrammaticEdit(nextVal, start, end, start + indentLen, start + indentLen, { isAutoIndent: true });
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
        const newStart = Math.max(lineStart, start - removedFirst);
        const newEnd = Math.max(newStart, end - totalRemoved);
        commitProgrammaticEdit(nextVal, start, end, newStart, newEnd, { isAutoIndent: true });
      } else {
        const indented = blockLines.map((line) => indentUnit + line);
        const nextVal = text.slice(0, lineStart) + indented.join('\n') + text.slice(blockEnd);
        commitProgrammaticEdit(nextVal, start, end, start + indentLen, end + indentLen * blockLines.length, { isAutoIndent: true });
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
        const cursorPos = start + 1 + baseIndent.length + indentLen;
        commitProgrammaticEdit(nextVal, start, end, cursorPos, cursorPos, { isAutoIndent: true });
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
      commitProgrammaticEdit(nextVal, start, end, start + insertion.length, start + insertion.length, { isAutoIndent: true });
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
        const cursorPos = lineStart + dedentedLine.length + 1;
        commitProgrammaticEdit(nextVal, start, end, cursorPos, cursorPos, { isAutoIndent: true });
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
        commitProgrammaticEdit(nextVal, start, end, start + 1, end + 1, { isAutoIndent: true });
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
        commitProgrammaticEdit(nextVal, start, end, start + 1, start + 1, { isAutoIndent: true });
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
        commitProgrammaticEdit(nextVal, start, end, start - 1, start - 1, { isAutoIndent: true });
      }
    }
  };

  const lineCount = tokenizedLines.length;
  const [caretPos, setCaretPos] = React.useState(0);
  const [isFocused, setIsFocused] = React.useState(false);

  const syncCaretState = useCallback(
    (e?: React.SyntheticEvent<HTMLTextAreaElement>) => {
      if (e) trackCursor(e);
      if (textareaRef.current) {
        setCaretPos(textareaRef.current.selectionStart ?? 0);
      }
    },
    [trackCursor]
  );

  const { line: activeLineIdx, col: activeCol } = useMemo(
    () => getCaretRowCol(value, caretPos),
    [value, caretPos]
  );

  const matchedBracketIndices = useMemo(
    () => (isFocused ? findMatchingBracketPair(value, caretPos) : new Set<number>()),
    [value, caretPos, isFocused]
  );

  // Precompute global character start offset for every line so bracket matching highlights instantaneously
  const lineStartOffsets = useMemo(() => {
    const rawLines = value.split('\n');
    const offsets: number[] = [];
    let acc = 0;
    for (const l of rawLines) {
      offsets.push(acc);
      acc += l.length + 1;
    }
    return offsets;
  }, [value]);

  return (
    <div
      className={cn(
        'flex w-full h-full overflow-hidden font-mono text-xs bg-[#faf9f6] dark:bg-[#0D0E10] border border-neutral-200 dark:border-[#252930]',
        className
      )}
    >
      {showLineNumbers && (
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="py-4 px-2.5 select-none text-right bg-neutral-100 dark:bg-[#141619] border-r border-neutral-200 dark:border-[#252930] overflow-hidden shrink-0 min-w-[2.75rem]"
        >
          {Array.from({ length: lineCount }, (_, i) => {
            const lineNum = i + 1;
            const isErr = errorLine === lineNum;
            const isActive = isFocused && i === activeLineIdx;
            return (
              <div
                key={lineNum}
                className={cn(
                  'leading-6 h-6 text-[11px] font-mono',
                  isErr
                    ? 'text-rose-500 font-bold'
                    : isActive
                    ? 'text-[#FF6230] font-bold'
                    : 'text-neutral-400 dark:text-[#5c6068]'
                )}
              >
                {lineNum}
              </div>
            );
          })}
        </div>
      )}

      {/* Layered Syntax Highlighting Backdrop + Active Line + Block Cursor + Transparent Textarea */}
      <div className="relative flex-1 h-full overflow-hidden">
        <pre
          ref={highlightRef}
          aria-hidden="true"
          className="pointer-events-none m-0 h-full w-full overflow-hidden p-4 font-mono text-xs leading-6 whitespace-pre select-none relative"
          style={{ tabSize: indentLen }}
        >
          {tokenizedLines.map((lineTokens, idx) => {
            const isErr = errorLine === idx + 1;
            const isActive = isFocused && idx === activeLineIdx;
            const lineOffset = lineStartOffsets[idx] ?? 0;
            let charCursor = lineOffset;

            return (
              <div
                key={idx}
                className={cn(
                  'h-6 leading-6 min-w-full w-max relative',
                  isErr && 'bg-rose-500/15 -mx-4 px-4 border-l-2 border-rose-500',
                  !isErr && isActive && 'bg-[#FF6230]/[0.07] -mx-4 px-4'
                )}
              >
                {lineTokens.length === 0 ? (
                  <span>{'\u200B'}</span>
                ) : (
                  lineTokens.map((tok, tIdx) => {
                    const startChar = charCursor;
                    charCursor += tok.text.length;
                    const hasMatch =
                      matchedBracketIndices.size > 0 &&
                      Array.from({ length: tok.text.length }, (_, k) => startChar + k).some((pos) =>
                        matchedBracketIndices.has(pos)
                      );
                    if (!hasMatch) {
                      return (
                        <span key={tIdx} className={tok.cls}>
                          {tok.text}
                        </span>
                      );
                    }
                    return (
                      <span key={tIdx} className={tok.cls}>
                        {tok.text.split('').map((ch, k) => {
                          const abs = startChar + k;
                          return matchedBracketIndices.has(abs) ? (
                            <span key={k} className="mg-bracket-match">
                              {ch}
                            </span>
                          ) : (
                            ch
                          );
                        })}
                      </span>
                    );
                  })
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="mg-block-cursor pointer-events-none absolute top-0.5 h-5 w-[0.6em]"
                    style={{ left: `calc(1rem + ${activeCol}ch)` }}
                  />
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
          onChange={(e) => {
            handleNativeChange(e);
            setCaretPos(e.target.selectionStart ?? 0);
          }}
          onKeyDown={handleKeyDown}
          onFocus={(e) => {
            setIsFocused(true);
            syncCaretState(e);
          }}
          onBlur={() => setIsFocused(false)}
          onClick={syncCaretState}
          onKeyUp={syncCaretState}
          onSelect={syncCaretState}
          onScroll={handleScroll}
          onPaste={onPaste}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={placeholder}
          style={{
            tabSize: indentLen,
            backgroundColor: 'transparent',
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
            caretColor: 'transparent',
          }}
          className={cn(
            'mg-code-textarea absolute inset-0 w-full h-full bg-transparent text-transparent p-4 font-mono text-xs leading-6 outline-none resize-none overflow-auto whitespace-pre selection:bg-[#FF6230]/25 placeholder:text-neutral-400 dark:placeholder:text-[#5c6068]',
            textareaClassName
          )}
        />
      </div>
    </div>
  );
}
