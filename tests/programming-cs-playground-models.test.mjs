import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeFloatRepresentation,
  traceBinarySearch,
  traceClosureExecution,
  simulateRecursionTree,
  traceAliasingScenario,
  traceSortAlgorithm,
  traceGraphTraversal,
  traceAstEvaluation,
} from '../src/components/playgrounds/programmingCsModels.mjs';

test('IEEE-754 representation model captures rounding, absorption, and associativity loss', () => {
  const sum = analyzeFloatRepresentation('0.1+0.2');
  assert.ok(sum.absError > 0);
  assert.equal(sum.parts.sign, 0);
  assert.equal(sum.parts.exponentBits.length, 11);
  assert.equal(sum.parts.fractionBits.length, 52);

  const abs = analyzeFloatRepresentation('absorption');
  assert.equal(abs.computed, 0);
  assert.equal(abs.scaleUlp, 2);

  const assoc = analyzeFloatRepresentation('associativity');
  assert.notEqual(assoc.computedFull, assoc.altComputedFull);
});

test('binary search model verifies correct termination and detects buggy mid update', () => {
  const arr = [3, 8, 14, 19, 25, 31, 42, 56, 68, 74, 89];
  const found = traceBinarySearch(arr, 31, false);
  assert.equal(found.status, 'found');
  assert.equal(found.foundIndex, 5);
  assert.ok(found.steps.every((s) => s.invariantHolds));

  const missing = traceBinarySearch(arr, 50, false);
  assert.equal(missing.status, 'not-found');
  assert.equal(missing.foundIndex, -1);

  const buggy = traceBinarySearch(arr, 89, true);
  assert.equal(buggy.status, 'infinite-loop');
  assert.equal(buggy.foundIndex, -1);
});

test('closure execution model retains parent frame across invocations', () => {
  const counter = traceClosureExecution('counter');
  assert.equal(counter.steps.length, 3);
  assert.equal(counter.steps[2].output, 'b = 12');

  const shadow = traceClosureExecution('shadowing');
  assert.equal(shadow.steps[2].output, 'res = 23');

  const late = traceClosureExecution('late-binding');
  assert.equal(late.steps[1].output, 'out_fixed = [0, 10, 20]');
});

test('recursion tree model contrasts exponential naive calls with O(n) memoized calls', () => {
  const naive = simulateRecursionTree(7, false);
  assert.equal(naive.result, 13);
  assert.equal(naive.totalCalls, 41);
  assert.equal(naive.uniqueSubproblems, 8);
  assert.equal(naive.cacheHits, 0);

  const memo = simulateRecursionTree(7, true);
  assert.equal(memo.result, 13);
  assert.equal(memo.totalCalls, 13);
  assert.equal(memo.cacheHits, 5);
});

test('aliasing model separates direct alias, shallow copy, and deep copy identities', () => {
  const alias = traceAliasingScenario('alias');
  assert.equal(alias.steps[3].sameOuter, true);
  assert.equal(alias.steps[3].sameInner0, true);
  assert.equal(alias.steps[3].aVal, alias.steps[3].bVal);

  const shallow = traceAliasingScenario('shallow');
  assert.equal(shallow.steps[3].sameOuter, false);
  assert.equal(shallow.steps[3].sameInner0, true);
  assert.equal(shallow.steps[2].aVal, '[[10, 20, 99], [30, 40]]');
  assert.equal(shallow.steps[3].aVal, '[[10, 20, 99], [30, 40]]');

  const deep = traceAliasingScenario('deep');
  assert.equal(deep.steps[3].sameOuter, false);
  assert.equal(deep.steps[3].sameInner0, false);
  assert.equal(deep.steps[3].aVal, '[[10, 20], [30, 40]]');
});

test('sorting model produces sorted outputs and quadratic vs n log n comparison counts', () => {
  const revIns = traceSortAlgorithm('insertion', 'reversed');
  assert.deepEqual(revIns.sorted, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(revIns.comparisons, 28);

  const nearIns = traceSortAlgorithm('insertion', 'nearly-sorted');
  assert.deepEqual(nearIns.sorted, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(nearIns.comparisons < 12);

  const revMerge = traceSortAlgorithm('merge', 'reversed');
  assert.deepEqual(revMerge.sorted, [1, 2, 3, 4, 5, 6, 7, 8]);

  const revQuick = traceSortAlgorithm('quick', 'reversed');
  assert.deepEqual(revQuick.sorted, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(revQuick.comparisons, 28);
});

test('graph traversal model distinguishes BFS shortest hops from DFS depth', () => {
  const bfs = traceGraphTraversal('bfs', 'A');
  assert.equal(bfs.dist.G, 2);
  assert.equal(bfs.parent.G, 'F');

  const dfs = traceGraphTraversal('dfs', 'A');
  assert.equal(dfs.dist.G, 5);
  assert.deepEqual(dfs.visitedOrder, ['A', 'B', 'C', 'D', 'E', 'G', 'F']);
});

test('AST evaluator parses precedence, preserves lexical closure capture, and traps zero division', () => {
  const prec = traceAstEvaluation('precedence');
  assert.equal(prec.finalValue, 17);
  assert.equal(prec.error, null);

  const shadow = traceAstEvaluation('shadowing');
  assert.equal(shadow.finalValue, 16);

  const closure = traceAstEvaluation('closure');
  assert.equal(closure.finalValue, 15);

  const divzero = traceAstEvaluation('divzero');
  assert.match(divzero.error, /division by zero/i);
});
