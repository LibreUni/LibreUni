/**
 * Deterministic models for Introduction to Programming & Computer Science playgrounds.
 * All UI widgets import their trace and state logic directly from this module.
 */

export const FLOAT_SCENARIOS = [
  {
    id: '0.1+0.2',
    label: '0.1 + 0.2',
    expression: '0.1 + 0.2',
    exactStr: '3/10 = 0.3',
    exactVal: 0.3,
    compute: () => 0.1 + 0.2,
    note: 'Neither 1/10 nor 1/5 has a finite binary expansion, so both inputs round to the nearest 53-bit significand before addition.',
  },
  {
    id: 'absorption',
    label: '(1e16 + 1) - 1e16',
    expression: '(1e16 + 1.0) - 1e16',
    exactStr: '1',
    exactVal: 1,
    ulpProbe: 1e16,
    compute: () => (1e16 + 1.0) - 1e16,
    note: 'At 1e16 (between 2^53 and 2^54), adjacent float64 values are spaced by ULP = 2.0, so +1.0 rounds back to 1e16.',
  },
  {
    id: 'cancellation',
    label: '1.0000001 - 1.0',
    expression: '1.0000001 - 1.0',
    exactStr: '1e-7',
    exactVal: 1e-7,
    compute: () => 1.0000001 - 1.0,
    note: 'Subtracting nearly equal rounded numbers cancels leading significant bits, magnifying relative representation error.',
  },
  {
    id: 'associativity',
    label: '(0.1 + 0.2) + 0.3 vs 0.1 + (0.2 + 0.3)',
    expression: '(0.1 + 0.2) + 0.3',
    exactStr: '3/5 = 0.6',
    exactVal: 0.6,
    compute: () => (0.1 + 0.2) + 0.3,
    altCompute: () => 0.1 + (0.2 + 0.3),
    note: 'Floating-point addition is commutative but not associative: (0.1 + 0.2) + 0.3 != 0.1 + (0.2 + 0.3).',
  },
];

export function ieee754Parts(value) {
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setFloat64(0, value, false);
  const hi = view.getUint32(0, false);
  const lo = view.getUint32(4, false);
  const sign = (hi >>> 31) & 1;
  const exponentBits = (hi >>> 20) & 0x7ff;
  const fracHi = (hi & 0xfffff).toString(2).padStart(20, '0');
  const fracLo = lo.toString(2).padStart(32, '0');
  const fractionBits = `${fracHi}${fracLo}`;
  const unbiasedExponent = exponentBits === 0 ? -1022 : exponentBits - 1023;
  const ulp = Number.isFinite(value) ? Math.pow(2, Math.max(unbiasedExponent, -1022) - 52) : NaN;

  return {
    sign,
    exponentBits: exponentBits.toString(2).padStart(11, '0'),
    biasedExponent: exponentBits,
    unbiasedExponent,
    fractionBits,
    ulp,
  };
}

export function analyzeFloatRepresentation(scenarioId) {
  const scenario = FLOAT_SCENARIOS.find((s) => s.id === scenarioId) || FLOAT_SCENARIOS[0];
  const computed = scenario.compute();
  const altComputed = typeof scenario.altCompute === 'function' ? scenario.altCompute() : null;
  const absError = Math.abs(computed - scenario.exactVal);
  const relError = scenario.exactVal !== 0 ? absError / Math.abs(scenario.exactVal) : absError;
  const parts = ieee754Parts(computed);
  const scaleParts = ieee754Parts(scenario.ulpProbe ?? scenario.exactVal);

  return {
    id: scenario.id,
    label: scenario.label,
    expression: scenario.expression,
    exactStr: scenario.exactStr,
    exactVal: scenario.exactVal,
    computed,
    computedFull: computed.toPrecision(17),
    altComputedFull: altComputed !== null ? altComputed.toPrecision(17) : null,
    absError,
    relError,
    parts,
    scaleUlp: scaleParts.ulp,
    note: scenario.note,
  };
}

