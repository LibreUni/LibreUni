import { defineFigure } from '../../lib/plot/index.mjs';

const fLogLinear = (n) => 4 * n * Math.log2(n);
const dfLogLinear = (n) => 4 * Math.log2(n) + 4 / Math.LN2;
const fQuad = (n) => n * n;
const dfQuad = (n) => 2 * n;
const nCross = 16;

export default defineFigure({
  alt: 'Asymptotic growth comparison between 4 n log2 n and n squared across n from 2 to 24, showing the exact crossover at n equals 16.',
  caption: 'Exact crossover between $f_1(n) = 4n\\log_2 n$ and $f_2(n) = n^2$ at $n^* = 16$ ($256$ operations). Below $n^*$, the quadratic curve lies lower; beyond $n^*$, $n^2$ diverges above $4n\\log_2 n$.',
  x: [2, 24],
  y: [0, 600],
  curves: [
    { id: 'nlogn', fn: fLogLinear, d: dfLogLinear, label: '4n log₂ n' },
    { id: 'nsq', fn: fQuad, d: dfQuad, label: 'n²' },
  ],
  marks: [
    { type: 'point', curve: 'nlogn', at: nCross },
    { type: 'vline', x: nCross, to: fQuad(nCross), label: 'n*=16' },
    { type: 'hline', y: fQuad(nCross), to: nCross, label: '256 ops' },
  ],
  checks: [
    ['exact crossover at n = 16', () => Math.abs(fLogLinear(16) - fQuad(16)) < 1e-9],
    ['quadratic smaller before crossover (n = 8)', () => fQuad(8) < fLogLinear(8)],
    ['n log n smaller after crossover (n = 24)', () => fLogLinear(24) < fQuad(24)],
  ],
});
