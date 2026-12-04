import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { simulateRecursionTree } from './programmingCsModels.mjs';

function TreeSummary({ n, memoized }: { n: number; memoized: boolean }) {
  const sim = simulateRecursionTree(n, memoized);
  const depths = Object.keys(sim.depthCounts)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="text-[11px] font-bold uppercase text-light-muted dark:text-dark-muted">F({sim.n})</div>
          <div className="mt-1 font-mono text-lg font-black text-light-text dark:text-dark-text">{sim.result}</div>
        </div>
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="text-[11px] font-bold uppercase text-light-muted dark:text-dark-muted">Total calls</div>
          <div className="mt-1 font-mono text-lg font-black text-light-text dark:text-dark-text">{sim.totalCalls}</div>
        </div>
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="text-[11px] font-bold uppercase text-light-muted dark:text-dark-muted">Unique states</div>
          <div className="mt-1 font-mono text-lg font-black text-light-text dark:text-dark-text">{sim.uniqueSubproblems}</div>
        </div>
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="text-[11px] font-bold uppercase text-light-muted dark:text-dark-muted">Cache hits</div>
          <div className="mt-1 font-mono text-lg font-black text-light-text dark:text-dark-text">{sim.cacheHits}</div>
        </div>
      </div>

      <div className="rounded-xl border border-light-border bg-light-bg/60 p-3 dark:border-dark-border dark:bg-dark-bg/40">
        <div className="mb-2 text-xs font-bold text-light-text dark:text-dark-text">
          Calls per recursion depth (max stack depth = {sim.maxDepth})
        </div>
        <div className="space-y-1.5">
          {depths.map((d) => {
            const count = sim.depthCounts[d];
            const widthPct = Math.min(100, Math.max(8, Math.round((count / sim.totalCalls) * 100)));
            return (
              <div key={d} className="grid grid-cols-[4rem_1fr_3.5rem] items-center gap-2 text-xs font-mono">
                <span className="text-light-muted dark:text-dark-muted">depth {d}</span>
                <div className="h-3 overflow-hidden rounded bg-light-border/60 dark:bg-dark-border/60">
                  <div className="h-full bg-primary" style={{ width: `${widthPct}%` }} />
                </div>
                <span className="text-right font-bold text-light-text dark:text-dark-text">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 font-mono text-xs" aria-label="First call trace nodes">
        {sim.nodes.map((node) => (
          <span
            key={node.id}
            className={`rounded border px-2 py-0.5 ${
              node.cached
                ? 'border-emerald-600/40 bg-emerald-600/10 text-light-text dark:text-dark-text'
                : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
            }`}
          >
            {node.label}={node.value}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function RecursionTreePlayground() {
  const [n, setN] = useState(7);
  const [memoized, setMemoized] = useState(false);

  const sim = useMemo(() => simulateRecursionTree(n, memoized), [n, memoized]);

  return (
    <InteractivePlayground
      title="Compare exponential call trees with memoized subproblem reuse"
      description="Vary n and toggle memoization to observe how naive binary recursion recomputes overlapping subproblems exponentially while memoization collapses total calls to O(n)."
      status={`${memoized ? 'Memoized' : 'Naive'} F(${sim.n}) -> ${sim.totalCalls} calls (${sim.uniqueSubproblems} unique)`}
      onReset={() => {
        setN(7);
        setMemoized(false);
      }}
      staticContent={<TreeSummary n={7} memoized={false} />}
      staticCaption="Static state: naive F(7) executes 41 calls across only 8 unique subproblems F(0)..F(7); enabling memoization drops total calls from 41 to 13."
    >
      <div className="interactive-playground-controls mb-4 grid gap-4 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold text-light-text dark:text-dark-text">
          Input index n = {n}
          <input
            aria-label="Input index n"
            type="range"
            min={2}
            max={10}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
          />
        </label>

        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-light-text dark:text-dark-text">
          <input
            type="checkbox"
            className="size-5"
            checked={memoized}
            onChange={(e) => setMemoized(e.target.checked)}
          />
          Enable memoization cache
        </label>
      </div>

      <TreeSummary n={n} memoized={memoized} />

      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: top-down Fibonacci recurrence F(k) = F(k-1) + F(k-2); node chip display is capped at the first 31 calls while total call and depth counts remain exact.
      </p>
    </InteractivePlayground>
  );
}