export function traceBinarySearch(arr, target, buggyMidUpdate = false) {
  const steps = [];
  let lo = 0;
  let hi = arr.length - 1;
  const MAX_STEPS = 12;

  for (let iter = 1; iter <= MAX_STEPS; iter++) {
    if (lo > hi) {
      steps.push({
        step: iter,
        lo,
        hi,
        mid: null,
        midVal: null,
        variant: 0,
        invariantHolds: arr.indexOf(target) === -1,
        action: `lo (${lo}) > hi (${hi}): search interval empty; return -1.`,
        status: 'not-found',
      });
      return { foundIndex: -1, status: 'not-found', steps };
    }

    const mid = Math.floor((lo + hi) / 2);
    const midVal = arr[mid];
    const variant = hi - lo + 1;
    const targetIdx = arr.indexOf(target);
    const invariantHolds = targetIdx === -1 ? true : targetIdx >= lo && targetIdx <= hi;

    if (midVal === target) {
      steps.push({
        step: iter,
        lo,
        hi,
        mid,
        midVal,
        variant,
        invariantHolds,
        action: `arr[${mid}] == ${target}: target found at index ${mid}.`,
        status: 'found',
      });
      return { foundIndex: mid, status: 'found', steps };
    }

    if (midVal < target) {
      const nextLo = buggyMidUpdate ? mid : mid + 1;
      const stalled = buggyMidUpdate && nextLo === lo && hi - lo === 1;
      steps.push({
        step: iter,
        lo,
        hi,
        mid,
        midVal,
        variant,
        invariantHolds,
        action: buggyMidUpdate
          ? `arr[${mid}] = ${midVal} < ${target}: buggy update sets lo = mid (${nextLo}).`
          : `arr[${mid}] = ${midVal} < ${target}: discard left half, set lo = ${nextLo}.`,
        status: stalled ? 'stalling' : 'searching',
      });
      lo = nextLo;
    } else {
      const nextHi = mid - 1;
      steps.push({
        step: iter,
        lo,
        hi,
        mid,
        midVal,
        variant,
        invariantHolds,
        action: `arr[${mid}] = ${midVal} > ${target}: discard right half, set hi = ${nextHi}.`,
        status: 'searching',
      });
      hi = nextHi;
    }
  }

  steps.push({
    step: MAX_STEPS + 1,
    lo,
    hi,
    mid: Math.floor((lo + hi) / 2),
    midVal: arr[Math.floor((lo + hi) / 2)],
    variant: hi - lo + 1,
    invariantHolds: false,
    action: `Halted after ${MAX_STEPS} steps: variant (hi - lo + 1 = ${hi - lo + 1}) stopped decreasing!`,
    status: 'infinite-loop',
  });
  return { foundIndex: -1, status: 'infinite-loop', steps };
}

