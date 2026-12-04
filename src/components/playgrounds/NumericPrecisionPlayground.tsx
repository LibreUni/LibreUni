import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { FLOAT_SCENARIOS, analyzeFloatRepresentation } from './programmingCsModels.mjs';

function FloatDetail({ scenarioId }: { scenarioId: string }) {
  const result = analyzeFloatRepresentation(scenarioId);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="text-[11px] font-bold uppercase tracking-wider text-light-muted dark:text-dark-muted">Exact value</div>
          <div className="mt-1 font-mono text-sm font-bold text-light-text dark:text-dark-text">{result.exactStr}</div>
        </div>
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="text-[11px] font-bold uppercase tracking-wider text-light-muted dark:text-dark-muted">IEEE-754 float64</div>
          <div className="mt-1 break-all font-mono text-sm font-bold text-light-text dark:text-dark-text">{result.computedFull}</div>
        </div>
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="text-[11px] font-bold uppercase tracking-wider text-light-muted dark:text-dark-muted">Scale ULP spacing</div>
          <div className="mt-1 font-mono text-sm font-bold text-light-text dark:text-dark-text">{result.scaleUlp.toExponential(3)}</div>
        </div>
      </div>
      <div className="rounded-xl border border-light-border bg-light-bg/60 p-3 font-mono text-xs dark:border-dark-border dark:bg-dark-bg/40">
        <div>
          <span className="font-bold">Sign:</span> {result.parts.sign} ·{' '}
          <span className="font-bold">Exponent (E={result.parts.unbiasedExponent}):</span> {result.parts.exponentBits}
        </div>
        <div className="mt-1 break-all">
          <span className="font-bold">Significand (52 bits):</span> {result.parts.fractionBits}
        </div>
      </div>
      {result.altComputedFull && (
        <div className="rounded-xl border border-amber-600/40 bg-amber-600/10 p-3 text-xs text-light-text dark:text-dark-text">
          <strong>Re-associated evaluation:</strong> <code>0.1 + (0.2 + 0.3)</code> evaluates to <code>{result.altComputedFull}</code>, differing from <code>(0.1 + 0.2) + 0.3 = {result.computedFull}</code>.
        </div>
      )}
      <p className="mb-0 text-xs leading-relaxed text-light-muted dark:text-dark-muted">{result.note}</p>
    </div>
  );
}

export default function NumericPrecisionPlayground() {
  const [scenarioId, setScenarioId] = useState('0.1+0.2');
  const result = useMemo(() => analyzeFloatRepresentation(scenarioId), [scenarioId]);

  return (
    <InteractivePlayground
      title="Inspect IEEE-754 rounding, absorption, and cancellation"
      description="Select a floating-point arithmetic case to examine its 64-bit sign, exponent, significand, unit in the last place (ULP), and deviation from exact rational arithmetic."
      status={`${result.expression} -> ${result.computedFull}`}
      onReset={() => setScenarioId('0.1+0.2')}
      staticContent={<FloatDetail scenarioId="absorption" />}
      staticCaption="Static state: at 1e16 the ULP spacing is 2.0, so adding 1.0 rounds back to 1e16 and yields 0 instead of 1."
    >
      <div className="interactive-playground-controls mb-4 flex flex-wrap gap-2" role="group" aria-label="Floating-point anomaly selector">
        {FLOAT_SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setScenarioId(sc.id)}
              aria-pressed={active}
              className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                active
                  ? 'border-primary bg-primary text-white'
                  : 'border-light-border bg-light-bg/60 text-light-text hover:border-primary/50 dark:border-dark-border dark:bg-dark-bg/40 dark:text-dark-text'
              }`}
            >
              {sc.label}
            </button>
          );
        })}
      </div>
      <FloatDetail scenarioId={scenarioId} />
      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: IEEE-754 binary64 rounding-to-nearest-even via ECMAScript/C double semantics; decimal fixed-point and arbitrary-precision rationals are omitted here.
      </p>
    </InteractivePlayground>
  );
}
