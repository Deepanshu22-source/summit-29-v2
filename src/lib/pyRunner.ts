import { PythonTestCase } from '@/types/summit';

export interface PyTestResult {
  name: string;
  hidden: boolean;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
}

export interface PyRunOutput {
  passedAll: boolean;
  stdout: string;
  results: PyTestResult[];
  runtimeError?: string;
  durationMs: number;
}

const WORKER_SOURCE = `
let pyodideReadyPromise = null;
let numpyLoaded = false;

async function ensurePyodide(needsNumpy) {
  if (!pyodideReadyPromise) {
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    pyodideReadyPromise = self.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
    });
  }
  const pyodide = await pyodideReadyPromise;
  if (needsNumpy && !numpyLoaded) {
    await pyodide.loadPackage(['numpy']);
    numpyLoaded = true;
  }
  return pyodide;
}

self.onmessage = async (event) => {
  const { id, code, tests, requiresNumpy } = event.data;
  const t0 = performance.now();
  try {
    const pyodide = await ensurePyodide(Boolean(requiresNumpy));
    pyodide.globals.set('__USER_CODE__', code);
    pyodide.globals.set('__TESTS_JSON__', JSON.stringify(tests));

    const harness = \`
import sys, io, json, math, traceback

def _normalize(val):
    if hasattr(val, 'tolist'):
        val = val.tolist()
    if isinstance(val, float):
        if math.isnan(val) or math.isinf(val):
            return str(val)
        return round(val, 5)
    if isinstance(val, tuple):
        return [_normalize(x) for x in val]
    if isinstance(val, list):
        return [_normalize(x) for x in val]
    if isinstance(val, set):
        return sorted([_normalize(x) for x in val], key=lambda x: json.dumps(x, sort_keys=True))
    if isinstance(val, dict):
        return {str(k): _normalize(v) for k, v in val.items()}
    return val

def _deep_close(a, b, tol=1e-4):
    if type(a) != type(b):
        if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool) and not isinstance(b, bool):
            return abs(float(a) - float(b)) <= tol
        return False
    if isinstance(a, float):
        return abs(a - b) <= tol
    if isinstance(a, list):
        return len(a) == len(b) and all(_deep_close(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, dict):
        return set(a.keys()) == set(b.keys()) and all(_deep_close(a[k], b[k], tol) for k in a)
    return a == b

_buf = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout = _buf
sys.stderr = _buf

_ns = {}
_runtime_err = None
_results = []

try:
    exec(compile(__USER_CODE__, '<arena.py>', 'exec'), _ns)
except Exception:
    _runtime_err = traceback.format_exc(limit=4)

if _runtime_err is None:
    _tests = json.loads(__TESTS_JSON__)
    for _t in _tests:
        try:
            _raw = eval(_t['callCode'], _ns)
            _norm = _normalize(_raw)
            _exp = _normalize(json.loads(_t['expectedJson']))
            _ok = _deep_close(_norm, _exp)
            _results.append({
                'name': _t['name'],
                'hidden': bool(_t.get('hidden', False)),
                'passed': bool(_ok),
                'expected': json.dumps(_exp),
                'actual': json.dumps(_norm)
            })
        except Exception as _e:
            _results.append({
                'name': _t['name'],
                'hidden': bool(_t.get('hidden', False)),
                'passed': False,
                'expected': _t['expectedJson'],
                'actual': 'Error',
                'error': f"{type(_e).__name__}: {_e}"
            })

sys.stdout = _old_out
sys.stderr = _old_err

json.dumps({
    'stdout': _buf.getvalue()[:4000],
    'runtimeError': _runtime_err,
    'results': _results
})
\`;

    const rawJson = await pyodide.runPythonAsync(harness);
    const parsed = JSON.parse(rawJson);
    const passedAll = !parsed.runtimeError && parsed.results.length > 0 && parsed.results.every((r) => r.passed);
    self.postMessage({
      id,
      output: {
        passedAll,
        stdout: parsed.stdout || '',
        results: parsed.results || [],
        runtimeError: parsed.runtimeError || undefined,
        durationMs: Math.round(performance.now() - t0)
      }
    });
  } catch (err) {
    self.postMessage({
      id,
      output: {
        passedAll: false,
        stdout: '',
        results: [],
        runtimeError: err instanceof Error ? err.message : String(err),
        durationMs: Math.round(performance.now() - t0)
      }
    });
  }
};
`;

let sharedWorker: Worker | null = null;
let workerInitializedOnce = false;
let seq = 1;

function getOrCreateWorker(): Worker {
  if (!sharedWorker) {
    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    sharedWorker = new Worker(url);
  }
  return sharedWorker;
}

export function terminatePyWorker() {
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
    workerInitializedOnce = false;
  }
}

export async function runPythonChallenge(
  code: string,
  tests: PythonTestCase[],
  requiresNumpy = false
): Promise<PyRunOutput> {
  const start = performance.now();
  const worker = getOrCreateWorker();
  const runId = seq++;
  // First boot downloads Pyodide (~8-15s on slow networks); subsequent runs get a strict 7s infinite-loop timeout
  const timeoutMs = workerInitializedOnce && !requiresNumpy ? 7000 : 35000;

  return new Promise<PyRunOutput>((resolve) => {
    const timer = window.setTimeout(() => {
      terminatePyWorker();
      resolve({
        passedAll: false,
        stdout: '',
        results: [],
        runtimeError:
          'TimeoutError: Code exceeded time limit (check for an infinite while/for loop or slow network on initial Python runtime load).',
        durationMs: Math.round(performance.now() - start),
      });
    }, timeoutMs);

    const handleMessage = (e: MessageEvent) => {
      if (e.data?.id !== runId) return;
      window.clearTimeout(timer);
      worker.removeEventListener('message', handleMessage);
      workerInitializedOnce = true;
      resolve(e.data.output as PyRunOutput);
    };

    worker.addEventListener('message', handleMessage);
    worker.postMessage({ id: runId, code, tests, requiresNumpy });
  });
}
