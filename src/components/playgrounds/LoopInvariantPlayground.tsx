import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { traceBinarySearch } from './programmingCsModels.mjs';

const SEARCH_ARRAY = [3, 8, 14, 19, 25, 31, 42, 56, 68, 74, 89];
const TARGETS = [3, 19, 31, 89, 50];

function SearchTraceTable({ target, buggyMidUpdate, stepLimit }: { target: number; buggyMidUpdate: boolean; stepLimit?: number }) {
  const trace = traceBinarySearch(SEARCH_ARRAY, target, buggyMidUpdate);
  const rows = stepLimit ? trace.steps.slice(0, stepLimit) : trace.steps;
  const activeRow = rows[rows.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5 font-mono text-xs" aria-label="Sorted array state">
        {SEARCH_ARRAY.map((val, idx) => {
          const inWindow = activeRow && activeRow.lo <= activeRow.hi && idx >= activeRow.lo && idx <= activeRow.hi;
          const isMid = activeRow && activeRow.mid === idx;
          return (
            <div
              key={`${idx}-${val}`}
              className={`rounded-lg border px-2 py-1 text-center ${
                isMid
                  ? 'border-primary bg-primary text-white font-bold'
                  : inWindow
                  ? 'border-primary/50 bg-primary/10 text-light-text dark:text-dark-text'
                  : 'border-light-border bg-light-bg/50 text-light-muted opacity-60 dark:border-dark-border dark:bg-dark-bg/40 dark:text-dark-muted'
              }`}
            >
              <div className="text-[10px]">[{idx}]</div>
              <div>{val}</div>
            </div>
          );
        })}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-light-border dark:border-dark-border">
              <th scope="col" className="py-1.5 pr-2">Step</th>
              <th scope="col" className="py-1.5 pr-2">lo..hi</th>
              <th scope="col" className="py-1.5 pr-2">mid</th>
              <th scope="col" className="py-1.5 pr-2">Variant</th>
              <th scope="col" className="py-1.5">Transition</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.step} className="border-b border-light-border/60 dark:border-dark-border/60">
                <td className="py-1.5 pr-2 font-mono">{r.step}</td>
                <td className="py-1.5 pr-2 font-mono">[{r.lo}, {r.hi}]</td>
                <td className="py-1.5 pr-2 font-mono">{r.mid === null ? '—' : `${r.mid} (${r.midVal})`}</td>
                <td className="py-1.5 pr-2 font-mono">{r.variant}</td>
                <td className="py-1.5">{r.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function LoopInvariantPlayground() {
  const [target, setTarget] = useState(31);
  const [buggyMidUpdate, setBuggyMidUpdate] = useState(false);
  const [stepIdx, setStepIdx] = useState(99);

  const trace = useMemo(
    () => traceBinarySearch(SEARCH_ARRAY, target, buggyMidUpdate),
    [target, buggyMidUpdate]
  );
  const shownCount = Math.min(stepIdx, trace.steps.length);

  return (
    <InteractivePlayground
      title="Trace binary search invariants and variant termination"
      description="Step through binary search on a sorted 11-element array. Toggle the buggy mid-update (lo = mid instead of lo = mid + 1) to observe how a broken variant fails to decrease on a 2-element interval."
      status={
        trace.status === 'infinite-loop'
          ? 'non-terminating loop detected'
          : trace.status === 'found'
          ? `found at index ${trace.foundIndex} in ${trace.steps.length} steps`
          : `not found (-1) in ${trace.steps.length} steps`
      }
      onReset={() => {
        setTarget(31);
        setBuggyMidUpdate(false);
        setStepIdx(99);
      }}
      staticContent={<SearchTraceTable target={89} buggyMidUpdate={true} stepLimit={6} />}
      staticCaption="Static state: searching for 89 with the buggy update lo = mid stalls when [lo, hi] = [9, 10] because mid = floor(19/2) = 9 = lo, keeping the variant hi - lo + 1 stuck at 2."
    >
      <div className="interactive-playground-controls mb-4 grid gap-3 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40 md:grid-cols-3">
        <div className="space-y-1">
          <div className="text-xs font-bold text-light-text dark:text-dark-text">Target value</div>
          <div className="flex flex-wrap gap-1.5">
            {TARGETS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTarget(val);
                  setStepIdx(99);
                }}
                aria-pressed={target === val}
                className={`min-h-11 rounded-lg border px-2.5 text-xs font-bold ${
                  target === val
                    ? 'border-primary bg-primary text-white'
                    : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs font-bold text-light-text dark:text-dark-text">
          <input
            type="checkbox"
            className="size-5"
            checked={buggyMidUpdate}
            onChange={(e) => {
              setBuggyMidUpdate(e.target.checked);
              setStepIdx(99);
            }}
          />
          Use buggy update (lo = mid)
        </label>

        <label className="grid gap-1 text-xs font-bold text-light-text dark:text-dark-text">
          Visible steps: {shownCount} / {trace.steps.length}
          <input
            aria-label="Visible steps"
            type="range"
            min={1}
            max={trace.steps.length}
            value={shownCount}
            onChange={(e) => setStepIdx(Number(e.target.value))}
          />
        </label>
      </div>

      <SearchTraceTable target={target} buggyMidUpdate={buggyMidUpdate} stepLimit={shownCount} />

      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: discrete closed interval [lo, hi] with floor midpoint; overflow-safe mid = lo + (hi - lo) // 2 is numerically identical on bounded 11-element arrays.
      </p>
    </InteractivePlayground>
  );
}
