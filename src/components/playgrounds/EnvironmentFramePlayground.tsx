import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { CLOSURE_SCENARIOS, traceClosureExecution } from './programmingCsModels.mjs';

function FrameSnapshot({ scenarioId, stepIndex }: { scenarioId: string; stepIndex: number }) {
  const scenario = traceClosureExecution(scenarioId);
  const clampedIdx = Math.min(stepIndex, scenario.steps.length - 1);
  const step = scenario.steps[clampedIdx];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-light-border bg-light-bg/60 p-3 font-mono text-xs dark:border-dark-border dark:bg-dark-bg/40">
        <div className="mb-2 font-sans text-[11px] font-bold uppercase tracking-wider text-light-muted dark:text-dark-muted">
          Program (line {step.line} active)
        </div>
        {scenario.code.map((lineText, idx) => {
          const lineNo = idx + 1;
          const active = lineNo === step.line;
          return (
            <div
              key={lineNo}
              className={`rounded px-2 py-0.5 whitespace-pre ${
                active ? 'bg-primary text-white font-bold' : 'text-light-text dark:text-dark-text'
              }`}
            >
              {String(lineNo).padStart(2, ' ')} | {lineText}
            </div>
          );
        })}
        <div className="mt-2 rounded border border-emerald-600/40 bg-emerald-600/10 px-2 py-1 text-xs font-bold text-light-text dark:text-dark-text">
          State: {step.output}
        </div>
      </div>

      <div className="space-y-2">
        {step.frames.map((frame) => (
          <div key={frame.id} className="rounded-xl border border-light-border bg-white p-3 text-xs dark:border-dark-border dark:bg-dark-surface">
            <div className="flex items-center justify-between gap-2 font-bold text-light-text dark:text-dark-text">
              <span>{frame.label}</span>
              <span className="font-mono text-[11px] text-light-muted dark:text-dark-muted">
                parent: {frame.parent ?? 'None'}
              </span>
            </div>
            <ul className="mt-1.5 space-y-0.5 font-mono text-light-text dark:text-dark-text">
              {frame.bindings.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
        <p className="mb-0 text-xs leading-relaxed text-light-muted dark:text-dark-muted">{step.note}</p>
      </div>
    </div>
  );
}

export default function EnvironmentFramePlayground() {
  const [scenarioId, setScenarioId] = useState('counter');
  const [stepIdx, setStepIdx] = useState(2);

  const scenario = useMemo(() => traceClosureExecution(scenarioId), [scenarioId]);
  const clampedStep = Math.min(stepIdx, scenario.steps.length - 1);

  return (
    <InteractivePlayground
      title="Trace lexical environment frames and closure state"
      description="Inspect how function calls allocate local frames with lexical parent pointers, why closures retain access to enclosing frames after the factory returns, and how default-argument binding resolves loop capture."
      status={`${scenario.title} · step ${clampedStep + 1}/${scenario.steps.length}`}
      onReset={() => {
        setScenarioId('counter');
        setStepIdx(2);
      }}
      staticContent={<FrameSnapshot scenarioId="counter" stepIndex={2} />}
      staticCaption="Static state: frame f1 outlives make_counter(10) because the returned step closure retains a parent pointer to f1; consecutive calls increment count from 10 to 11 and 12."
    >
      <div className="interactive-playground-controls mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Scope scenario">
          {CLOSURE_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setScenarioId(sc.id);
                setStepIdx(sc.steps.length - 1);
              }}
              aria-pressed={sc.id === scenarioId}
              className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${
                sc.id === scenarioId
                  ? 'border-primary bg-primary text-white'
                  : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
              }`}
            >
              {sc.title}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-light-text dark:text-dark-text">
          Step {clampedStep + 1} / {scenario.steps.length}
          <input
            aria-label="Execution step"
            type="range"
            min={0}
            max={scenario.steps.length - 1}
            value={clampedStep}
            onChange={(e) => setStepIdx(Number(e.target.value))}
          />
        </label>
      </div>

      <FrameSnapshot scenarioId={scenarioId} stepIndex={clampedStep} />

      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: Python LEGB lexical lookup over user-defined frames; built-in frame entries are omitted for clarity.
      </p>
    </InteractivePlayground>
  );
}
