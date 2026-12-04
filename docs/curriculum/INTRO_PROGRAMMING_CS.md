# Introduction to Programming & Computer Science curriculum

Status: created 2026-12-01 for the foundational programming and computer science curriculum. This is a design and evidence record, not a claim of accreditation.

## Course thesis and entry contract

Programming and computer science is the discipline of turning an informal problem specification into an exact, composable computational model whose correctness, state transitions, and asymptotic scaling are established by invariant reasoning and empirical verification. Rather than treating a programming language as a catalog of syntax recipes, this course develops a rigorous mental model spanning discrete data representation, environment-frame semantics, structural induction, reference aliasing, abstract data types, recurrence analysis, graph traversal, and metacircular interpretation.

Required preparation is secondary-school algebra (functions, logarithms, exponents, and simple inequalities) and comfort working with a terminal or text editor. No prior programming experience is assumed; all computational mechanisms—from binary representation and loop invariants to recursive-descent parsing—are built from first principles.

## Source-backed crosswalk

The scope was reconstructed against five university curricula and three canonical texts plus the ACM/IEEE-CS/AAAI curricular standard:

- [MIT 6.0001: Introduction to Computer Science and Programming in Python](https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/)
- [UC Berkeley CS 61A / Composing Programs (John DeNero)](https://composingprograms.com/)
- [CMU 15-112: Fundamentals of Programming and Computer Science](https://www.cs.cmu.edu/~112/)
- [Harvard CS50x: Introduction to Computer Science](https://cs50.harvard.edu/x/)
- [University of Cambridge: Foundations of Computer Science (Larry Paulson)](https://www.cl.cam.ac.uk/teaching/0809/FoundsCS/)
- [ACM/IEEE-CS/AAAI Computer Science Curricula 2023 (CS2023)](https://csed.acm.org/) ([DOI: 10.1145/3664191](https://doi.org/10.1145/3664191))
- Harold Abelson & Gerald Jay Sussman, *Structure and Interpretation of Computer Programs* (2nd ed., MIT Press)
- John V. Guttag, *Introduction to Computation and Programming Using Python* (3rd ed., MIT Press, 2021)
- Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest & Clifford Stein, *Introduction to Algorithms* (4th ed., MIT Press)
- [Python 3 Language Reference: Data Model](https://docs.python.org/3/reference/datamodel.html)

| Expected material | LibreUni treatment | Evidence produced |
| --- | --- | --- |
| **Universally expected:** representation, control flow, loop invariants, debugging & contracts | Chapter 1 (`computation-and-representation`, `control-flow-and-loop-invariants`, `debugging-testing-and-contracts`) | IEEE-754 precision analysis, binary search & GCD invariant proofs, property-based & differential test harnesses |
| **Universally expected:** functions, lexical scope, closures, higher-order abstraction, recursion & induction | Chapter 2 (`functions-and-lexical-scope`, `recursion-and-induction`, `procedural-abstraction-lab`) | Environment-frame traces, structural induction proofs, call-tree memoization speedup, higher-order combinator library |
| **Universally expected:** compound data, references, aliasing, ADTs, object-oriented invariants | Chapter 3 (`references-mutability-and-aliasing`, `data-abstraction-and-oop`, `data-structures-foundations-lab`) | Heap-object alias vs shallow vs deep copy traces, representation-invariant enforcement, dynamic array / hash map / linked queue implementations |
| **Universally expected:** asymptotic complexity, recurrences, searching, sorting, lower bounds, trees & graphs | Chapter 4 (`asymptotic-analysis-and-recurrences`, `searching-sorting-and-lower-bounds`, `trees-graphs-and-traversal`) | Master theorem derivations, $\Omega(n \log n)$ comparison lower bound, insertion/merge/quick sort invariants, BFS shortest-path proof & DFS cycle detection |
| **Institution-dependent & advanced extensions:** syntax trees, parsing, metacircular evaluation, modular software architecture | Chapter 5 (`syntax-parsing-and-evaluation`, `modular-design-and-capstone`) + Course Practice (`programming-cs-practice`) | Recursive-descent parser, environment-passing AST evaluator, verified multi-module task-scheduler & expression engine capstone |

### Deliberate LibreUni omissions

- **Digital logic gates, assembly ISAs, pipelining, and cache hierarchies** are deliberately deferred to [Computer Architecture](/courses/computer-architecture) so this course stays focused on software-level semantic models.
- **Kernel privilege transitions, OS scheduling, threads/locks, and virtual memory** are deliberately deferred to [Operating Systems Engineering](/courses/operating-systems).
- **Relational algebra, B+ tree storage engines, SQL query planning, and ACID recovery** are deliberately deferred to [Database Systems](/courses/database-systems).
- **Real analysis, continuous limits, derivatives, and integration** are covered in [Introduction to Calculus](/courses/calculus-intro).
- **Amortized potential-function proofs for advanced trees (red-black/splay), NP-completeness reductions, static Hindley-Milner type inference, and compiler code generation** belong to dedicated upper-division Algorithms, Theory of Computation, and Programming Languages courses outside this introductory 175-hour sequence.

## Representation and authoring-surface audit

Every lesson and lab pairs formal definitions (`<MathStatement>`) and proofs (`<MathProof>`) with executable Python labs (`<CodeRunner>`), targeted completion exercises (`<CodeExercise>` / `<FillInExercise>`), multi-claim misconception checks (`<Quiz>`), trade-off evaluations (`<CaseStudy>`), PlantUML structural/sequence/state diagrams, and eight deterministic interactive playgrounds backed by unit-tested models in `src/components/playgrounds/programmingCsModels.mjs`:

1. `NumericPrecisionPlayground` (`computation-and-representation`) — IEEE-754 double-precision rounding, catastrophic cancellation, and ULP spacing.
2. `LoopInvariantPlayground` (`control-flow-and-loop-invariants`) — binary search loop invariant and variant termination vs off-by-one infinite loop.
3. `EnvironmentFramePlayground` (`functions-and-lexical-scope`) — lexical parent-pointer frame chains, variable shadowing, and closure state capture.
4. `RecursionTreePlayground` (`recursion-and-induction`) — naive exponential call tree vs memoized DAG subproblem reuse.
5. `AliasingMemoryPlayground` (`references-mutability-and-aliasing`) — heap identity and mutation propagation under direct aliasing, shallow slicing, and deep copying.
6. `SortingInvariantPlayground` (`searching-sorting-and-lower-bounds`) — comparison counts, writes, and loop invariants across Insertion Sort, Merge Sort, and Quicksort on structured inputs.
7. `GraphTraversalPlayground` (`trees-graphs-and-traversal`) — BFS FIFO queue shortest-hop optimality vs DFS LIFO stack depth-first discovery.
8. `AstEvaluatorPlayground` (`syntax-parsing-and-evaluation`) — tokenization, recursive-descent AST construction, and environment-passing step evaluation.

Two build-time verified mathematical figures (`fig-asymptotic-growth` and `fig-binary-vs-linear`) supply exact, non-overlapping asymptotic comparison curves with analytic derivatives and crossover assertions.

## Workload calibration

The 25 manifest pages sum to 10,500 planned minutes (175.0 hours), matching `workloadHours: 175` and reference `ects: 7` (25.0 hours per ECTS credit, within the 22–28 calibration band). Every chapter pairs 2–3 core lessons/labs with a dedicated `problems` synthesis set (`m.P`, 10–12 problems) and a hand-condensed `recap` sheet (`m.R`), followed by the algorithmic `<PracticeGenerator>` workshop (`programming-cs-practice`).
