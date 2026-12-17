import { CodingChallenge } from '@/types/summit';

export const CODING_CHALLENGES: CodingChallenge[] = [
  {
    id: 'PY-01',
    phaseId: 0,
    lang: 'python',
    title: 'Joint Toppers & Zero-Score Trap',
    difficulty: 'Foundation',
    xp: 40,
    prompt:
      'Given a dictionary mapping each student name to a list of exam scores (integers 0..100 or None for skipped tests), return a sorted list of all student names tied for the highest average across their valid (non-None) scores. Remember: 0 is a valid score and must count in the average! Ignore students with no valid scores.',
    constraints: [
      'Return [] if the dictionary is empty or no student has any non-None score.',
      'Compare averages with 1e-9 float tolerance so floating-point rounding never drops a tied student.',
      '0% AI: Trace empty input, single 0-score student, and a 3-way tie by hand first.',
    ],
    starterCode: `def joint_toppers(scores_by_student: dict) -> list[str]:
    # Write your unaided solution here
    pass
`,
    hint: 'Filter scores using `s is not None` (never `if s:`, which wrongly drops 0). Compute `avg = sum(valid) / len(valid)`, find `best = max(avgs.values())`, and keep every student where `abs(avg - best) <= 1e-9`.',
    pythonTests: [
      {
        name: 'Two-way tie with None ignored',
        callCode: 'joint_toppers({"Aman": [80, 90], "Riya": [85, 85], "Kabir": [70, None]})',
        expectedJson: '["Aman", "Riya"]',
      },
      {
        name: 'Zero is a valid score (not falsy None)',
        callCode: 'joint_toppers({"Solo": [0, None]})',
        expectedJson: '["Solo"]',
      },
      {
        name: 'Empty class returns empty list',
        callCode: 'joint_toppers({})',
        expectedJson: '[]',
      },
      {
        name: 'Hidden: All None scores ignored cleanly',
        callCode: 'joint_toppers({"Ghost": [None, None], "Peer": []})',
        expectedJson: '[]',
        hidden: true,
      },
      {
        name: 'Hidden: Three-way tie returned in alphabetical order',
        callCode: 'joint_toppers({"Zoya": [10, 20, 30], "Dev": [20, None], "Aarav": [0, 40]})',
        expectedJson: '["Aarav", "Dev", "Zoya"]',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-02',
    phaseId: 0,
    lang: 'python',
    title: 'Case-Insensitive Word Frequency & Tie-Break',
    difficulty: 'Foundation',
    xp: 40,
    prompt:
      'Extract all alphanumeric words (a-z, 0-9) case-insensitively from `text`, count their frequencies, and return the top `k` words as `[word, count]` pairs sorted by highest count first, breaking ties alphabetically (`a` before `b`).',
    constraints: [
      'Punctuation and repeated whitespace separate words (e.g., "AI, ai!" -> "ai" twice).',
      'If k <= 0 or text has no alphanumeric words, return [].',
    ],
    starterCode: `def top_k_words(text: str, k: int) -> list:
    # Return [[word, count], ...]
    pass
`,
    hint: 'Scan characters (or `re.findall(r"[a-z0-9]+", text.lower())`), build a frequency dictionary, then sort items with `key=lambda item: (-item[1], item[0])` and slice `[:k]`.',
    pythonTests: [
      {
        name: 'Punctuation and case normalization',
        callCode: 'top_k_words("AI, ai! Systems... systems? Python.", 2)',
        expectedJson: '[["ai", 2], ["systems", 2]]',
      },
      {
        name: 'Alphabetical tie-breaking',
        callCode: 'top_k_words("tie beta alpha", 2)',
        expectedJson: '[["alpha", 1], ["beta", 1]]',
      },
      {
        name: 'Punctuation-only input',
        callCode: 'top_k_words("   !!! --- ???  ", 3)',
        expectedJson: '[]',
      },
      {
        name: 'Hidden: k larger than vocabulary & k=0 check',
        callCode: '[top_k_words("Data data DATA sql Sql code", 5), top_k_words("hello", 0)]',
        expectedJson: '[[["data", 3], ["sql", 2], ["code", 1]], []]',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-03',
    phaseId: 0,
    lang: 'python',
    title: 'Second-Largest Distinct Value',
    difficulty: 'Foundation',
    xp: 35,
    prompt:
      'Return the second-largest distinct number in `nums` (which may contain negative integers and duplicates). If fewer than two distinct values exist, return `None`.',
    constraints: [
      'Do not mutate the caller input list.',
      'Must work with all-negative numbers and repeated maximums.',
    ],
    starterCode: `def second_largest_distinct(nums: list[int]):
    pass
`,
    hint: 'Track `first` and `second` in one O(n) pass (or deduplicate into a set of size >= 2). Watch out when the maximum appears twice!',
    pythonTests: [
      {
        name: 'Repeated maximum',
        callCode: 'second_largest_distinct([10, 20, 20, 8])',
        expectedJson: '10',
      },
      {
        name: 'All negative integers',
        callCode: 'second_largest_distinct([-5, -2, -2, -9])',
        expectedJson: '-5',
      },
      {
        name: 'Single distinct value returns None',
        callCode: 'second_largest_distinct([7, 7, 7])',
        expectedJson: 'null',
      },
      {
        name: 'Hidden: Empty, singleton, and zero vs negative',
        callCode: '[second_largest_distinct([]), second_largest_distinct([42]), second_largest_distinct([0, -1])]',
        expectedJson: '[null, null, -1]',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-04',
    phaseId: 0,
    lang: 'python',
    title: 'CSV Score Validator & Order-Preserving Deduplicator',
    difficulty: 'Foundation',
    xp: 45,
    prompt:
      'Given `rows` as `[student_id, raw_score_str]` pairs from a raw CSV export, parse `raw_score_str` into an integer in `0..100`. Keep the first occurrence of each exact `(student_id, score)` pair in original order, skip exact duplicates, and log 0-based row indices of invalid rows (non-integers or outside 0..100) without crashing.',
    constraints: [
      'Return `{"valid": [[student_id, int_score], ...], "rejected_indices": [i, ...]}`.',
      'The same student with two DIFFERENT valid scores is NOT a duplicate and both rows stay.',
    ],
    starterCode: `def validate_score_rows(rows: list[list[str]]) -> dict:
    pass
`,
    hint: 'Use `try: score = int(raw.strip())` inside `enumerate(rows)`. Check `0 <= score <= 100`. Track seen `(student_id, score)` tuples in a `set`.',
    pythonTests: [
      {
        name: 'Dedup exact pair and flag non-numeric + out-of-range',
        callCode: 'validate_score_rows([["S1", "85"], ["S1", "85"], ["S2", "0"], ["S3", "absent"], ["S4", "105"]])',
        expectedJson: '{"valid": [["S1", 85], ["S2", 0]], "rejected_indices": [3, 4]}',
      },
      {
        name: 'Hidden: Same student different valid scores + negative score',
        callCode: 'validate_score_rows([["A", "-5"], ["B", "100"], ["B", "90"], ["B", "100"]])',
        expectedJson: '{"valid": [["B", 100], ["B", 90]], "rejected_indices": [0]}',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-05',
    phaseId: 1,
    lang: 'python',
    title: 'Mock-Test Reconciliation Engine (Conflict Safe)',
    difficulty: 'Core',
    xp: 55,
    prompt:
      'Given `records` of `{"attempt": str, "question": str, "topic": str, "correct": any}`, build a verified topic report:\n1. Ignore rows where `correct` is not integer `0` or `1` (exclude booleans!).\n2. Deduplicate identical valid `(attempt, question)` rows.\n3. If two valid rows share `(attempt, question)` with DIFFERENT `correct` values (0 vs 1), exclude that `(attempt, question)` completely from topic counts and add `"attempt:question"` to a sorted `"conflicts"` list.\n4. For every topic present anywhere in `records`, report `round(correct_sum / valid_count, 4)` or `"insufficient data"` if `valid_count == 0`.',
    constraints: [
      'Return `{"topics": {topic: float | "insufficient data"}, "conflicts": [...]}`.',
    ],
    starterCode: `def reconcile_mock_report(records: list[dict]) -> dict:
    pass
`,
    hint: 'First collect all topic names. Group valid `{0, 1}` values (checking `not isinstance(v, bool) and v in (0, 1)`) into a `dict[(attempt, question)] -> set` plus topic. Keys with `len(values_set) > 1` are conflicts; keys with `len == 1` contribute to their topic.',
    pythonTests: [
      {
        name: '8-row reference dataset reconciliation',
        callCode: `reconcile_mock_report([
          {"attempt":"A01","question":"Q1","topic":"Ratio","correct":1},
          {"attempt":"A01","question":"Q2","topic":"Algebra","correct":0},
          {"attempt":"A01","question":"Q2","topic":"Algebra","correct":0},
          {"attempt":"A02","question":"Q1","topic":"Ratio","correct":0},
          {"attempt":"A02","question":"Q2","topic":"Algebra","correct":0},
          {"attempt":"A03","question":"Q1","topic":"Ratio","correct":1},
          {"attempt":"A03","question":"Q2","topic":"Algebra","correct":None},
          {"attempt":"A04","question":"Q1","topic":"Ratio","correct":2}
        ])`,
        expectedJson: '{"topics": {"Ratio": 0.6667, "Algebra": 0.0}, "conflicts": []}',
      },
      {
        name: 'Conflicting duplicate triggers insufficient data',
        callCode: `reconcile_mock_report([
          {"attempt":"A1","question":"Q1","topic":"Geometry","correct":1},
          {"attempt":"A1","question":"Q1","topic":"Geometry","correct":0}
        ])`,
        expectedJson: '{"topics": {"Geometry": "insufficient data"}, "conflicts": ["A1:Q1"]}',
      },
      {
        name: 'Hidden: Boolean True/False rejected as non-integer marks',
        callCode: `reconcile_mock_report([
          {"attempt":"A9","question":"Q1","topic":"Calculus","correct":True},
          {"attempt":"A9","question":"Q2","topic":"Calculus","correct":1}
        ])`,
        expectedJson: '{"topics": {"Calculus": 1.0}, "conflicts": []}',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-06',
    phaseId: 2,
    lang: 'python',
    title: 'Idempotency Key Payment Guard',
    difficulty: 'Core',
    xp: 60,
    prompt:
      'Simulate an idempotent payment endpoint over `requests` (`[{"key": str, "amount": int}, ...]`).\n- New `key`: charge `amount`, assign sequential ID `"ORD-1"`, `"ORD-2"`, ... and append `{"order_id": id, "status": "CREATED"}`.\n- Existing `key` with SAME `amount`: do NOT charge again; append `{"order_id": existing_id, "status": "REPLAYED"}`.\n- Existing `key` with DIFFERENT `amount`: do NOT charge; append `{"order_id": None, "status": "CONFLICT"}`.\nReturn `{"total_charged": int, "responses": list}`.',
    constraints: [
      'Order counter increments ONLY when a brand-new order is created.',
    ],
    starterCode: `def process_orders(requests: list[dict]) -> dict:
    pass
`,
    hint: 'Store `store[key] = (amount, order_id)`. Compare incoming `amount` against stored `amount` whenever `key in store`.',
    pythonTests: [
      {
        name: 'Retry replay vs parameter mismatch conflict',
        callCode: `process_orders([
          {"key": "k1", "amount": 500},
          {"key": "k1", "amount": 500},
          {"key": "k1", "amount": 900},
          {"key": "k2", "amount": 300}
        ])`,
        expectedJson:
          '{"total_charged": 800, "responses": [{"order_id": "ORD-1", "status": "CREATED"}, {"order_id": "ORD-1", "status": "REPLAYED"}, {"order_id": null, "status": "CONFLICT"}, {"order_id": "ORD-2", "status": "CREATED"}]}',
      },
      {
        name: 'Hidden: Empty batch',
        callCode: 'process_orders([])',
        expectedJson: '{"total_charged": 0, "responses": []}',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-07',
    phaseId: 3,
    lang: 'python',
    title: 'O(n) Fixed-Window Maximum Sum',
    difficulty: 'Core',
    xp: 60,
    prompt:
      'Return the maximum sum of any contiguous subarray of length `k` in `nums`. Return `None` if `k <= 0` or `k > len(nums)`. Must run in O(n) time — a large 20,001-element test is included!',
    constraints: [
      'Time complexity: O(n), Extra space: O(1).',
      'Recomputing `sum(nums[i:i+k])` at every step is O(n*k) and will be slow.',
    ],
    starterCode: `def max_window_sum(nums: list[int], k: int):
    pass
`,
    hint: 'Compute `window = sum(nums[:k])`, set `best = window`, then slide `i` from `k` to `len(nums) - 1` doing `window += nums[i] - nums[i - k]`.',
    pythonTests: [
      {
        name: 'Mixed positives and negatives',
        callCode: 'max_window_sum([4, -1, 2, 1, -5, 4], 3)',
        expectedJson: '5',
      },
      {
        name: 'Invalid window sizes return None',
        callCode: '[max_window_sum([1, 2], 3), max_window_sum([1, 2], 0)]',
        expectedJson: '[null, null]',
      },
      {
        name: 'Hidden: All negatives + 20,001-element O(n) stress test',
        callCode: '[max_window_sum([-8, -3, -5, -2], 2), max_window_sum([1, 2] * 10000 + [10], 5000)]',
        expectedJson: '[-7, 7509]',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-08',
    phaseId: 3,
    lang: 'python',
    title: 'Prerequisite Graph Cycle Detector',
    difficulty: 'Interview',
    xp: 70,
    prompt:
      'Given `num_courses` (`0..num_courses-1`) and directed prerequisite pairs `[u, v]` meaning `u -> v`, return `True` if there is any circular dependency, otherwise `False`.',
    constraints: [
      'Graph may be disconnected.',
      'Time complexity: O(V + E) via 3-color DFS or Kahn topological indegree queue.',
    ],
    starterCode: `def has_prerequisite_cycle(num_courses: int, edges: list[list[int]]) -> bool:
    pass
`,
    hint: 'Use 3 visit states (`0 = unvisited`, `1 = visiting in current DFS stack`, `2 = finished`) or Kahn BFS indegree count (`processed < num_courses` means cycle!).',
    pythonTests: [
      {
        name: 'Valid linear DAG',
        callCode: 'has_prerequisite_cycle(4, [[0, 1], [1, 2], [2, 3]])',
        expectedJson: 'false',
      },
      {
        name: 'Simple 3-node cycle',
        callCode: 'has_prerequisite_cycle(3, [[0, 1], [1, 2], [2, 0]])',
        expectedJson: 'true',
      },
      {
        name: 'Hidden: Disconnected component cycle + diamond DAG',
        callCode: '[has_prerequisite_cycle(5, [[0, 1], [2, 3], [3, 4], [4, 2]]), has_prerequisite_cycle(4, [[0, 1], [0, 2], [1, 3], [2, 3]])]',
        expectedJson: '[true, false]',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-09',
    phaseId: 3,
    lang: 'python',
    title: 'Binary Search Lower Bound (First >= Target)',
    difficulty: 'Core',
    xp: 55,
    prompt:
      'Given a sorted ascending list `sorted_latencies` (may contain duplicates) and `target`, return the smallest index `i` where `sorted_latencies[i] >= target` in O(log n) time, or `-1` if no such element exists.',
    constraints: [
      'Do not use linear scan `index()` or `for`. Write explicit `lo, hi` invariants.',
    ],
    starterCode: `def first_at_least(sorted_latencies: list[int], target: int) -> int:
    pass
`,
    hint: 'Maintain `ans = -1`, `lo = 0`, `hi = len(arr) - 1`. When `arr[mid] >= target`, record `ans = mid` and search left (`hi = mid - 1`); otherwise search right (`lo = mid + 1`).',
    pythonTests: [
      {
        name: 'Finds leftmost duplicate',
        callCode: 'first_at_least([10, 20, 20, 20, 35], 20)',
        expectedJson: '1',
      },
      {
        name: 'Between elements vs above maximum',
        callCode: '[first_at_least([10, 20, 35], 25), first_at_least([10, 20, 35], 50)]',
        expectedJson: '[2, -1]',
      },
      {
        name: 'Hidden: Empty list and target smaller than minimum',
        callCode: '[first_at_least([], 5), first_at_least([15, 25], 3)]',
        expectedJson: '[-1, 0]',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-10',
    phaseId: 4,
    lang: 'python',
    title: 'Grouped Train/Test Leakage & Threshold Metrics',
    difficulty: 'Core',
    xp: 65,
    prompt:
      'Given `train_rows` and `test_rows` (`[{"student_id": str, "y_true": 0|1, "y_prob": float}, ...]`), detect any `student_id` present in BOTH splits (sorted list `leaked_students`), and compute `precision` and `recall` on `test_rows` using threshold `y_prob >= 0.5` (return `0.0` if denominator is 0; round to 4 decimals).',
    constraints: [
      'Return `{"leaked_students": [...], "precision": float, "recall": float}`.',
    ],
    starterCode: `def audit_student_split(train_rows: list[dict], test_rows: list[dict]) -> dict:
    pass
`,
    hint: 'Intersect `{r["student_id"] for r in train_rows}` with test IDs. Count `tp`, `fp`, `fn` on `test_rows` where `pred = 1 if r["y_prob"] >= 0.5 else 0`.',
    pythonTests: [
      {
        name: 'Detects leaked student S2 and scores precision/recall',
        callCode: `audit_student_split(
          [{"student_id":"S1","y_true":1,"y_prob":0.9},{"student_id":"S2","y_true":0,"y_prob":0.2}],
          [{"student_id":"S2","y_true":1,"y_prob":0.7},{"student_id":"S3","y_true":0,"y_prob":0.6},{"student_id":"S4","y_true":1,"y_prob":0.3}]
        )`,
        expectedJson: '{"leaked_students": ["S2"], "precision": 0.5, "recall": 0.5}',
      },
      {
        name: 'Hidden: Clean split with zero positive predictions',
        callCode: `audit_student_split(
          [{"student_id":"S1","y_true":0,"y_prob":0.1}],
          [{"student_id":"S9","y_true":1,"y_prob":0.2}]
        )`,
        expectedJson: '{"leaked_students": [], "precision": 0.0, "recall": 0.0}',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-11',
    phaseId: 4,
    lang: 'python',
    title: 'Vectorized Linear Regression Gradient Step (NumPy)',
    difficulty: 'Interview',
    xp: 70,
    requiresNumpy: true,
    prompt:
      'Using NumPy (no Python loops!), compute one batch gradient descent step for linear regression `y_hat = X @ w + b` with Mean Squared Error `L = mean((y_hat - y)**2)`. Return `{"loss": float, "w": updated_w_list, "b": float}`.',
    constraints: [
      'Gradient of MSE `(1/N) * sum((y_hat - y)**2)` w.r.t. `w` is `(2/N) * X.T @ (y_hat - y)`, and w.r.t. `b` is `(2/N) * sum(y_hat - y)`.',
    ],
    starterCode: `import numpy as np

def linear_regression_step(X, y, w, b: float, lr: float) -> dict:
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    w = np.asarray(w, dtype=float)
    # Compute loss, dw, db, and updated w, b
    pass
`,
    hint: '`err = (X @ w + b) - y`, `loss = np.mean(err ** 2)`, `dw = (2.0 / len(y)) * (X.T @ err)`, `db = (2.0 / len(y)) * np.sum(err)`.',
    pythonTests: [
      {
        name: 'Single-feature gradient step matches analytical values',
        callCode: 'linear_regression_step([[1.0], [2.0]], [3.0, 5.0], [0.0], 0.0, 0.1)',
        expectedJson: '{"loss": 17.0, "w": [1.3], "b": 0.8}',
      },
      {
        name: 'Hidden: Zero gradient at exact optimum y = 2x + 1',
        callCode: 'linear_regression_step([[1.0], [3.0]], [3.0, 7.0], [2.0], 1.0, 0.05)',
        expectedJson: '{"loss": 0.0, "w": [2.0], "b": 1.0}',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-12',
    phaseId: 5,
    lang: 'python',
    title: 'RAG Recall@k & Grounded Abstention Evaluator',
    difficulty: 'Interview',
    xp: 75,
    prompt:
      'Build an evaluation harness over `cases` (`[{"gold_doc": str | None, "retrieved": list[str], "cited_docs": list[str], "abstained": bool}, ...]`) at top-`k`:\n1. `recall_at_k`: Across answerable cases (`gold_doc is not None`), fraction where `gold_doc in retrieved[:k]` (`0.0` if none).\n2. `grounded_rate`: Across ALL cases, fraction of responses that are truthfully grounded:\n   - If `abstained == True`: valid ONLY when `cited_docs` is empty AND (`gold_doc is None` OR `gold_doc not in retrieved[:k]`).\n   - If `abstained == False`: valid ONLY when `gold_doc is not None`, `cited_docs` is non-empty, every cited doc is inside `retrieved[:k]`, AND `gold_doc in cited_docs`.\nRound both metrics to 4 decimals.',
    constraints: [
      'Return `{"recall_at_k": float, "grounded_rate": float}`.',
    ],
    starterCode: `def evaluate_rag_run(cases: list[dict], k: int) -> dict:
    pass
`,
    hint: 'Slice `top_docs = set(case["retrieved"][:k])` once per case. Check abstention vs non-abstention rules explicitly so hallucinated citations outside `top_docs` fail groundedness.',
    pythonTests: [
      {
        name: 'Mixed hit, out-of-window hallucinated citation, and valid abstention',
        callCode: `evaluate_rag_run([
          {"gold_doc": "D1", "retrieved": ["D3", "D1", "D4"], "cited_docs": ["D1"], "abstained": False},
          {"gold_doc": "D2", "retrieved": ["D3", "D4", "D2"], "cited_docs": ["D2"], "abstained": False},
          {"gold_doc": None, "retrieved": ["D1", "D3"], "cited_docs": [], "abstained": True}
        ], 2)`,
        expectedJson: '{"recall_at_k": 0.5, "grounded_rate": 0.6667}',
      },
      {
        name: 'Hidden: Lazy abstention when gold doc WAS retrieved is penalized',
        callCode: `evaluate_rag_run([
          {"gold_doc": "D1", "retrieved": ["D1"], "cited_docs": [], "abstained": True},
          {"gold_doc": None, "retrieved": ["D1"], "cited_docs": ["D1"], "abstained": False}
        ], 1)`,
        expectedJson: '{"recall_at_k": 1.0, "grounded_rate": 0.0}',
        hidden: true,
      },
    ],
  },
  {
    id: 'PY-13',
    phaseId: 5,
    lang: 'python',
    title: 'Bounded Agent Retry & Human-Approval Gate',
    difficulty: 'Interview',
    xp: 75,
    prompt:
      'Execute an agent workflow `steps` (`[{"tool": str, "risk": "low"|"high", "outcomes": list[str]}, ...]`) with `max_retries` per step:\n- If `risk == "high"`, pause BEFORE calling the tool and return `{"status": "AWAITING_APPROVAL", "completed": completed, "total_calls": total_calls}`.\n- Otherwise consume outcomes one by one (up to `1 + max_retries` calls for that step):\n  - `"OK"` -> step complete, move to next step.\n  - `"TIMEOUT"` -> retry if retries remain; else return `"RETRY_EXHAUSTED"`.\n  - `"FATAL_VALIDATION"` -> stop immediately without retrying and return `"FATAL_ERROR"`.\n- If all steps succeed, return `"COMPLETED"`.',
    constraints: [
      'Always return `{"status": str, "completed": int, "total_calls": int}`.',
    ],
    starterCode: `def run_bounded_agent(steps: list[dict], max_retries: int) -> dict:
    pass
`,
    hint: 'Check `step["risk"] == "high"` before the attempt loop. Inside the loop `for attempt in range(max_retries + 1):`, increment `total_calls`, inspect `step["outcomes"][attempt]`, and branch on OK / FATAL_VALIDATION / TIMEOUT.',
    pythonTests: [
      {
        name: 'Recovers from timeout then halts on high-risk tool',
        callCode: `run_bounded_agent([
          {"tool": "query_db", "risk": "low", "outcomes": ["TIMEOUT", "OK"]},
          {"tool": "drop_table", "risk": "high", "outcomes": ["OK"]}
        ], 2)`,
        expectedJson: '{"status": "AWAITING_APPROVAL", "completed": 1, "total_calls": 2}',
      },
      {
        name: 'Fatal validation stops without burning retries',
        callCode: `run_bounded_agent([
          {"tool": "parse_payload", "risk": "low", "outcomes": ["FATAL_VALIDATION", "OK"]}
        ], 3)`,
        expectedJson: '{"status": "FATAL_ERROR", "completed": 0, "total_calls": 1}',
      },
      {
        name: 'Hidden: Retry exhaustion vs full completion',
        callCode: `[
          run_bounded_agent([{"tool": "api", "risk": "low", "outcomes": ["TIMEOUT", "TIMEOUT", "OK"]}], 1),
          run_bounded_agent([{"tool": "api", "risk": "low", "outcomes": ["TIMEOUT", "OK"]}], 1)
        ]`,
        expectedJson:
          '[{"status": "RETRY_EXHAUSTED", "completed": 0, "total_calls": 2}, {"status": "COMPLETED", "completed": 1, "total_calls": 2}]',
        hidden: true,
      },
    ],
  },
  {
    id: 'SQL-01',
    phaseId: 1,
    lang: 'sql',
    title: 'Retain Zero-Attempt Students (LEFT JOIN + COUNT Trap)',
    difficulty: 'Foundation',
    xp: 45,
    prompt:
      'Return every student (`student_id`, `name`, `attempt_count`), including students who have 0 exam attempts. Order by `attempt_count DESC`, then `student_id ASC`.',
    constraints: [
      'Tables: `students(student_id TEXT PRIMARY KEY, name TEXT)` and `attempts(attempt_id TEXT PRIMARY KEY, student_id TEXT, score INTEGER)`.',
      'Watch out: `COUNT(*)` on a LEFT JOIN counts 1 for unmatched rows!',
    ],
    starterCode: `SELECT
  s.student_id,
  s.name,
  COUNT(a.attempt_id) AS attempt_count
FROM students s
-- Complete the join, grouping, and ordering
`,
    hint: 'Use `LEFT JOIN attempts a ON a.student_id = s.student_id`, `GROUP BY s.student_id, s.name`, and `ORDER BY attempt_count DESC, s.student_id ASC`.',
    schemaSql: `
      CREATE TABLE students (student_id TEXT PRIMARY KEY, name TEXT);
      CREATE TABLE attempts (attempt_id TEXT PRIMARY KEY, student_id TEXT, score INTEGER);
      INSERT INTO students VALUES ('S1', 'Aman'), ('S2', 'Bhavna'), ('S3', 'Chirag'), ('S4', 'Diya');
      INSERT INTO attempts VALUES ('A1', 'S1', 80), ('A2', 'S1', 90), ('A3', 'S3', 0);
    `,
    referenceSql: `
      SELECT s.student_id, s.name, COUNT(a.attempt_id) AS attempt_count
      FROM students s
      LEFT JOIN attempts a ON a.student_id = s.student_id
      GROUP BY s.student_id, s.name
      ORDER BY attempt_count DESC, s.student_id ASC;
    `,
    orderedComparison: true,
  },
  {
    id: 'SQL-02',
    phaseId: 1,
    lang: 'sql',
    title: 'Topic Accuracy Filtering (WHERE vs HAVING + NULL Marks)',
    difficulty: 'Core',
    xp: 50,
    prompt:
      'From `responses(attempt_id, topic, is_correct)` where `is_correct` is `1`, `0`, or `NULL` (skipped), compute `topic`, `valid_responses`, and `accuracy_pct` (`ROUND(100.0 * AVG(is_correct), 1)`) ONLY for non-NULL responses, keeping only topics with at least 2 valid responses. Order by `accuracy_pct ASC, topic ASC`.',
    constraints: [
      'A `0` mark must stay in the denominator; `NULL` must be excluded.',
    ],
    starterCode: `SELECT
  topic,
  COUNT(is_correct) AS valid_responses,
  ROUND(100.0 * AVG(is_correct), 1) AS accuracy_pct
FROM responses
-- Filter NULLs, group, enforce >= 2 valid responses, and sort weakest topic first
`,
    hint: 'Filter `WHERE is_correct IS NOT NULL`, `GROUP BY topic`, `HAVING COUNT(is_correct) >= 2`, and `ORDER BY accuracy_pct ASC, topic ASC`.',
    schemaSql: `
      CREATE TABLE responses (attempt_id TEXT, topic TEXT, is_correct INTEGER);
      INSERT INTO responses VALUES
        ('A1', 'Ratio', 1), ('A2', 'Ratio', 0), ('A3', 'Ratio', 1),
        ('A1', 'Algebra', 0), ('A2', 'Algebra', 0), ('A3', 'Algebra', NULL),
        ('A1', 'Vectors', 1), ('A2', 'Vectors', NULL);
    `,
    referenceSql: `
      SELECT
        topic,
        COUNT(is_correct) AS valid_responses,
        ROUND(100.0 * AVG(is_correct), 1) AS accuracy_pct
      FROM responses
      WHERE is_correct IS NOT NULL
      GROUP BY topic
      HAVING COUNT(is_correct) >= 2
      ORDER BY accuracy_pct ASC, topic ASC;
    `,
    orderedComparison: true,
  },
  {
    id: 'SQL-03',
    phaseId: 1,
    lang: 'sql',
    title: 'Subject Leaderboard Without Rank Gaps (DENSE_RANK)',
    difficulty: 'Core',
    xp: 55,
    prompt:
      'For table `exam_results(subject, student_name, marks)`, assign a gapless rank (`rank_pos`) within each `subject` ordered by `marks DESC`. Return `subject, student_name, marks, rank_pos` ordered by `subject ASC, rank_pos ASC, student_name ASC`.',
    constraints: [
      'Tied students share the same rank, and the next rank increments by 1 (no skipped rank numbers).',
    ],
    starterCode: `SELECT
  subject,
  student_name,
  marks,
  -- Add window function here AS rank_pos
FROM exam_results
`,
    hint: 'Use `DENSE_RANK() OVER (PARTITION BY subject ORDER BY marks DESC) AS rank_pos`.',
    schemaSql: `
      CREATE TABLE exam_results (subject TEXT, student_name TEXT, marks INTEGER);
      INSERT INTO exam_results VALUES
        ('DBMS', 'Aman', 92), ('DBMS', 'Riya', 92), ('DBMS', 'Kabir', 85),
        ('MLF', 'Zoya', 95), ('MLF', 'Dev', 88), ('MLF', 'Neha', 88);
    `,
    referenceSql: `
      SELECT
        subject,
        student_name,
        marks,
        DENSE_RANK() OVER (PARTITION BY subject ORDER BY marks DESC) AS rank_pos
      FROM exam_results
      ORDER BY subject ASC, rank_pos ASC, student_name ASC;
    `,
    orderedComparison: true,
  },
  {
    id: 'SQL-04',
    phaseId: 2,
    lang: 'sql',
    title: 'Duplicate Join Inflation Audit',
    difficulty: 'Core',
    xp: 60,
    prompt:
      'Table `invoices(invoice_id, expected_total)` stores the true invoice total, while `payments(payment_id, invoice_id, paid_amount)` sometimes contains duplicate webhook rows! Return `invoice_id, expected_total, recorded_paid, payment_rows` for every invoice where `recorded_paid > expected_total`, ordered by `invoice_id ASC`.',
    constraints: [
      'Use aggregation and HAVING to isolate over-counted invoices.',
    ],
    starterCode: `SELECT
  i.invoice_id,
  i.expected_total,
  SUM(p.paid_amount) AS recorded_paid,
  COUNT(p.payment_id) AS payment_rows
FROM invoices i
JOIN payments p ON p.invoice_id = i.invoice_id
-- Complete grouping, inflation filter, and sort
`,
    hint: '`GROUP BY i.invoice_id, i.expected_total HAVING SUM(p.paid_amount) > i.expected_total ORDER BY i.invoice_id ASC`.',
    schemaSql: `
      CREATE TABLE invoices (invoice_id TEXT PRIMARY KEY, expected_total INTEGER);
      CREATE TABLE payments (payment_id TEXT PRIMARY KEY, invoice_id TEXT, paid_amount INTEGER);
      INSERT INTO invoices VALUES ('INV-1', 1000), ('INV-2', 500), ('INV-3', 750);
      INSERT INTO payments VALUES
        ('P1', 'INV-1', 1000), ('P2', 'INV-1', 1000),
        ('P3', 'INV-2', 500),
        ('P4', 'INV-3', 400), ('P5', 'INV-3', 400);
    `,
    referenceSql: `
      SELECT
        i.invoice_id,
        i.expected_total,
        SUM(p.paid_amount) AS recorded_paid,
        COUNT(p.payment_id) AS payment_rows
      FROM invoices i
      JOIN payments p ON p.invoice_id = i.invoice_id
      GROUP BY i.invoice_id, i.expected_total
      HAVING SUM(p.paid_amount) > i.expected_total
      ORDER BY i.invoice_id ASC;
    `,
    orderedComparison: true,
  },
  {
    id: 'SQL-05',
    phaseId: 7,
    lang: 'sql',
    title: 'First vs. Latest Mock Improvement (CTEs + Window Functions)',
    difficulty: 'Interview',
    xp: 75,
    prompt:
      'From `mock_attempts(student_id, attempt_date, score)`, find every student with AT LEAST 2 attempts and return `student_id, first_score, latest_score, delta` (`latest_score - first_score`), ordered by `delta DESC, student_id ASC`.',
    constraints: [
      '`attempt_date` is ISO `YYYY-MM-DD` and unique per `student_id`.',
      'Students with only 1 attempt must be excluded.',
    ],
    starterCode: `WITH ranked AS (
  SELECT
    student_id,
    score,
    ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY attempt_date ASC) AS rn_asc,
    ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY attempt_date DESC) AS rn_desc,
    COUNT(*) OVER (PARTITION BY student_id) AS total_attempts
  FROM mock_attempts
)
-- Aggregate first_score, latest_score, and delta for total_attempts >= 2
`,
    hint: 'From `ranked WHERE total_attempts >= 2`, group by `student_id` using `MAX(CASE WHEN rn_asc = 1 THEN score END) AS first_score` and `MAX(CASE WHEN rn_desc = 1 THEN score END) AS latest_score`.',
    schemaSql: `
      CREATE TABLE mock_attempts (student_id TEXT, attempt_date TEXT, score INTEGER);
      INSERT INTO mock_attempts VALUES
        ('S1', '2026-12-18', 48), ('S1', '2026-12-28', 65), ('S1', '2027-01-05', 82),
        ('S2', '2026-12-20', 70),
        ('S3', '2026-12-19', 75), ('S3', '2027-01-04', 71),
        ('S4', '2026-12-21', 60), ('S4', '2027-01-06', 78);
    `,
    referenceSql: `
      WITH ranked AS (
        SELECT
          student_id,
          score,
          ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY attempt_date ASC) AS rn_asc,
          ROW_NUMBER() OVER (PARTITION BY student_id ORDER BY attempt_date DESC) AS rn_desc,
          COUNT(*) OVER (PARTITION BY student_id) AS total_attempts
        FROM mock_attempts
      )
      SELECT
        student_id,
        MAX(CASE WHEN rn_asc = 1 THEN score END) AS first_score,
        MAX(CASE WHEN rn_desc = 1 THEN score END) AS latest_score,
        MAX(CASE WHEN rn_desc = 1 THEN score END) - MAX(CASE WHEN rn_asc = 1 THEN score END) AS delta
      FROM ranked
      WHERE total_attempts >= 2
      GROUP BY student_id
      ORDER BY delta DESC, student_id ASC;
    `,
    orderedComparison: true,
  },
];
