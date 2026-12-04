import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { SORT_INPUTS, traceSortAlgorithm } from './programmingCsModels.mjs';

const ALGORITHMS = [
  { id: 'insertion', label: 'Insertion Sort' },
  { id: 'merge', label: 'Merge Sort' },
  { id: 'quick', label: 'Quicksort (Lomuto)' },
];

const PATTERNS = [
  { id: 'nearly-sorted', label: 'Nearly sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'duplicates', label: 'Duplicates' },
  { id: 'mixed', label: 'Mixed' },
];

function SortStateView({ algorithm, pattern, stepIdx }: { algorithm: string; pattern: string; stepIdx: number }) {
  const trace = traceSortAlgorithm(algorithm, pattern);
  const clamped = Math.min(stepIdx, trace.steps.length - 1);
  const snap = trace.steps[clamped];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40" aria-label="Array bars">
        {snap.array.map((val, idx) => {
          const isActive = snap.activeIndices.includes(idx);
          const inSorted = snap.sortedRange && idx >= snap.sortedRange[0] && idx <= snap.sortedRange[1];
          return (
            <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1">
              <div
                className={`flex w-8 items-end justify-center rounded-t border text-xs font-mono font-bold ${
                  isActive
                    ? 'border-primary bg-primary text-white'
                    : inSorted
                    ? 'border-emerald-600/50 bg-emerald-600/20 text-light-text dark:text-dark-text'
                    : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
                }`}
                style={{ height: `${val * 12 + 16}px` }}
              >
                <span className="pb-1">{val}</span>
              </div>
              <span className="font-mono text-[10px] text-light-muted dark:text-dark-muted">[{idx}]</span>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">Comparisons so far</div>
          <div className="mt-1 font-mono text-base font-black text-light-text dark:text-dark-text">
            {snap.comparisons} <span className="text-xs font-normal text-light-muted dark:text-dark-muted">(total {trace.comparisons})</span>
          </div>
        </div>
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">Array writes so far</div>
          <div className="mt-1 font-mono text-base font-black text-light-text dark:text-dark-text">
            {snap.writes} <span className="text-xs font-normal text-light-muted dark:text-dark-muted">(total {trace.writes})</span>
          </div>
        </div>
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">Input array</div>
          <div className="mt-1 font-mono text-xs text-light-text dark:text-dark-text">[{SORT_INPUTS[pattern as keyof typeof SORT_INPUTS].join(', ')}]</div>
        </div>
      </div>

      <p className="mb-0 text-xs leading-relaxed text-light-muted dark:text-dark-muted">{snap.note}</p>
    </div>
  );
}

export default function SortingInvariantPlayground() {
  const [algorithm, setAlgorithm] = useState('insertion');
  const [pattern, setPattern] = useState('reversed');
  const [stepIdx, setStepIdx] = useState(99);

  const trace = useMemo(() => traceSortAlgorithm(algorithm, pattern), [algorithm, pattern]);
  const clamped = Math.min(stepIdx, trace.steps.length - 1);

  return (
    <InteractivePlayground
      title="Compare sorting invariants and comparison counts across input patterns"
      description="Inspect how Insertion Sort, Merge Sort, and Lomuto Quicksort behave on nearly-sorted, reversed, duplicate-heavy, and mixed 8-element arrays."
      status={`${algorithm} (${pattern}) -> ${trace.comparisons} cmp, ${trace.writes} writes`}
      onReset={() => {
        setAlgorithm('insertion');
        setPattern('reversed');
        setStepIdx(99);
      }}
      staticContent={<SortStateView algorithm="insertion" pattern="reversed" stepIdx={99} />}
      staticCaption="Static state: on a reversed 8-element input, Insertion Sort performs 28 comparisons and 35 writes because every new key shifts the entire sorted prefix."
    >
      <div className="interactive-playground-controls mb-4 space-y-3 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Sorting algorithm">
            {ALGORITHMS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  setAlgorithm(a.id);
                  setStepIdx(99);
                }}
                aria-pressed={algorithm === a.id}
                className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${
                  algorithm === a.id
                    ? 'border-primary bg-primary text-white'
                    : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Input pattern">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPattern(p.id);
                  setStepIdx(99);
                }}
                aria-pressed={pattern === p.id}
                className={`min-h-11 rounded-lg border px-2.5 py-2 text-xs font-bold ${
                  pattern === p.id
                    ? 'border-primary bg-primary text-white'
                    : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <label className="grid gap-1 text-xs font-bold text-light-text dark:text-dark-text">
          Snapshot step {clamped} / {trace.steps.length - 1}
          <input
            aria-label="Sorting step"
            type="range"
            min={0}
            max={trace.steps.length - 1}
            value={clamped}
            onChange={(e) => setStepIdx(Number(e.target.value))}
          />
        </label>
      </div>

      <SortStateView algorithm={algorithm} pattern={pattern} stepIdx={clamped} />

      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: deterministic Lomuto rightmost-pivot Quicksort (no randomization or median-of-three) to expose O(n^2) worst-case pivot skew directly.
      </p>
    </InteractivePlayground>
  );
}