export const CLOSURE_SCENARIOS = [
  {
    id: 'counter',
    title: 'Stateful closure with nonlocal',
    code: [
      'def make_counter(start):',
      '    count = start',
      '    def step():',
      '        nonlocal count',
      '        count += 1',
      '        return count',
      '    return step',
      'c = make_counter(10)',
      'a = c()',
      'b = c()',
    ],
    steps: [
      {
        line: 8,
        note: 'Calling make_counter(10) allocates frame f1 (parent: Global) with count = 10, then returns closure step whose parent pointer is f1.',
        output: 'c -> <fn step [parent f1]>',
        frames: [
          { id: 'global', label: 'Global', parent: null, bindings: ['make_counter: <fn>', 'c: <fn step>'] },
          { id: 'f1', label: 'f1: make_counter', parent: 'Global', bindings: ['start: 10', 'count: 10'] },
        ],
      },
      {
        line: 9,
        note: 'First c() creates frame f2 (parent: f1). nonlocal count mutates count in f1 from 10 to 11 and returns 11.',
        output: 'a = 11',
        frames: [
          { id: 'global', label: 'Global', parent: null, bindings: ['make_counter: <fn>', 'c: <fn step>', 'a: 11'] },
          { id: 'f1', label: 'f1: make_counter', parent: 'Global', bindings: ['start: 10', 'count: 11'] },
          { id: 'f2', label: 'f2: step (call 1)', parent: 'f1', bindings: ['return: 11'] },
        ],
      },
      {
        line: 10,
        note: 'Second c() opens fresh frame f3 (parent: f1). f1 persists in memory because c still references it; count becomes 12.',
        output: 'b = 12',
        frames: [
          { id: 'global', label: 'Global', parent: null, bindings: ['make_counter: <fn>', 'c: <fn step>', 'a: 11', 'b: 12'] },
          { id: 'f1', label: 'f1: make_counter', parent: 'Global', bindings: ['start: 10', 'count: 12'] },
          { id: 'f3', label: 'f3: step (call 2)', parent: 'f1', bindings: ['return: 12'] },
        ],
      },
    ],
  },
  {
    id: 'shadowing',
    title: 'Lexical shadowing vs outer binding',
    code: [
      'x = 5',
      'def outer(x):',
      '    def inner(y):',
      '        return x + y',
      '    return inner',
      'fn = outer(20)',
      'x = 99',
      'res = fn(3)',
    ],
    steps: [
      {
        line: 6,
        note: 'outer(20) binds parameter x = 20 in frame f1 (parent: Global), shadowing global x = 5. inner captures parent f1.',
        output: 'fn -> <fn inner [parent f1]>',
        frames: [
          { id: 'global', label: 'Global', parent: null, bindings: ['x: 5', 'outer: <fn>', 'fn: <fn inner>'] },
          { id: 'f1', label: 'f1: outer', parent: 'Global', bindings: ['x: 20', 'inner: <fn>'] },
        ],
      },
      {
        line: 7,
        note: 'Rebinding x = 99 in Global modifies only Global. Frame f1 still holds x = 20.',
        output: 'Global x = 99',
        frames: [
          { id: 'global', label: 'Global', parent: null, bindings: ['x: 99', 'outer: <fn>', 'fn: <fn inner>'] },
          { id: 'f1', label: 'f1: outer', parent: 'Global', bindings: ['x: 20', 'inner: <fn>'] },
        ],
      },
      {
        line: 8,
        note: 'fn(3) looks up x in f2 -> not found -> parent f1 finds x = 20 (stops before Global!). Returns 20 + 3 = 23.',
        output: 'res = 23',
        frames: [
          { id: 'global', label: 'Global', parent: null, bindings: ['x: 99', 'outer: <fn>', 'fn: <fn inner>', 'res: 23'] },
          { id: 'f1', label: 'f1: outer', parent: 'Global', bindings: ['x: 20', 'inner: <fn>'] },
          { id: 'f2', label: 'f2: inner', parent: 'f1', bindings: ['y: 3', 'return: 23'] },
        ],
      },
    ],
  },
  {
    id: 'late-binding',
    title: 'Loop variable capture pitfall',
    code: [
      'adders = []',
      'for i in range(3):',
      '    adders.append(lambda k=i: k * 10)',
      '# vs buggy: lambda: i * 10',
      'out_fixed = [f() for f in adders]',
    ],
    steps: [
      {
        line: 2,
        note: 'Without default parameter k=i, every lambda points to the single loop variable i in Global; after the loop finishes, i == 2 for all closures.',
        output: 'buggy: [20, 20, 20]',
        frames: [
          { id: 'global', label: 'Global (late binding)', parent: null, bindings: ['i: 2', 'adders: [f0, f1, f2] (all parent Global)'] },
        ],
      },
      {
        line: 3,
        note: 'With k=i, each lambda evaluates the default argument at definition time, storing 0, 1, and 2 in its own closure defaults.',
        output: 'out_fixed = [0, 10, 20]',
        frames: [
          { id: 'global', label: 'Global (fixed default)', parent: null, bindings: ['i: 2', 'out_fixed: [0, 10, 20]'] },
          { id: 'f0', label: 'f0 call', parent: 'Global', bindings: ['k: 0', 'return: 0'] },
          { id: 'f1', label: 'f1 call', parent: 'Global', bindings: ['k: 1', 'return: 10'] },
          { id: 'f2', label: 'f2 call', parent: 'Global', bindings: ['k: 2', 'return: 20'] },
        ],
      },
    ],
  },
];

export function traceClosureExecution(scenarioId) {
  return CLOSURE_SCENARIOS.find((s) => s.id === scenarioId) || CLOSURE_SCENARIOS[0];
}

export function simulateRecursionTree(n, memoized = false) {
  const clampedN = Math.max(2, Math.min(10, Math.round(n)));
  let totalCalls = 0;
  let cacheHits = 0;
  let maxDepth = 0;
  const memo = new Map();
  const seenSubproblems = new Set();
  const nodes = [];
  const depthCounts = {};
  let nextId = 1;

  function fib(k, depth, parentId) {
    totalCalls += 1;
    maxDepth = Math.max(maxDepth, depth);
    depthCounts[depth] = (depthCounts[depth] || 0) + 1;
    seenSubproblems.add(k);

    const id = nextId++;
    if (memoized && memo.has(k)) {
      cacheHits += 1;
      const val = memo.get(k);
      if (nodes.length < 31) {
        nodes.push({ id, k, label: `F(${k})*`, depth, parentId, cached: true, value: val });
      }
      return val;
    }

    let val;
    const nodeIdx = nodes.length;
    if (nodes.length < 31) {
      nodes.push({ id, k, label: `F(${k})`, depth, parentId, cached: false, value: null });
    }

    if (k <= 1) {
      val = k;
    } else {
      val = fib(k - 1, depth + 1, id) + fib(k - 2, depth + 1, id);
    }

    if (nodeIdx < nodes.length) {
      nodes[nodeIdx].value = val;
    }
    if (memoized) {
      memo.set(k, val);
    }
    return val;
  }

  const result = fib(clampedN, 0, null);
  return {
    n: clampedN,
    memoized,
    result,
    totalCalls,
    uniqueSubproblems: seenSubproblems.size,
    cacheHits,
    maxDepth,
    nodes,
    depthCounts,
  };
}

