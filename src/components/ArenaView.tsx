'use client';

import React, { useEffect, useState } from 'react';
import { CODING_CHALLENGES } from '@/data/challenges';
import { runPythonChallenge, PyRunOutput } from '@/lib/pyRunner';
import { runSqlChallenge, SqlRunOutput } from '@/lib/sqlRunner';
import { CodingChallenge, MistakeCategory, SummitState } from '@/types/summit';
import {
  AlertCircle,
  BookmarkPlus,
  CheckCircle2,
  Code2,
  Database,
  Eye,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface Props {
  state: SummitState;
  initialChallengeId?: string;
  onRecordAttempt: (challenge: CodingChallenge, code: string, passed: boolean) => void;
  onAddMistake: (topic: string, category: MistakeCategory, whatFailed: string, fixRule: string) => void;
}

export default function ArenaView({
  state,
  initialChallengeId,
  onRecordAttempt,
  onAddMistake,
}: Props) {
  const [filter, setFilter] = useState<'all' | 'python' | 'sql'>('all');
  const [selectedId, setSelectedId] = useState<string>(initialChallengeId || 'PY-01');
  const [code, setCode] = useState<string>('');
  const [running, setRunning] = useState<boolean>(false);
  const [pyResult, setPyResult] = useState<PyRunOutput | null>(null);
  const [sqlResult, setSqlResult] = useState<SqlRunOutput | null>(null);

  // Struggle gate before showing hint
  const [hypothesis, setHypothesis] = useState<string>('');
  const [hintUnlocked, setHintUnlocked] = useState<boolean>(false);

  // Quick mistake logging drawer
  const [showMistakeForm, setShowMistakeForm] = useState<boolean>(false);
  const [mistakeCat, setMistakeCat] = useState<MistakeCategory>('edge-case');
  const [mistakeRule, setMistakeRule] = useState<string>('');
  const [mistakeSavedToast, setMistakeSavedToast] = useState<boolean>(false);

  useEffect(() => {
    if (initialChallengeId) {
      setSelectedId(initialChallengeId);
    }
  }, [initialChallengeId]);

  const challenge =
    CODING_CHALLENGES.find((c) => c.id === selectedId) || CODING_CHALLENGES[0];

  useEffect(() => {
    const saved = state.challenges[challenge.id]?.lastCode;
    setCode(saved && saved.trim().length > 0 ? saved : challenge.starterCode);
    setPyResult(null);
    setSqlResult(null);
    setHintUnlocked(false);
    setHypothesis('');
    setShowMistakeForm(false);
  }, [challenge.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredList = CODING_CHALLENGES.filter((c) =>
    filter === 'all' ? true : c.lang === filter
  );

  async function handleRun() {
    if (running) return;
    setRunning(true);
    setPyResult(null);
    setSqlResult(null);

    try {
      if (challenge.lang === 'python') {
        const res = await runPythonChallenge(
          code,
          challenge.pythonTests || [],
          Boolean(challenge.requiresNumpy)
        );
        setPyResult(res);
        onRecordAttempt(challenge, code, res.passedAll);
      } else {
        const res = await runSqlChallenge(
          challenge.schemaSql || '',
          code,
          challenge.referenceSql || '',
          challenge.orderedComparison !== false
        );
        setSqlResult(res);
        onRecordAttempt(challenge, code, res.passed);
      }
    } finally {
      setRunning(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.substring(0, start) + '    ' + code.substring(end);
      setCode(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  }

  const srsItem = state.srs[challenge.id];
  const progress = state.challenges[challenge.id];

  return (
    <div className="space-y-5">
      {/* Challenge Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'python', 'sql'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filter === f
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              {f === 'all' ? 'All (18)' : f === 'python' ? 'Python (13)' : 'SQL (5)'}
            </button>
          ))}

          <select
            value={challenge.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-white focus:border-emerald-500 focus:outline-none"
          >
            {filteredList.map((c) => {
              const done = state.challenges[c.id]?.passed;
              return (
                <option key={c.id} value={c.id}>
                  {done ? '✓ ' : '○ '}
                  {c.id} (P{c.phaseId}) — {c.title}
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-slate-300">
            {challenge.difficulty} • {challenge.xp} XP
          </span>
          {srsItem && (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-emerald-300">
              {srsItem.stage === 1
                ? `SRS Day+2 (${srsItem.dueDate})`
                : srsItem.stage === 2
                ? `SRS Day+7 (${srsItem.dueDate})`
                : 'Cold Retained ✓'}
            </span>
          )}
        </div>
      </div>

      {/* Two-Column Arena */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Spec, Constraints, Schema & Socratic Gate */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-emerald-400">
                {challenge.lang === 'python' ? (
                  <Code2 className="h-4 w-4" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                {challenge.id} • Phase 0{challenge.phaseId} • 0% AI Cold Verification
              </span>
              {progress?.passed && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Passed
                </span>
              )}
            </div>

            <h2 className="mt-2 text-lg font-semibold text-white">{challenge.title}</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {challenge.prompt}
            </p>

            <div className="mt-4 space-y-1.5 border-t border-slate-800 pt-3">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Constraints &amp; Edge Cases
              </div>
              <ul className="list-disc space-y-1 pl-4 text-xs text-slate-300">
                {challenge.constraints.map((con, idx) => (
                  <li key={idx}>{con}</li>
                ))}
              </ul>
            </div>

            {challenge.lang === 'sql' && challenge.schemaSql && (
              <details className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3">
                <summary className="cursor-pointer text-xs font-mono text-sky-300">
                  Inspect SQLite Schema &amp; Seed Rows
                </summary>
                <pre className="mt-2 overflow-x-auto text-[11px] leading-relaxed font-mono text-slate-300">
                  {challenge.schemaSql.trim()}
                </pre>
              </details>
            )}
          </div>

          {/* Struggle-Gated Hint Box */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
              {hintUnlocked ? <Eye className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              Struggle-Gated Concept Hint
            </div>

            {!hintUnlocked ? (
              <div className="mt-3 space-y-2.5">
                <p className="text-xs text-slate-400">
                  To unlock the hint, first write your own 1-sentence hypothesis or where your approach failed (minimum 15 chars):
                </p>
                <input
                  type="text"
                  value={hypothesis}
                  onChange={(e) => setHypothesis(e.target.value)}
                  placeholder="e.g. Failing when two students tie or score is 0..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  disabled={hypothesis.trim().length < 15}
                  onClick={() => setHintUnlocked(true)}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 enabled:hover:bg-amber-500/20 disabled:opacity-40"
                >
                  Unlock Hint After Hypothesis
                </button>
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-amber-100/90">
                {challenge.hint}
              </p>
            )}
          </div>
        </div>

        {/* Right: Code Editor + Real Execution Results */}
        <div className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-4 py-2.5">
              <span className="text-xs font-mono text-slate-400">
                {challenge.lang === 'python'
                  ? `arena_${challenge.id.toLowerCase()}.py (Pyodide WebAssembly)`
                  : `arena_${challenge.id.toLowerCase()}.sql (SQLite WebAssembly)`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCode(challenge.starterCode)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  onClick={handleRun}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  {running ? 'Running Real Tests...' : 'Run Cold Tests (⌘/Ctrl+Enter)'}
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              rows={14}
              className="w-full resize-y bg-slate-950 p-4 font-mono text-sm leading-relaxed text-emerald-50 focus:outline-none"
            />
          </div>

          {/* Python Results */}
          {pyResult && (
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {pyResult.passedAll ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                      <Sparkles className="h-4 w-4" />
                      All Visible &amp; Hidden Tests Passed ({pyResult.durationMs} ms) — Scheduled in SRS!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-400">
                      <AlertCircle className="h-4 w-4" />
                      Verification Failed ({pyResult.durationMs} ms)
                    </span>
                  )}
                </div>

                {!pyResult.passedAll && (
                  <button
                    onClick={() => setShowMistakeForm((s) => !s)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    Log to Mistake Vault
                  </button>
                )}
              </div>

              {pyResult.runtimeError && (
                <pre className="overflow-x-auto rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 font-mono text-xs text-rose-200">
                  {pyResult.runtimeError}
                </pre>
              )}

              {pyResult.stdout && (
                <div>
                  <div className="mb-1 text-[11px] font-mono uppercase text-slate-400">
                    Captured stdout
                  </div>
                  <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3 font-mono text-xs text-slate-300">
                    {pyResult.stdout}
                  </pre>
                </div>
              )}

              <div className="space-y-2">
                {pyResult.results.map((r, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border p-3 text-xs ${
                      r.passed
                        ? 'border-emerald-500/30 bg-emerald-950/15 text-emerald-200'
                        : 'border-rose-500/30 bg-rose-950/20 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span>
                        {r.passed ? '✓' : '✗'} {r.name}
                      </span>
                      <span className="font-mono text-[11px] opacity-75">
                        {r.hidden ? 'Hidden Edge Case' : 'Visible Test'}
                      </span>
                    </div>
                    {!r.passed && (
                      <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-slate-300">
                        {r.error ? (
                          <div className="text-rose-300">{r.error}</div>
                        ) : !r.hidden ? (
                          <>
                            <div>Expected: {r.expected}</div>
                            <div>Actual:   {r.actual}</div>
                          </>
                        ) : (
                          <div>Hidden edge-case assertion failed — inspect empty, tie, negative, or boundary inputs.</div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SQL Results */}
          {sqlResult && (
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                    sqlResult.passed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {sqlResult.passed ? (
                    <Sparkles className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {sqlResult.feedback} ({sqlResult.durationMs} ms)
                </span>
                {!sqlResult.passed && (
                  <button
                    onClick={() => setShowMistakeForm((s) => !s)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    Log to Mistake Vault
                  </button>
                )}
              </div>

              {sqlResult.error && (
                <pre className="overflow-x-auto rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 font-mono text-xs text-rose-200">
                  {sqlResult.error}
                </pre>
              )}

              {sqlResult.userTable && sqlResult.userTable.columns.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-slate-800 bg-slate-900 text-slate-300">
                      <tr>
                        {sqlResult.userTable.columns.map((col, idx) => (
                          <th key={idx} className="px-3 py-2">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-slate-200">
                      {sqlResult.userTable.values.slice(0, 15).map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-1.5">
                              {cell === null ? (
                                <span className="text-slate-500">NULL</span>
                              ) : (
                                String(cell)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Quick Mistake Vault Form */}
          {showMistakeForm && (
            <div className="rounded-2xl border border-amber-500/30 bg-slate-900 p-4 space-y-3">
              <div className="text-xs font-mono uppercase text-amber-300">
                Classify Failure Into Mistake Vault
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={mistakeCat}
                  onChange={(e) => setMistakeCat(e.target.value as MistakeCategory)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                >
                  <option value="edge-case">Missed Edge Case (0 / None / Tie / Empty)</option>
                  <option value="concept-gap">Core Concept Gap</option>
                  <option value="planning-skip">Coded Before Writing Paper Invariant</option>
                  <option value="syntax-memory">Python / SQL Syntax Slip</option>
                  <option value="ai-crutch">Urge to Reach for AI Prematurely</option>
                </select>
                <input
                  type="text"
                  value={mistakeRule}
                  onChange={(e) => setMistakeRule(e.target.value)}
                  placeholder="Write your 1-line prevention rule..."
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  disabled={mistakeRule.trim().length < 6}
                  onClick={() => {
                    onAddMistake(
                      `${challenge.id}: ${challenge.title}`,
                      mistakeCat,
                      pyResult?.runtimeError || sqlResult?.feedback || 'Failed Arena test case',
                      mistakeRule.trim()
                    );
                    setMistakeRule('');
                    setShowMistakeForm(false);
                    setMistakeSavedToast(true);
                    window.setTimeout(() => setMistakeSavedToast(false), 2500);
                  }}
                  className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-40"
                >
                  Save Mistake &amp; Queue Retest
                </button>
              </div>
            </div>
          )}

          {mistakeSavedToast && (
            <div className="text-xs font-medium text-emerald-400">
              ✓ Logged to Mistake Vault and queued for cold recall.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
