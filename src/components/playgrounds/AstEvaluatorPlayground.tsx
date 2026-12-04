import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { AST_EXPRESSIONS, traceAstEvaluation } from './programmingCsModels.mjs';

function AstTraceView({ exprId, stepLimit }: { exprId: string; stepLimit?: number }) {
  const trace = traceAstEvaluation(exprId);
  const shownSteps = stepLimit ? trace.steps.slice(0, stepLimit) : trace.steps;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-light-border bg-light-bg/60 p-3 text-xs dark:border-dark-border dark:bg-dark-bg/40">
          <div className="font-bold text-light-muted dark:text-dark-muted">Source & tokens</div>
          <div className="mt-1 font-mono font-bold text-light-text dark:text-dark-text">{trace.source}</div>
          <div className="mt-2 flex flex-wrap gap-1 font-mono text-[11px]">
            {trace.tokens.map((tok, i) => (
              <span key={`${i}-${tok.text}`} className="rounded border border-light-border bg-white px-1.5 py-0.5 dark:border-dark-border dark:bg-dark-surface">
                {tok.text}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-light-border bg-light-bg/60 p-3 text-xs dark:border-dark-border dark:bg-dark-bg/40">
          <div className="font-bold text-light-muted dark:text-dark-muted">Parsed AST (S-expression)</div>
          <div className="mt-1 break-words font-mono font-bold text-light-text dark:text-dark-text">{trace.astSexrp}</div>
          <div className="mt-2 font-mono font-bold text-light-text dark:text-dark-text">
            {trace.error ? (
              <span className="text-rose-700 dark:text-rose-300">{trace.error}</span>
            ) : (
              <span>Result = {String(trace.finalValue)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-light-border dark:border-dark-border">
              <th scope="col" className="py-1.5 pr-2">Step</th>
              <th scope="col" className="py-1.5 pr-2">Evaluated AST node</th>
              <th scope="col" className="py-1.5 pr-2">Environment</th>
              <th scope="col" className="py-1.5">Value</th>
            </tr>
          </thead>
          <tbody>
            {shownSteps.map((s) => (
              <tr key={s.step} className="border-b border-light-border/60 dark:border-dark-border/60">
                <td className="py-1.5 pr-2 font-mono">{s.step}</td>
                <td className="py-1.5 pr-2 font-mono">{s.expr}</td>
                <td className="py-1.5 pr-2 font-mono">{s.env}</td>
                <td className="py-1.5 font-mono font-bold">{s.result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AstEvaluatorPlayground() {
  const [exprId, setExprId] = useState('closure');
  const [stepIdx, setStepIdx] = useState(99);

  const trace = useMemo(() => traceAstEvaluation(exprId), [exprId]);
  const shownCount = Math.min(stepIdx, trace.steps.length);

  return (
    <InteractivePlayground
      title="Trace tokenization, AST parsing, and environment evaluation"
      description="Select an expression to trace how a recursive-descent parser turns flat tokens into a syntax tree and how an environment-passing evaluator resolves precedence, lexical closures, and runtime errors."
      status={trace.error ? trace.error : `${trace.source} => ${trace.finalValue}`}
      onReset={() => {
        setExprId('closure');
        setStepIdx(99);
      }}
      staticContent={<AstTraceView exprId="closure" stepLimit={6} />}
      staticCaption="Static state: fn x => x + a captures { a: 10 } at definition time; rebinding a = 99 in an inner let shadows the outer binding without mutating the closure's captured environment, so f(5) returns 15."
    >
      <div className="interactive-playground-controls mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Expression selector">
          {AST_EXPRESSIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setExprId(item.id);
                setStepIdx(99);
              }}
              aria-pressed={exprId === item.id}
              className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${
                exprId === item.id
                  ? 'border-primary bg-primary text-white'
                  : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-light-text dark:text-dark-text">
          Steps {shownCount} / {trace.steps.length}
          <input
            aria-label="Evaluation steps"
            type="range"
            min={1}
            max={trace.steps.length}
            value={shownCount}
            onChange={(e) => setStepIdx(Number(e.target.value))}
          />
        </label>
      </div>

      <AstTraceView exprId={exprId} stepLimit={shownCount} />

      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: pure expression language with lexical closures, let bindings, and arithmetic; mutable assignment and type checking are outside this interpreter.
      </p>
    </InteractivePlayground>
  );
}