export function traceAliasingScenario(copyMode) {
  const mode = ['alias', 'shallow', 'deep'].includes(copyMode) ? copyMode : 'alias';

  if (mode === 'alias') {
    return {
      mode,
      title: 'Direct assignment: b = a',
      steps: [
        {
          code: 'a = [[10, 20], [30, 40]]',
          aVal: '[[10, 20], [30, 40]]',
          bVal: 'unbound',
          sameOuter: false,
          sameInner0: false,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
            { id: '0x101', repr: '[10, 20]', owners: ['a[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]'] },
          ],
          note: 'Outer list at 0x100 stores references to inner lists 0x101 and 0x102.',
        },
        {
          code: 'b = a',
          aVal: '[[10, 20], [30, 40]]',
          bVal: '[[10, 20], [30, 40]]',
          sameOuter: true,
          sameInner0: true,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a', 'b'] },
            { id: '0x101', repr: '[10, 20]', owners: ['a[0]', 'b[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]', 'b[1]'] },
          ],
          note: 'Assignment copies the reference, not the object. Both a and b point to 0x100.',
        },
        {
          code: 'b[0].append(99)',
          aVal: '[[10, 20, 99], [30, 40]]',
          bVal: '[[10, 20, 99], [30, 40]]',
          sameOuter: true,
          sameInner0: true,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a', 'b'] },
            { id: '0x101', repr: '[10, 20, 99]', owners: ['a[0]', 'b[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]', 'b[1]'] },
          ],
          note: 'Mutating b[0] modifies 0x101 in place; a[0] observes 99.',
        },
        {
          code: 'b.append([50, 60])',
          aVal: '[[10, 20, 99], [30, 40], [50, 60]]',
          bVal: '[[10, 20, 99], [30, 40], [50, 60]]',
          sameOuter: true,
          sameInner0: true,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102, ref 0x103]', owners: ['a', 'b'] },
            { id: '0x101', repr: '[10, 20, 99]', owners: ['a[0]', 'b[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]', 'b[1]'] },
            { id: '0x103', repr: '[50, 60]', owners: ['a[2]', 'b[2]'] },
          ],
          note: 'Appending to b mutates shared outer container 0x100, so a also gains a third element.',
        },
      ],
    };
  }

  if (mode === 'shallow') {
    return {
      mode,
      title: 'Shallow copy: b = a[:]',
      steps: [
        {
          code: 'a = [[10, 20], [30, 40]]',
          aVal: '[[10, 20], [30, 40]]',
          bVal: 'unbound',
          sameOuter: false,
          sameInner0: false,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
            { id: '0x101', repr: '[10, 20]', owners: ['a[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]'] },
          ],
          note: 'Initial nested list structure allocated at 0x100, 0x101, 0x102.',
        },
        {
          code: 'b = a[:]',
          aVal: '[[10, 20], [30, 40]]',
          bVal: '[[10, 20], [30, 40]]',
          sameOuter: false,
          sameInner0: true,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
            { id: '0x200', repr: '[ref 0x101, ref 0x102]', owners: ['b'] },
            { id: '0x101', repr: '[10, 20]', owners: ['a[0]', 'b[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]', 'b[1]'] },
          ],
          note: 'A new outer list 0x200 is allocated, but its slots still alias inner lists 0x101 and 0x102.',
        },
        {
          code: 'b[0].append(99)',
          aVal: '[[10, 20, 99], [30, 40]]',
          bVal: '[[10, 20, 99], [30, 40]]',
          sameOuter: false,
          sameInner0: true,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
            { id: '0x200', repr: '[ref 0x101, ref 0x102]', owners: ['b'] },
            { id: '0x101', repr: '[10, 20, 99]', owners: ['a[0]', 'b[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]', 'b[1]'] },
          ],
          note: 'Inner mutation still leaks into a because a[0] is b[0] (both point to 0x101).',
        },
        {
          code: 'b.append([50, 60])',
          aVal: '[[10, 20, 99], [30, 40]]',
          bVal: '[[10, 20, 99], [30, 40], [50, 60]]',
          sameOuter: false,
          sameInner0: true,
          heap: [
            { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
            { id: '0x200', repr: '[ref 0x101, ref 0x102, ref 0x203]', owners: ['b'] },
            { id: '0x101', repr: '[10, 20, 99]', owners: ['a[0]', 'b[0]'] },
            { id: '0x102', repr: '[30, 40]', owners: ['a[1]', 'b[1]'] },
            { id: '0x203', repr: '[50, 60]', owners: ['b[2]'] },
          ],
          note: 'Outer append affects only b (0x200); a (0x100) stays length 2.',
        },
      ],
    };
  }

  return {
    mode: 'deep',
    title: 'Deep copy: b = copy.deepcopy(a)',
    steps: [
      {
        code: 'a = [[10, 20], [30, 40]]',
        aVal: '[[10, 20], [30, 40]]',
        bVal: 'unbound',
        sameOuter: false,
        sameInner0: false,
        heap: [
          { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
          { id: '0x101', repr: '[10, 20]', owners: ['a[0]'] },
          { id: '0x102', repr: '[30, 40]', owners: ['a[1]'] },
        ],
        note: 'Initial nested list structure allocated at 0x100, 0x101, 0x102.',
      },
      {
        code: 'b = copy.deepcopy(a)',
        aVal: '[[10, 20], [30, 40]]',
        bVal: '[[10, 20], [30, 40]]',
        sameOuter: false,
        sameInner0: false,
        heap: [
          { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
          { id: '0x101', repr: '[10, 20]', owners: ['a[0]'] },
          { id: '0x102', repr: '[30, 40]', owners: ['a[1]'] },
          { id: '0x300', repr: '[ref 0x301, ref 0x302]', owners: ['b'] },
          { id: '0x301', repr: '[10, 20]', owners: ['b[0]'] },
          { id: '0x302', repr: '[30, 40]', owners: ['b[1]'] },
        ],
        note: 'deepcopy recursively clones outer and inner mutable containers; zero shared mutable objects.',
      },
      {
        code: 'b[0].append(99)',
        aVal: '[[10, 20], [30, 40]]',
        bVal: '[[10, 20, 99], [30, 40]]',
        sameOuter: false,
        sameInner0: false,
        heap: [
          { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
          { id: '0x101', repr: '[10, 20]', owners: ['a[0]'] },
          { id: '0x102', repr: '[30, 40]', owners: ['a[1]'] },
          { id: '0x300', repr: '[ref 0x301, ref 0x302]', owners: ['b'] },
          { id: '0x301', repr: '[10, 20, 99]', owners: ['b[0]'] },
          { id: '0x302', repr: '[30, 40]', owners: ['b[1]'] },
        ],
        note: 'Mutating b[0] changes only 0x301; a[0] (0x101) remains completely isolated.',
      },
      {
        code: 'b.append([50, 60])',
        aVal: '[[10, 20], [30, 40]]',
        bVal: '[[10, 20, 99], [30, 40], [50, 60]]',
        sameOuter: false,
        sameInner0: false,
        heap: [
          { id: '0x100', repr: '[ref 0x101, ref 0x102]', owners: ['a'] },
          { id: '0x101', repr: '[10, 20]', owners: ['a[0]'] },
          { id: '0x102', repr: '[30, 40]', owners: ['a[1]'] },
          { id: '0x300', repr: '[ref 0x301, ref 0x302, ref 0x303]', owners: ['b'] },
          { id: '0x301', repr: '[10, 20, 99]', owners: ['b[0]'] },
          { id: '0x302', repr: '[30, 40]', owners: ['b[1]'] },
          { id: '0x303', repr: '[50, 60]', owners: ['b[2]'] },
        ],
        note: 'Outer append changes only 0x300; a remains unchanged.',
      },
    ],
  };
}

export const SORT_INPUTS = {
  'nearly-sorted': [1, 2, 4, 3, 5, 6, 8, 7],
  reversed: [8, 7, 6, 5, 4, 3, 2, 1],
  duplicates: [4, 2, 4, 1, 2, 4, 3, 2],
  mixed: [5, 1, 7, 3, 8, 2, 6, 4],
};

export function traceSortAlgorithm(algorithm, pattern) {
  const input = [...(SORT_INPUTS[pattern] || SORT_INPUTS.mixed)];
  const arr = [...input];
  const steps = [];
  let comparisons = 0;
  let writes = 0;

  const snap = (activeIndices, sortedRange, note) => {
    steps.push({
      step: steps.length,
      array: [...arr],
      activeIndices,
      sortedRange,
      comparisons,
      writes,
      note,
    });
  };

  if (algorithm === 'insertion') {
    snap([], [0, 0], 'Initial array: prefix arr[0..0] is trivially sorted.');
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      while (j >= 0) {
        comparisons += 1;
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          writes += 1;
          j -= 1;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      writes += 1;
      snap([j + 1, i], [0, i], `Inserted key ${key} into sorted prefix arr[0..${i}].`);
    }
    return { algorithm, pattern, input, sorted: arr, comparisons, writes, steps };
  }

  if (algorithm === 'merge') {
    snap([], null, 'Initial array: divide recursively into single-element sorted runs.');
    function mergeSort(l, r) {
      if (l >= r) return;
      const m = Math.floor((l + r) / 2);
      mergeSort(l, m);
      mergeSort(m + 1, r);
      const left = arr.slice(l, m + 1);
      const right = arr.slice(m + 1, r + 1);
      let i = 0;
      let j = 0;
      let k = l;
      while (i < left.length && j < right.length) {
        comparisons += 1;
        if (left[i] <= right[j]) {
          arr[k++] = left[i++];
        } else {
          arr[k++] = right[j++];
        }
        writes += 1;
      }
      while (i < left.length) {
        arr[k++] = left[i++];
        writes += 1;
      }
      while (j < right.length) {
        arr[k++] = right[j++];
        writes += 1;
      }
      snap([l, r], [l, r], `Merged sorted halves [${l}..${m}] and [${m + 1}..${r}].`);
    }
    mergeSort(0, arr.length - 1);
    return { algorithm, pattern, input, sorted: arr, comparisons, writes, steps };
  }

  // Lomuto Quicksort (last element pivot) exposes O(n^2) degradation on sorted/reversed inputs.
  snap([], null, 'Initial array: Lomuto partition chooses rightmost element arr[hi] as pivot.');
  function quickSort(lo, hi) {
    if (lo >= hi) return;
    const pivot = arr[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      comparisons += 1;
      if (arr[j] <= pivot) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        writes += 2;
        i += 1;
      }
    }
    [arr[i], arr[hi]] = [arr[hi], arr[i]];
    writes += 2;
    snap([i], [i, i], `Pivot ${pivot} placed at final rank ${i}; left <= ${pivot} < right.`);
    quickSort(lo, i - 1);
    quickSort(i + 1, hi);
  }
  quickSort(0, arr.length - 1);
  return { algorithm, pattern, input, sorted: arr, comparisons, writes, steps };
}

export const GRAPH_ADJ = {
  A: ['B', 'F'],
  B: ['A', 'C'],
  C: ['B', 'D'],
  D: ['C', 'E'],
  E: ['D', 'G'],
  F: ['A', 'G'],
  G: ['E', 'F'],
};

export const GRAPH_COORDS = {
  A: { x: 70, y: 80 },
  B: { x: 165, y: 35 },
  C: { x: 265, y: 35 },
  D: { x: 360, y: 80 },
  E: { x: 295, y: 145 },
  F: { x: 135, y: 145 },
  G: { x: 215, y: 175 },
};

export function traceGraphTraversal(algorithm, startNode = 'A') {
  const start = GRAPH_ADJ[startNode] ? startNode : 'A';
  const steps = [];
  const visitedOrder = [];

  if (algorithm === 'bfs') {
    const queue = [start];
    const seen = new Set([start]);
    const dist = { [start]: 0 };
    const parent = { [start]: null };

    steps.push({
      step: 0,
      current: null,
      frontier: [...queue],
      visited: [],
      dist: { ...dist },
      parent: { ...parent },
      note: `Enqueue start vertex ${start} at hop distance 0.`,
    });

    while (queue.length > 0) {
      const u = queue.shift();
      visitedOrder.push(u);
      for (const v of GRAPH_ADJ[u]) {
        if (!seen.has(v)) {
          seen.add(v);
          dist[v] = dist[u] + 1;
          parent[v] = u;
          queue.push(v);
        }
      }
      steps.push({
        step: steps.length,
        current: u,
        frontier: [...queue],
        visited: [...visitedOrder],
        dist: { ...dist },
        parent: { ...parent },
        note: `Pop ${u} (dist ${dist[u]}): discover unvisited neighbors in FIFO layer order.`,
      });
    }
    return { algorithm: 'bfs', start, visitedOrder, dist, parent, steps };
  }

  // Iterative DFS matching alphabetical neighbor order (push neighbors in reverse order)
  const stack = [start];
  const visited = new Set();
  const depth = { [start]: 0 };
  const parent = { [start]: null };

  steps.push({
    step: 0,
    current: null,
    frontier: [...stack],
    visited: [],
    dist: { ...depth },
    parent: { ...parent },
    note: `Push start vertex ${start} onto LIFO stack.`,
  });

  while (stack.length > 0) {
    const u = stack.pop();
    if (visited.has(u)) continue;
    visited.add(u);
    visitedOrder.push(u);

    const neighbors = [...GRAPH_ADJ[u]].reverse();
    for (const v of neighbors) {
      if (!visited.has(v)) {
        if (parent[v] === undefined) {
          parent[v] = u;
          depth[v] = depth[u] + 1;
        }
        stack.push(v);
      }
    }
    steps.push({
      step: steps.length,
      current: u,
      frontier: [...stack],
      visited: [...visitedOrder],
      dist: { ...depth },
      parent: { ...parent },
      note: `Pop ${u} (DFS tree depth ${depth[u]}): commit along deepest branch first.`,
    });
  }
  return { algorithm: 'dfs', start, visitedOrder, dist: depth, parent, steps };
}

export const AST_EXPRESSIONS = [
  { id: 'precedence', label: 'Operator precedence', source: '2 + 3 * (4 + 1)' },
  { id: 'shadowing', label: 'Lexical shadowing', source: 'let x = 10 in (let x = 4 in x + 2) + x' },
  { id: 'closure', label: 'Closure lexical capture', source: 'let a = 10 in let f = fn x => x + a in let a = 99 in f(5)' },
  { id: 'divzero', label: 'Runtime division by zero', source: 'let d = 6 - 3 * 2 in 12 / d' },
];

function tokenizeExpr(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) {
      i += 1;
      continue;
    }
    if (src.slice(i, i + 2) === '=>') {
      tokens.push({ kind: 'ARROW', text: '=>' });
      i += 2;
      continue;
    }
    if (/[0-9]/.test(src[i])) {
      let j = i;
      while (j < src.length && /[0-9]/.test(src[j])) j += 1;
      tokens.push({ kind: 'NUM', text: src.slice(i, j), value: Number(src.slice(i, j)) });
      i = j;
      continue;
    }
    if (/[A-Za-z_]/.test(src[i])) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j += 1;
      const word = src.slice(i, j);
      const kw = ['let', 'in', 'fn'].includes(word) ? word.toUpperCase() : 'IDENT';
      tokens.push({ kind: kw, text: word });
      i = j;
      continue;
    }
    if ('+-*/()='.includes(src[i])) {
      tokens.push({ kind: src[i], text: src[i] });
      i += 1;
      continue;
    }
    throw new Error(`Unexpected character '${src[i]}'`);
  }
  return tokens;
}

