import { useMemo, useState } from 'react';
import InteractivePlayground from '../InteractivePlayground';
import { GRAPH_ADJ, GRAPH_COORDS, traceGraphTraversal } from './programmingCsModels.mjs';

const EDGES: Array<[string, string]> = [
  ['A', 'B'],
  ['B', 'C'],
  ['C', 'D'],
  ['D', 'E'],
  ['E', 'G'],
  ['A', 'F'],
  ['F', 'G'],
];

function GraphView({ algorithm, startNode, stepIdx }: { algorithm: string; startNode: string; stepIdx: number }) {
  const trace = traceGraphTraversal(algorithm, startNode);
  const clamped = Math.min(stepIdx, trace.steps.length - 1);
  const snap = trace.steps[clamped];

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
      <div className="rounded-xl border border-light-border bg-light-bg/60 p-3 dark:border-dark-border dark:bg-dark-bg/40">
        <svg viewBox="0 0 430 215" className="h-auto w-full" role="img" aria-label={`Graph traversal state for ${algorithm.toUpperCase()} from ${startNode}`}>
          {EDGES.map(([u, v]) => {
            const p1 = GRAPH_COORDS[u as keyof typeof GRAPH_COORDS];
            const p2 = GRAPH_COORDS[v as keyof typeof GRAPH_COORDS];
            const isTreeEdge = snap.parent[v] === u || snap.parent[u] === v;
            return (
              <line
                key={`${u}-${v}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isTreeEdge ? '#2563eb' : 'currentColor'}
                strokeWidth={isTreeEdge ? 3 : 1.5}
                strokeOpacity={isTreeEdge ? 0.95 : 0.35}
              />
            );
          })}

          {Object.entries(GRAPH_COORDS).map(([node, pos]) => {
            const isCurrent = snap.current === node;
            const isVisited = snap.visited.includes(node);
            const inFrontier = snap.frontier.includes(node);
            const circleFill = isCurrent
              ? '#2563eb'
              : isVisited
              ? '#059669'
              : inFrontier
              ? '#d97706'
              : '#334155';
            const dVal = snap.dist[node];
            return (
              <g key={node}>
                <circle cx={pos.x} cy={pos.y} r={19} fill={circleFill} stroke="#ffffff" strokeWidth={2} />
                <text x={pos.x} y={pos.y + 4} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#ffffff">
                  {node}
                </text>
                {dVal !== undefined && (
                  <text x={pos.x} y={pos.y - 24} textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">
                    d={dVal}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-2 text-xs">
        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">
            {algorithm === 'bfs' ? 'FIFO Queue' : 'LIFO Stack'} frontier
          </div>
          <div className="mt-1 font-mono font-bold text-light-text dark:text-dark-text">
            [{snap.frontier.join(', ')}]
          </div>
        </div>

        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">Visited order</div>
          <div className="mt-1 font-mono font-bold text-light-text dark:text-dark-text">
            {snap.visited.length ? snap.visited.join(' -> ') : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-light-border p-3 dark:border-dark-border">
          <div className="font-bold text-light-muted dark:text-dark-muted">Shortest vs tree depth</div>
          <div className="mt-1 text-light-text dark:text-dark-text">
            From A, vertex G is 2 hops away via A-F-G; DFS commits down A-B-C-D-E-G at depth 5.
          </div>
        </div>

        <p className="mb-0 text-xs leading-relaxed text-light-muted dark:text-dark-muted">{snap.note}</p>
      </div>
    </div>
  );
}

export default function GraphTraversalPlayground() {
  const [algorithm, setAlgorithm] = useState('bfs');
  const [startNode, setStartNode] = useState('A');
  const [stepIdx, setStepIdx] = useState(99);

  const trace = useMemo(() => traceGraphTraversal(algorithm, startNode), [algorithm, startNode]);
  const clamped = Math.min(stepIdx, trace.steps.length - 1);

  return (
    <InteractivePlayground
      title="Contrast BFS shortest-hop layers with DFS branch commitment"
      description="Step through Breadth-First Search and Depth-First Search on an unweighted 7-vertex graph to inspect frontier ordering, discovery trees, and why DFS tree depth does not measure shortest paths."
      status={`${algorithm.toUpperCase()} from ${startNode} · visited ${trace.visitedOrder.join('-')}`}
      onReset={() => {
        setAlgorithm('bfs');
        setStartNode('A');
        setStepIdx(99);
      }}
      staticContent={<GraphView algorithm="dfs" startNode="A" stepIdx={99} />}
      staticCaption="Static state: DFS from A visits A -> B -> C -> D -> E -> G -> F, assigning tree depth 5 to G even though the unweighted shortest path A -> F -> G has length 2."
    >
      <div className="interactive-playground-controls mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-light-border bg-light-bg/60 p-4 dark:border-dark-border dark:bg-dark-bg/40">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Traversal strategy">
          <button
            type="button"
            onClick={() => {
              setAlgorithm('bfs');
              setStepIdx(99);
            }}
            aria-pressed={algorithm === 'bfs'}
            className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${
              algorithm === 'bfs'
                ? 'border-primary bg-primary text-white'
                : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
            }`}
          >
            BFS (Queue)
          </button>
          <button
            type="button"
            onClick={() => {
              setAlgorithm('dfs');
              setStepIdx(99);
            }}
            aria-pressed={algorithm === 'dfs'}
            className={`min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${
              algorithm === 'dfs'
                ? 'border-primary bg-primary text-white'
                : 'border-light-border bg-white text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text'
            }`}
          >
            DFS (Stack)
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-light-text dark:text-dark-text">
          Start vertex
          <select
            aria-label="Start vertex"
            value={startNode}
            onChange={(e) => {
              setStartNode(e.target.value);
              setStepIdx(99);
            }}
            className="min-h-11 rounded-lg border border-light-border bg-white px-2 text-xs font-bold text-light-text dark:border-dark-border dark:bg-dark-surface dark:text-dark-text"
          >
            {Object.keys(GRAPH_ADJ).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs font-bold text-light-text dark:text-dark-text">
          Step {clamped} / {trace.steps.length - 1}
          <input
            aria-label="Traversal step"
            type="range"
            min={0}
            max={trace.steps.length - 1}
            value={clamped}
            onChange={(e) => setStepIdx(Number(e.target.value))}
          />
        </label>
      </div>

      <GraphView algorithm={algorithm} startNode={startNode} stepIdx={clamped} />

      <p className="mb-0 mt-4 text-xs leading-relaxed text-light-muted dark:text-dark-muted">
        Model scope: unweighted undirected graph with alphabetical adjacency lists; weighted shortest paths require Dijkstra or Bellman-Ford relaxation.
      </p>
    </InteractivePlayground>
  );
}
