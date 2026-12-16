'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Delete,
  Percent,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  APTITUDE_CHEAT_SHEETS,
  type ExamTargetMode,
} from '@/data/aptitudeCourseData';

type CheatSheetTab =
  | 'fractions'
  | 'squares'
  | 'primes'
  | 'divisibility'
  | 'formulas';

interface CheatSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  initialTab?: CheatSheetTab;
}

export function CheatSheetDrawer({
  open,
  onClose,
  initialTab = 'fractions',
}: CheatSheetDrawerProps) {
  const [activeTab, setActiveTab] = useState<CheatSheetTab>(initialTab);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const filteredFractions = useMemo(() => {
    if (!q) return APTITUDE_CHEAT_SHEETS.fractions;
    return APTITUDE_CHEAT_SHEETS.fractions.filter(
      (r) =>
        r.fraction.toLowerCase().includes(q) ||
        r.percent.toLowerCase().includes(q) ||
        r.multiplesNote.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredSquares = useMemo(() => {
    if (!q) return APTITUDE_CHEAT_SHEETS.squaresAndCubes;
    return APTITUDE_CHEAT_SHEETS.squaresAndCubes.filter(
      (r) =>
        String(r.n).includes(q) ||
        String(r.square).includes(q) ||
        (r.cube !== null && String(r.cube).includes(q)),
    );
  }, [q]);

  const filteredPrimes = useMemo(() => {
    if (!q) return APTITUDE_CHEAT_SHEETS.primesUnder100;
    return APTITUDE_CHEAT_SHEETS.primesUnder100.filter((p) =>
      String(p).includes(q),
    );
  }, [q]);

  const filteredDivisibility = useMemo(() => {
    if (!q) return APTITUDE_CHEAT_SHEETS.divisibility;
    return APTITUDE_CHEAT_SHEETS.divisibility.filter(
      (d) =>
        String(d.divisor).includes(q) ||
        d.rule.toLowerCase().includes(q) ||
        d.speedExample.toLowerCase().includes(q),
    );
  }, [q]);

  const filteredFormulas = useMemo(() => {
    if (!q) return APTITUDE_CHEAT_SHEETS.formulas;
    return APTITUDE_CHEAT_SHEETS.formulas.filter(
      (f) =>
        f.title.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.formula.toLowerCase().includes(q) ||
        f.oaShortcut.toLowerCase().includes(q),
    );
  }, [q]);

  if (!open) return null;

  const tabs: { id: CheatSheetTab; label: string; count: number }[] = [
    {
      id: 'fractions',
      label: 'Fractions 1/2–1/25',
      count: filteredFractions.length,
    },
    {
      id: 'squares',
      label: 'Squares & Cubes',
      count: filteredSquares.length,
    },
    { id: 'primes', label: 'Primes < 100', count: filteredPrimes.length },
    {
      id: 'divisibility',
      label: 'Divisibility',
      count: filteredDivisibility.length,
    },
    { id: 'formulas', label: 'OA Formulas', count: filteredFormulas.length },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="OA Quick-Formula & Elimination Cheat-Sheet Drawer"
    >
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[#30363D] bg-[#0D1117] text-[#F0F6FC] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#30363D] bg-[#161B22] px-5 py-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-400" />
              <h2 className="text-base font-bold tracking-tight text-[#F0F6FC]">
                OA Quick-Formula &amp; Elimination Cheat-Sheet
              </h2>
              <Badge className="border-emerald-500/30 bg-emerald-500/10 text-[10px] font-mono text-emerald-300">
                INSTANT LOOKUP
              </Badge>
            </div>
            <p className="text-xs text-[#8B949E]">
              Searchable fractions (1/2 to 1/25), squares up to 30, cubes up to
              20, 25 primes under 100, divisibility triggers &amp; elimination
              heuristics.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 shrink-0 p-0 text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC]"
            aria-label="Close cheat-sheet drawer"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Search + Tab Pills */}
        <div className="space-y-3 border-b border-[#30363D] bg-[#161B22]/60 px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8B949E]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search e.g. 14.28, 27², 11 rule, cyclicity, trailing zeros..."
              className="h-9 border-[#30363D] bg-[#0D1117] pl-9 text-xs text-[#F0F6FC] placeholder:text-[#8B949E]/70"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                    active
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:border-[#8B949E]/50 hover:text-[#F0F6FC]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="rounded bg-[#21262D] px-1.5 py-0.2 font-mono text-[10px] text-[#8B949E]">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeTab === 'fractions' && (
            <div className="space-y-2">
              <div className="grid grid-cols-12 rounded-lg border border-[#30363D] bg-[#161B22] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#8B949E]">
                <div className="col-span-2">Fraction</div>
                <div className="col-span-3">Percent</div>
                <div className="col-span-2">Decimal</div>
                <div className="col-span-5">High-Yield Multiples</div>
              </div>
              {filteredFractions.map((row) => (
                <div
                  key={row.fraction}
                  className="grid grid-cols-12 items-center rounded-lg border border-[#30363D]/70 bg-[#161B22]/40 px-3 py-2 text-xs hover:border-emerald-500/40"
                >
                  <div className="col-span-2 font-mono font-bold text-emerald-300">
                    {row.fraction}
                  </div>
                  <div className="col-span-3 font-mono font-semibold text-[#F0F6FC]">
                    {row.percent}
                  </div>
                  <div className="col-span-2 font-mono text-[#8B949E]">
                    {row.decimal}
                  </div>
                  <div className="col-span-5 text-[11px] text-[#8B949E]">
                    {row.multiplesNote}
                  </div>
                </div>
              ))}
              {filteredFractions.length === 0 && (
                <p className="py-8 text-center text-xs text-[#8B949E]">
                  No fraction rows match &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          )}

          {activeTab === 'squares' && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredSquares.map((row) => (
                <div
                  key={row.n}
                  className="flex items-center justify-between rounded-lg border border-[#30363D] bg-[#161B22]/60 px-3 py-2 text-xs"
                >
                  <span className="font-mono font-bold text-amber-300">
                    n = {row.n}
                  </span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-[#F0F6FC]">
                      {row.n}² = <strong>{row.square}</strong>
                    </span>
                    {row.cube !== null ? (
                      <span className="text-sky-300">
                        {row.n}³ = <strong>{row.cube}</strong>
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#8B949E]">—</span>
                    )}
                  </div>
                </div>
              ))}
              {filteredSquares.length === 0 && (
                <p className="col-span-2 py-8 text-center text-xs text-[#8B949E]">
                  No squares/cubes match &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          )}

          {activeTab === 'primes' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#30363D] bg-[#161B22] p-4">
                <p className="mb-3 text-xs text-[#8B949E]">
                  All{' '}
                  <span className="font-bold text-[#F0F6FC]">
                    25 Prime Numbers under 100
                  </span>{' '}
                  (15 primes &lt; 50, 10 primes between 50 and 100; only{' '}
                  <strong className="text-emerald-300">2</strong> is even):
                </p>
                <div className="flex flex-wrap gap-2">
                  {filteredPrimes.map((p) => (
                    <span
                      key={p}
                      className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 font-mono text-xs font-bold text-sky-300"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                <strong className="block font-semibold text-amber-300">
                  Instant Primality Check (Test up to √N):
                </strong>
                To check if 143 or 191 is prime, only test divisibility by primes
                &le; √N (e.g. for 143: √143 &lt; 12, check 2, 3, 5, 7, 11 -&gt; 11 ×
                13 = 143, NOT prime!). Note every prime &gt; 3 fits{' '}
                <code className="rounded bg-black/40 px-1 font-mono">6k ± 1</code>.
              </div>
            </div>
          )}

          {activeTab === 'divisibility' && (
            <div className="space-y-2.5">
              {filteredDivisibility.map((item) => (
                <div
                  key={item.divisor}
                  className="rounded-xl border border-[#30363D] bg-[#161B22]/70 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-violet-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-violet-300">
                      Divisible by {item.divisor}
                    </span>
                    <span className="font-mono text-[11px] text-emerald-300">
                      {item.speedExample}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#F0F6FC]/90">
                    {item.rule}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'formulas' && (
            <div className="space-y-3">
              {filteredFormulas.map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl border border-[#30363D] bg-[#161B22]/75 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-[#F0F6FC]">
                      {f.title}
                    </h4>
                    <Badge
                      variant="outline"
                      className="border-[#30363D] bg-[#0D1117] text-[10px] text-[#8B949E]"
                    >
                      {f.category}
                    </Badge>
                  </div>
                  <div className="mt-2 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 font-mono text-xs text-amber-300">
                    {f.formula}
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] text-emerald-300">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{f.oaShortcut}</span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Virtual Scientific Calculator (TCS iON / GATE CBT Style + Keyboard Support)
// ============================================================================

function factorialInt(n: number): number {
  if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n || n > 170) {
    return NaN;
  }
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

export function evaluateScientificExpression(rawExpr: string): string {
  const cleaned = rawExpr
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/\^/g, '**')
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`);

  if (!cleaned) return '0';
  if (/[^0-9+\-*/().,%a-zA-Z\s_]/.test(cleaned)) return 'Error';

  try {
    const scope = {
      sin: (d: number) => Math.sin((d * Math.PI) / 180),
      cos: (d: number) => Math.cos((d * Math.PI) / 180),
      tan: (d: number) => Math.tan((d * Math.PI) / 180),
      sqrt: (x: number) => Math.sqrt(x),
      cbrt: (x: number) => Math.cbrt(x),
      ln: (x: number) => Math.log(x),
      log: (x: number) => Math.log10(x),
      log2: (x: number) => Math.log2(x),
      abs: (x: number) => Math.abs(x),
      fact: (x: number) => factorialInt(x),
    };

    const fn = new Function(
      ...Object.keys(scope),
      `"use strict"; return (${cleaned});`,
    );
    const val = fn(...Object.values(scope)) as number;
    if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
      return 'Error';
    }
    return Number.isInteger(val)
      ? String(val)
      : String(Number(val.toPrecision(10)));
  } catch {
    return 'Error';
  }
}

interface VirtualScientificCalculatorProps {
  open: boolean;
  onClose: () => void;
  examMode: ExamTargetMode;
}

export function VirtualScientificCalculator({
  open,
  onClose,
  examMode,
}: VirtualScientificCalculatorProps) {
  const [expr, setExpr] = useState('');
  const [display, setDisplay] = useState('0');
  const [memory, setMemory] = useState<number>(0);
  const [kbFocused, setKbFocused] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const appendToken = useCallback((token: string) => {
    setExpr((prev) => {
      const next = prev + token;
      setDisplay(next);
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setExpr('');
    setDisplay('0');
  }, []);

  const handleBackspace = useCallback(() => {
    setExpr((prev) => {
      const next = prev.slice(0, -1);
      setDisplay(next || '0');
      return next;
    });
  }, []);

  const handleEvaluate = useCallback(() => {
    const source = expr || display;
    const res = evaluateScientificExpression(source);
    setDisplay(res);
    setExpr(res === 'Error' ? '' : res);
  }, [expr, display]);

  const applyUnaryOp = useCallback(
    (kind: 'sq' | 'cube' | 'sqrt' | 'inv' | 'fact' | 'pct') => {
      const val = Number(evaluateScientificExpression(expr || display));
      if (Number.isNaN(val)) {
        setDisplay('Error');
        setExpr('');
        return;
      }
      let nextVal = val;
      if (kind === 'sq') nextVal = val * val;
      else if (kind === 'cube') nextVal = val * val * val;
      else if (kind === 'sqrt') nextVal = Math.sqrt(val);
      else if (kind === 'inv') nextVal = val === 0 ? NaN : 1 / val;
      else if (kind === 'fact') nextVal = factorialInt(val);
      else if (kind === 'pct') nextVal = val / 100;

      if (!Number.isFinite(nextVal)) {
        setDisplay('Error');
        setExpr('');
      } else {
        const formatted = String(Number(nextVal.toPrecision(10)));
        setDisplay(formatted);
        setExpr(formatted);
      }
    },
    [expr, display],
  );

  // Scoped keyboard listener: active whenever the calculator panel itself has focus
  // so it never hijacks quiz 1-4 / A-D hotkeys when the user is clicking quiz options!
  useEffect(() => {
    if (!open || !kbFocused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (/^[0-9.()+\-*/^%]$/.test(e.key)) {
        e.preventDefault();
        appendToken(e.key);
        return;
      }
      if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEvaluate();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        handleClearAll();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    open,
    kbFocused,
    onClose,
    appendToken,
    handleEvaluate,
    handleBackspace,
    handleClearAll,
  ]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      tabIndex={0}
      data-aptitude-calc="true"
      onFocus={() => setKbFocused(true)}
      onBlur={(e) => {
        if (!panelRef.current?.contains(e.relatedTarget as Node | null)) {
          setKbFocused(false);
        }
      }}
      onClick={() => panelRef.current?.focus()}
      className={`fixed right-5 bottom-5 z-40 w-80 rounded-2xl border bg-[#161B22] p-3.5 text-[#F0F6FC] shadow-2xl outline-none transition-all ${
        kbFocused
          ? 'border-sky-400 ring-2 ring-sky-500/30'
          : 'border-[#30363D]'
      }`}
      aria-label="TCS iON / GATE Virtual Scientific Calculator"
    >
      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#30363D] pb-2">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-bold text-[#F0F6FC]">
            TCS iON / GATE Calc
          </span>
          <Badge
            className={`text-[9px] font-mono ${
              kbFocused
                ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                : 'border-[#30363D] bg-[#0D1117] text-[#8B949E]'
            }`}
          >
            {kbFocused ? 'KB ACTIVE' : 'CLICK FOR KB'}
          </Badge>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC]"
          aria-label="Close scientific calculator"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {examMode === 'oa-speed' && (
        <p className="mb-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-300">
          OA Speed Tip: Most company OAs disable calculators — train mental
          heuristics first!
        </p>
      )}

      {/* Readout */}
      <div className="mb-2.5 rounded-xl border border-[#30363D] bg-[#0D1117] px-3 py-2 text-right font-mono">
        <div className="min-h-[14px] truncate text-[10px] text-[#8B949E]">
          {expr || 'Ready (Deg)'}
          {memory !== 0 ? ` · M=${memory}` : ''}
        </div>
        <div className="mt-0.5 truncate text-lg font-bold tracking-tight text-[#F0F6FC]">
          {display}
        </div>
      </div>

      {/* Memory Row */}
      <div className="mb-1.5 grid grid-cols-5 gap-1 font-mono text-[10px]">
        <button
          type="button"
          onClick={() => setMemory(0)}
          className="rounded bg-[#21262D] py-1 font-semibold text-[#8B949E] hover:text-[#F0F6FC]"
        >
          MC
        </button>
        <button
          type="button"
          onClick={() => appendToken(String(memory))}
          className="rounded bg-[#21262D] py-1 font-semibold text-[#8B949E] hover:text-[#F0F6FC]"
        >
          MR
        </button>
        <button
          type="button"
          onClick={() => {
            const v = Number(evaluateScientificExpression(expr || display));
            if (Number.isFinite(v)) setMemory(v);
          }}
          className="rounded bg-[#21262D] py-1 font-semibold text-[#8B949E] hover:text-[#F0F6FC]"
        >
          MS
        </button>
        <button
          type="button"
          onClick={() => {
            const v = Number(evaluateScientificExpression(expr || display));
            if (Number.isFinite(v)) setMemory((m) => m + v);
          }}
          className="rounded bg-[#21262D] py-1 font-semibold text-[#8B949E] hover:text-[#F0F6FC]"
        >
          M+
        </button>
        <button
          type="button"
          onClick={() => applyUnaryOp('pct')}
          className="flex items-center justify-center rounded bg-[#21262D] py-1 font-semibold text-amber-300 hover:bg-[#30363D]"
        >
          <Percent className="h-3 w-3" />
        </button>
      </div>

      {/* Scientific Functions */}
      <div className="mb-1.5 grid grid-cols-5 gap-1 font-mono text-[11px]">
        {[
          { label: 'sin', action: () => appendToken('sin(') },
          { label: 'cos', action: () => appendToken('cos(') },
          { label: 'tan', action: () => appendToken('tan(') },
          { label: 'ln', action: () => appendToken('ln(') },
          { label: 'log', action: () => appendToken('log(') },
          { label: 'x²', action: () => applyUnaryOp('sq') },
          { label: 'x³', action: () => applyUnaryOp('cube') },
          { label: '√x', action: () => applyUnaryOp('sqrt') },
          { label: '1/x', action: () => applyUnaryOp('inv') },
          { label: 'n!', action: () => applyUnaryOp('fact') },
          { label: '(', action: () => appendToken('(') },
          { label: ')', action: () => appendToken(')') },
          { label: 'xʸ', action: () => appendToken('^') },
          { label: 'π', action: () => appendToken('π') },
          { label: 'e', action: () => appendToken('e') },
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={btn.action}
            className="rounded-md border border-[#30363D] bg-[#0D1117] py-1.5 font-semibold text-sky-300 hover:bg-[#21262D]"
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Main Numpad */}
      <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
        <button
          type="button"
          onClick={handleClearAll}
          className="flex items-center justify-center gap-1 rounded-lg bg-rose-500/20 py-2 font-bold text-rose-300 hover:bg-rose-500/30"
        >
          <RotateCcw className="h-3 w-3" /> AC
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          className="flex items-center justify-center rounded-lg bg-[#21262D] py-2 font-bold text-amber-300 hover:bg-[#30363D]"
          aria-label="Backspace"
        >
          <Delete className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => appendToken('/')}
          className="rounded-lg bg-[#21262D] py-2 font-bold text-amber-300 hover:bg-[#30363D]"
        >
          ÷
        </button>
        <button
          type="button"
          onClick={() => appendToken('*')}
          className="rounded-lg bg-[#21262D] py-2 font-bold text-amber-300 hover:bg-[#30363D]"
        >
          ×
        </button>

        {['7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => appendToken(d)}
            className="rounded-lg border border-[#30363D] bg-[#0D1117] py-2 font-bold text-[#F0F6FC] hover:bg-[#21262D]"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => appendToken('-')}
          className="rounded-lg bg-[#21262D] py-2 font-bold text-amber-300 hover:bg-[#30363D]"
        >
          −
        </button>

        {['4', '5', '6'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => appendToken(d)}
            className="rounded-lg border border-[#30363D] bg-[#0D1117] py-2 font-bold text-[#F0F6FC] hover:bg-[#21262D]"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => appendToken('+')}
          className="rounded-lg bg-[#21262D] py-2 font-bold text-amber-300 hover:bg-[#30363D]"
        >
          +
        </button>

        {['1', '2', '3'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => appendToken(d)}
            className="rounded-lg border border-[#30363D] bg-[#0D1117] py-2 font-bold text-[#F0F6FC] hover:bg-[#21262D]"
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={handleEvaluate}
          className="row-span-2 rounded-lg bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400"
        >
          =
        </button>

        <button
          type="button"
          onClick={() => appendToken('0')}
          className="col-span-2 rounded-lg border border-[#30363D] bg-[#0D1117] py-2 font-bold text-[#F0F6FC] hover:bg-[#21262D]"
        >
          0
        </button>
        <button
          type="button"
          onClick={() => appendToken('.')}
          className="rounded-lg border border-[#30363D] bg-[#0D1117] py-2 font-bold text-[#F0F6FC] hover:bg-[#21262D]"
        >
          .
        </button>
      </div>
    </div>
  );
}