function parseExprTokens(tokens) {
  let pos = 0;
  const peek = () => tokens[pos] || null;
  const eat = (kind) => {
    const t = peek();
    if (!t || (kind && t.kind !== kind)) {
      throw new Error(`Expected ${kind || 'token'}, found ${t ? t.text : 'EOF'}`);
    }
    pos += 1;
    return t;
  };

  function parseExpr() {
    const t = peek();
    if (t?.kind === 'LET') {
      eat('LET');
      const name = eat('IDENT').text;
      eat('=');
      const val = parseExpr();
      eat('IN');
      const body = parseExpr();
      return { type: 'Let', name, val, body };
    }
    if (t?.kind === 'FN') {
      eat('FN');
      const param = eat('IDENT').text;
      eat('ARROW');
      const body = parseExpr();
      return { type: 'Fn', param, body };
    }
    return parseAdd();
  }

  function parseAdd() {
    let left = parseMul();
    while (peek()?.kind === '+' || peek()?.kind === '-') {
      const op = eat().text;
      const right = parseMul();
      left = { type: 'BinOp', op, left, right };
    }
    return left;
  }

  function parseMul() {
    let left = parseCall();
    while (peek()?.kind === '*' || peek()?.kind === '/') {
      const op = eat().text;
      const right = parseCall();
      left = { type: 'BinOp', op, left, right };
    }
    return left;
  }

  function parseCall() {
    let expr = parsePrimary();
    while (peek()?.kind === '(') {
      eat('(');
      const arg = parseExpr();
      eat(')');
      expr = { type: 'Call', fn: expr, arg };
    }
    return expr;
  }

  function parsePrimary() {
    const t = peek();
    if (!t) throw new Error('Unexpected end of expression');
    if (t.kind === 'NUM') {
      eat('NUM');
      return { type: 'Num', value: t.value };
    }
    if (t.kind === 'IDENT') {
      eat('IDENT');
      return { type: 'Var', name: t.text };
    }
    if (t.kind === '(') {
      eat('(');
      const inner = parseExpr();
      eat(')');
      return inner;
    }
    throw new Error(`Unexpected token '${t.text}'`);
  }

  const ast = parseExpr();
  if (pos !== tokens.length) {
    throw new Error(`Trailing token '${tokens[pos].text}'`);
  }
  return ast;
}

