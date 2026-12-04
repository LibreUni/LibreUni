import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { traceAliasingScenario } from './programmingCsModels.mjs';

const COPY_MODES = [
  { id: 'alias', label: 'Direct alias (b = a)' },
  { id: 'shallow', label: 'Shallow copy (b = a[:])' },
  { id: 'deep', label: 'Deep copy (deepcopy)' },
];

function AliasingView({ copyMode, stepIndex }: { copyMode: string; stepIndex: number }) {
  const trace = traceAliasingScenario(copyMode);
  const clamped = Math.min(stepIndex, trace.steps.length - 1);
  const snap = trace.steps[clamped];

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-light-border bg-light-bg/60 p-3 font-mono text-xs dark:border-dark-border dark:bg-dark-bg/40">
        {trace.steps.map((st, idx) => (
          <div
            key={st.code}
            className={`rounded px-2 py-0.5 ${
              idx === clamped
                ? 'bg-primary text-white font-bold'
                : idx < clamped
                ? 'text-light-text dark:text-dark-text'
                : 'text-light-muted opacity-60 dark:text-dark-muted'
            }`}
          >
            {idx + 1}. {st.code}
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-light-border p-3 text-xs dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">Visible bindings</div>
          <div className="mt-1 font-mono text-light-text dark:text-dark-text">a = {snap.aVal}</div>
          <div className="mt-1 font-mono text-light-text dark:text-dark-text">b = {snap.bVal}</div>
          <div className="mt-2 flex flex-wrap gap-2 font-mono text-[11px]">
            <span className="rounded border border-light-border px-2 py-0.5 dark:border-dark-border">
              a is b: <strong>{String(snap.sameOuter)}</strong>
            </span>
            <span className="rounded border border-light-border px-2 py-0.5 dark:border-dark-border">
              a[0] is b[0]: <strong>{String(snap.sameInner0)}</strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-light-border p-3 text-xs dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">Heap objects</div>
          <ul className="mt-1 space-y-1 font-mono text-light-text dark:text-dark-text">
            {snap.heap.map((obj) => (
              <li key={obj.id}>
                <strong>{obj.id}</strong>: {obj.repr} <span className="text-light-muted dark:text-dark-muted">({obj.owners.join(', ')})</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mb-0 text-xs leading-relaxed text-light-muted dark:text-dark-muted">{snap.note}</p>
    </div>
  );
}

export default function AliasingMemoryPlayground() {
  const [copyMode, setCopyMode] = useState('shallow');
  const [stepIdx, setStepIdx] = useState(2);

  const trace = useMemo(() => traceAliasingScenario(copyMode), [copyMode]);
  const clamped = Math.min(stepIdx, trace.steps.length - 1);
  const snap = trace.steps[clamped];

  return (
    <InteractivePlayground
      title="Expose aliasing, shallow copies, and deep copies on nested lists"
      description="Switch between direct assignment, shallow slicing, and deep copying, then step through inner and outer mutations to observe which heap object identities are shared."
      status={`a[0] is b[0]: ${snap.sameInner0} · a is b: ${snap.sameOuter}`}
      onReset={() => {
        setCopyMode('shallow');
        setStepIdx(2);
      }}
      staticContent={<AliasingView copyMode="shallow" stepIndex={2} />}
      staticCaption="Static state: under b = a[:], outer containers 0x100 and 0x200 are distinct, but inner list 0x101 remains shared, so b[0].append(99) mutates a[0]."
    >
      <div className="interactive-playground-controls mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Copy mode">
          {COPY_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCopyMode(m.id)}
              aria-pressed={copyMode === m.id}
              className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${
                copyMode === m.id
                  ? 'border-primary bg-primary text-white'
                  : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-light-text dark:text-dark-text">
          Step {clamped + 1} / {trace.steps.length}
          <input
            aria-label="Mutation step"
            type="range"
            min={0}
            max={trace.steps.length - 1}
            value={clamped}
            onChange={(e) => setStepIdx(Number(e.target.value))}
          />
        </label>
      </div>

      <AliasingView copyMode={copyMode} stepIndex={clamped} />

      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: Python object-reference model with synthetic heap addresses (0x100+); immutable integer elements are shown inline by value.
      </p>
    </InteractivePlayground>
  );
}
