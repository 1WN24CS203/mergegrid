'use client';

import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export type DifficultyAxis = 'Easy' | 'Medium' | 'Hard';
const DIFFICULTIES: DifficultyAxis[] = ['Easy', 'Medium', 'Hard'];

export interface GridProblemItem {
  category: string;
  difficulty: DifficultyAxis;
  solved?: boolean;
}

interface ExploratoryProblemGridProps {
  problems: GridProblemItem[];
  selectedCategory: string;
  selectedDifficulty: string;
  onSelectCell: (category: string, difficulty: DifficultyAxis | 'All') => void;
  onClear: () => void;
}

export function ExploratoryProblemGrid({
  problems,
  selectedCategory,
  selectedDifficulty,
  onSelectCell,
  onClear,
}: ExploratoryProblemGridProps) {
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [focusPos, setFocusPos] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const { rows, maxCount, totalTopics } = useMemo(() => {
    const map = new Map<string, { Easy: number; Medium: number; Hard: number; total: number; solved: number }>();

    for (const p of problems) {
      const cat = (p.category || 'General').trim() || 'General';
      const entry = map.get(cat) || { Easy: 0, Medium: 0, Hard: 0, total: 0, solved: 0 };
      if (p.difficulty === 'Easy' || p.difficulty === 'Medium' || p.difficulty === 'Hard') {
        entry[p.difficulty] += 1;
      }
      entry.total += 1;
      if (p.solved) entry.solved += 1;
      map.set(cat, entry);
    }

    const sorted = Array.from(map.entries())
      .map(([category, counts]) => ({ category, ...counts }))
      .sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));

    let peak = 1;
    for (const r of sorted) {
      peak = Math.max(peak, r.Easy, r.Medium, r.Hard);
    }

    const visible = showAllTopics ? sorted : sorted.slice(0, 10);
    return { rows: visible, maxCount: peak, totalTopics: sorted.length };
  }, [problems, showAllTopics]);

  const colKeys: Array<DifficultyAxis | 'All'> = ['Easy', 'Medium', 'Hard', 'All'];

  const moveFocus = (nextRow: number, nextCol: number) => {
    const r = Math.max(0, Math.min(rows.length - 1, nextRow));
    const c = Math.max(0, Math.min(colKeys.length - 1, nextCol));
    setFocusPos({ row: r, col: c });
    const el = cellRefs.current.get(`${r}:${c}`);
    if (el) el.focus();
  };

  const handleCellKeyDown = (e: React.KeyboardEvent, rowIdx: number, colIdx: number) => {
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        moveFocus(rowIdx, colIdx + 1);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        moveFocus(rowIdx, colIdx - 1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        moveFocus(rowIdx + 1, colIdx);
        break;
      case 'ArrowUp':
        e.preventDefault();
        moveFocus(rowIdx - 1, colIdx);
        break;
      case 'Home':
        e.preventDefault();
        moveFocus(e.ctrlKey ? 0 : rowIdx, 0);
        break;
      case 'End':
        e.preventDefault();
        moveFocus(e.ctrlKey ? rows.length - 1 : rowIdx, colKeys.length - 1);
        break;
      default:
        break;
    }
  };

  const hasSelection = selectedCategory !== 'All' || selectedDifficulty !== 'All';

  if (rows.length === 0) return null;

  const getDensityClass = (count: number) => {
    if (count === 0) return 'bg-[var(--surface)] text-[var(--text-subtle)]';
    const ratio = count / maxCount;
    if (ratio >= 0.66) return 'bg-[var(--surface-muted)] text-[var(--text)] font-bold';
    if (ratio >= 0.3) return 'bg-[var(--surface-muted)]/70 text-[var(--text)] font-semibold';
    return 'bg-[var(--surface)] text-[var(--text)] font-medium';
  };

  return (
    <section
      aria-label="Exploratory topic and difficulty matrix"
      className="border border-[var(--border)] bg-[var(--surface)] rounded-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface-muted)]">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <h2 className="font-mono font-bold uppercase tracking-wider text-[var(--text)]">
            Topic × Difficulty Map
          </h2>
          <span className="text-[var(--text-muted)] font-mono text-[11px]">
            ({problems.length} live problems · Arrow keys to navigate, Enter to filter)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {totalTopics > 10 && (
            <button
              type="button"
              onClick={() => setShowAllTopics((v) => !v)}
              className="text-[11px] font-mono text-[var(--text)] hover:underline cursor-pointer px-2 py-1"
            >
              {showAllTopics ? 'Show top 10' : `Show all ${totalTopics} topics`}
            </button>
          )}
          {hasSelection && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 text-[11px] font-mono border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-muted)] px-2 py-1 rounded-[6px] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Clear cell
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div
          role="grid"
          aria-label="Problems grouped by topic and difficulty"
          aria-rowcount={rows.length + 1}
          aria-colcount={5}
          className="min-w-[520px] w-full text-xs"
        >
          {/* Header Row */}
          <div
            role="row"
            aria-rowindex={1}
            className="grid grid-cols-[minmax(160px,2fr)_repeat(4,minmax(80px,1fr))] border-b border-[var(--border)] bg-[var(--bg)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]"
          >
            <div role="columnheader" className="px-4 py-2 border-r border-[var(--border)]">
              Topic
            </div>
            {DIFFICULTIES.map((diff) => (
              <div
                key={diff}
                role="columnheader"
                className="px-3 py-2 text-center border-r border-[var(--border)]"
              >
                {diff}
              </div>
            ))}
            <div role="columnheader" className="px-3 py-2 text-center">
              All
            </div>
          </div>

          {/* Data Rows */}
          {rows.map((row, rowIdx) => (
            <div
              key={row.category}
              role="row"
              aria-rowindex={rowIdx + 2}
              className="grid grid-cols-[minmax(160px,2fr)_repeat(4,minmax(80px,1fr))] border-b last:border-b-0 border-[var(--border)]"
            >
              <div
                role="rowheader"
                className="px-4 py-2 border-r border-[var(--border)] flex items-center justify-between gap-2 bg-[var(--surface)]"
              >
                <span className="font-medium text-[var(--text)] truncate">{row.category}</span>
                {row.solved > 0 && (
                  <span className="font-mono text-[10px] text-[var(--text-subtle)] shrink-0">
                    {row.solved}/{row.total}
                  </span>
                )}
              </div>

              {colKeys.map((colKey, colIdx) => {
                const count = colKey === 'All' ? row.total : row[colKey];
                const isSelected =
                  selectedCategory === row.category &&
                  selectedDifficulty === colKey;
                const isRovingFocus = focusPos.row === rowIdx && focusPos.col === colIdx;
                const disabled = count === 0;

                return (
                  <div
                    key={colKey}
                    role="gridcell"
                    aria-selected={isSelected}
                    className={colIdx < colKeys.length - 1 ? 'border-r border-[var(--border)]' : ''}
                  >
                    <button
                      ref={(el) => {
                        const key = `${rowIdx}:${colIdx}`;
                        if (el) cellRefs.current.set(key, el);
                        else cellRefs.current.delete(key);
                      }}
                      type="button"
                      tabIndex={isRovingFocus ? 0 : -1}
                      aria-disabled={disabled}
                      aria-label={`${row.category}, ${colKey === 'All' ? 'all difficulties' : colKey}: ${count} ${count === 1 ? 'problem' : 'problems'}${isSelected ? ' (selected)' : ''}`}
                      onFocus={() => setFocusPos({ row: rowIdx, col: colIdx })}
                      onKeyDown={(e) => handleCellKeyDown(e, rowIdx, colIdx)}
                      onClick={() => {
                        if (disabled) return;
                        if (isSelected) {
                          onClear();
                        } else {
                          onSelectCell(row.category, colKey);
                        }
                      }}
                      className={`w-full h-full px-3 py-2 font-mono text-center rounded-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--text)] ${
                        disabled
                          ? 'bg-[var(--surface)] text-[var(--text-subtle)]/50 cursor-default'
                          : isSelected
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold cursor-pointer'
                          : `${getDensityClass(count)} hover:bg-[var(--surface-muted)] cursor-pointer`
                      }`}
                    >
                      {count}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