export function formatAstNode(node) {
  if (!node) return '';
  switch (node.type) {
    case 'Num':
      return String(node.value);
    case 'Var':
      return node.name;
    case 'BinOp':
      return `(${node.op} ${formatAstNode(node.left)} ${formatAstNode(node.right)})`;
    case 'Let':
      return `(let ${node.name} = ${formatAstNode(node.val)} in ${formatAstNode(node.body)})`;
    case 'Fn':
      return `(fn ${node.param} => ${formatAstNode(node.body)})`;
    case 'Call':
      return `(call ${formatAstNode(node.fn)} ${formatAstNode(node.arg)})`;
    default:
      return '';
  }
}

export function traceAstEvaluation(exprId) {
  const entry = AST_EXPRESSIONS.find((e) => e.id === exprId) || AST_EXPRESSIONS[0];
  const tokens = tokenizeExpr(entry.source);
  const ast = parseExprTokens(tokens);
  const steps = [];

  const envSummary = (env) => {
    const keys = Object.keys(env);
    return keys.length ? `{ ${keys.map((k) => `${k}: ${typeof env[k] === 'object' ? `<closure ${env[k].param}>` : env[k]}`).join(', ')} }` : '{}';
  };

  function evalNode(node, env, depth = 0) {
    const exprStr = formatAstNode(node);
    const envStr = envSummary(env);

    if (node.type === 'Num') {
      steps.push({ step: steps.length + 1, depth, expr: exprStr, env: envStr, result: String(node.value) });
      return node.value;
    }
    if (node.type === 'Var') {
      if (!(node.name in env)) {
        throw new Error(`NameError: unbound identifier '${node.name}'`);
      }
      const val = env[node.name];
      const valStr = typeof val === 'object' ? `<closure ${val.param}>` : String(val);
      steps.push({ step: steps.length + 1, depth, expr: exprStr, env: envStr, result: valStr });
      return val;
    }
    if (node.type === 'BinOp') {
      const l = evalNode(node.left, env, depth + 1);
      const r = evalNode(node.right, env, depth + 1);
      if (node.op === '/' && r === 0) {
        steps.push({ step: steps.length + 1, depth, expr: exprStr, env: envStr, result: 'RuntimeError: division by zero' });
        throw new Error('RuntimeError: division by zero');
      }
      const res =
        node.op === '+' ? l + r :
        node.op === '-' ? l - r :
        node.op === '*' ? l * r :
        l / r;
      steps.push({ step: steps.length + 1, depth, expr: exprStr, env: envStr, result: String(res) });
      return res;
    }
    if (node.type === 'Let') {
      const boundVal = evalNode(node.val, env, depth + 1);
      const nextEnv = { ...env, [node.name]: boundVal };
      const bodyVal = evalNode(node.body, nextEnv, depth + 1);
      steps.push({ step: steps.length + 1, depth, expr: exprStr, env: envStr, result: String(bodyVal) });
      return bodyVal;
    }
    if (node.type === 'Fn') {
      const closure = { type: 'Closure', param: node.param, body: node.body, env };
      steps.push({ step: steps.length + 1, depth, expr: exprStr, env: envStr, result: `<closure(${node.param}) captures ${envStr}>` });
      return closure;
    }
    if (node.type === 'Call') {
      const fnVal = evalNode(node.fn, env, depth + 1);
      const argVal = evalNode(node.arg, env, depth + 1);
      if (!fnVal || fnVal.type !== 'Closure') {
        throw new Error('TypeError: attempted to call non-function');
      }
      const callEnv = { ...fnVal.env, [fnVal.param]: argVal };
      const callRes = evalNode(fnVal.body, callEnv, depth + 1);
      steps.push({ step: steps.length + 1, depth, expr: exprStr, env: envStr, result: String(callRes) });
      return callRes;
    }
    throw new Error(`Unknown AST node '${node.type}'`);
  }

  let finalValue = null;
  let error = null;
  try {
    finalValue = evalNode(ast, {});
  } catch (err) {
    error = err.message;
  }

  return {
    id: entry.id,
    label: entry.label,
    source: entry.source,
    tokens,
    astSexrp: formatAstNode(ast),
    steps,
    finalValue,
    error,
  };
}
