import { defineFigure } from '../../lib/plot/index.mjs';

const fLinear = (n) => n;
const dfLinear = () => 1;
const fBinary = (n) => Math.log2(n + 1);
const dfBinary = (n) => 1 / ((n + 1) * Math.LN2);
const nProbe = 64;

export default defineFigure({
  alt: 'Worst-case comparison count curves for linear search versus binary search over array sizes 1 to 64, contrasting linear scaling with logarithmic scaling.',
  caption: 'Worst-case probes for linear search $T_{\\text{lin}}(n) = n$ versus binary search $T_{\\text{bin}}(n) = \\log_2(n+1)$. At $n = 64$, linear scan inspects $64$ elements whereas binary search inspects $\\lceil \\log_2 65 \\rceil = 7$ at most.',
  x: [1, 68],
  y: [0, 68],
  curves: [
    { id: 'lin', fn: fLinear, d: dfLinear, label: 'Linear: n' },
    { id: 'bin', fn: fBinary, d: dfBinary, label: 'Binary: log₂(n+1)' },
  ],
  marks: [
    { type: 'point', curve: 'lin', at: nProbe },
    { type: 'point', curve: 'bin', at: nProbe },
    { type: 'vline', x: nProbe, to: fLinear(nProbe), label: 'n=64' },
    { type: 'hline', y: fLinear(nProbe), to: nProbe, dx: 240, dy: -8, label: '64 probes' },
    { type: 'hline', y: fBinary(nProbe), to: nProbe, dx: 240, dy: -8, label: '≈6.02 probes' },
  ],
  checks: [
    ['linear curve equals 64 at n = 64', () => Math.abs(fLinear(64) - 64) < 1e-9],
    ['binary curve strictly below linear for n >= 2', () => fBinary(2) < fLinear(2) && fBinary(64) < fLinear(64)],
    ['binary curve at n = 63 equals 6', () => Math.abs(fBinary(63) - 6) < 1e-9],
  ],
});
