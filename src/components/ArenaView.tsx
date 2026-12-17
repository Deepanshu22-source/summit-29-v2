'use client';

import React, { useEffect, useState } from 'react';
import { CODING_CHALLENGES } from '@/data/challenges';
import {
  playClickSfx,
  playDamageSfx,
  playQuestClearSfx,
  spawnPixelConfetti,
} from '@/lib/gameSfx';
import { runPythonChallenge, PyRunOutput } from '@/lib/pyRunner';
import { runSqlChallenge, SqlRunOutput } from '@/lib/sqlRunner';
import { CodingChallenge, MistakeCategory, SummitState } from '@/types/summit';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  Eye,
  Heart,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';

interface Props {
  state: SummitState;
  initialChallengeId?: string;
  onRecordAttempt: (challenge: CodingChallenge, code: string, passed: boolean) => void;
  onAddMistake: (topic: string, category: MistakeCategory, whatFailed: string, fixRule: string) => void;
}

const MONSTER_LORE: Record<string, { monster: string; emoji: string }> = {
  'PY-01': { monster: 'Slime of Falsy Zero', emoji: '🟢' },
  'PY-02': { monster: 'Goblin of Messy Tokens', emoji: '👺' },
  'PY-03': { monster: 'Twin-Headed Gargoyle', emoji: '🗿' },
  'PY-04': { monster: 'Mimic of Corrupted CSVs', emoji: '📦' },
  'PY-05': { monster: 'Wraith of Conflicting Marks', emoji: '👻' },
  'PY-06': { monster: 'Doppelgänger of Double Charges', emoji: '🎭' },
  'PY-07': { monster: 'Centipede of O(n²) Timeout', emoji: '🐛' },
  'PY-08': { monster: 'Ouroboros of Circular Deps', emoji: '🐍' },
  'PY-09': { monster: 'Falcon of Log-Time Bounds', emoji: '🦅' },
  'PY-10': { monster: 'Siren of Data Leakage', emoji: '🧜‍♀️' },
  'PY-11': { monster: 'Titan of Steepest Gradients', emoji: '⚡' },
  'PY-12': { monster: 'Dragon of Phantom Citations', emoji: '🐉' },
  'PY-13': { monster: 'Golem of Runaway Agent Loops', emoji: '🤖' },
  'SQL-01': { monster: 'Phantom of Missing Left Joins', emoji: '🕸️' },
  'SQL-02': { monster: 'Sphinx of WHERE vs HAVING', emoji: '🦁' },
  'SQL-03': { monster: 'Knight of Gapless Ranks', emoji: '🏇' },
  'SQL-04': { monster: 'Hydra of Inflated Invoices', emoji: '🐲' },
  'SQL-05': { monster: 'Chronomancer of Cohort Deltas', emoji: '⏳' },
};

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

  const [hypothesis, setHypothesis] = useState<string>('');
  const [hintUnlocked, setHintUnlocked] = useState<boolean>(false);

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
  const lore = MONSTER_LORE[challenge.id] || { monster: 'Guardian Construct', emoji: '👾' };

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

  // Calculate Monster HP % (100% untouched -> 0% defeated!)
  let monsterHpPct = state.challenges[challenge.id]?.passed ? 0 : 100;
  if (pyResult) {
    const total = pyResult.results.length || 1;
    const passed = pyResult.results.filter((r) => r.passed).length;
    monsterHpPct = pyResult.runtimeError
      ? 100
      : Math.max(0, Math.round(((total - passed) / total) * 100));
  } else if (sqlResult) {
    monsterHpPct = sqlResult.passed ? 0 : 100;
  }

  async function handleRun() {
    if (running) return;
    playClickSfx();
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
        if (res.passedAll) {
          playQuestClearSfx();
          spawnPixelConfetti();
        } else {
          playDamageSfx();
        }
      } else {
        const res = await runSqlChallenge(
          challenge.schemaSql || '',
          code,
          challenge.referenceSql || '',
          challenge.orderedComparison !== false
        );
        setSqlResult(res);
        onRecordAttempt(challenge, code, res.passed);
        if (res.passed) {
          playQuestClearSfx();
          spawnPixelConfetti();
        } else {
          playDamageSfx();
        }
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

  return (
    <div className="space-y-5">
      {/* Dungeon Selector Bar */}
      <div className="rpg-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'python', 'sql'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                playClickSfx();
                setFilter(f);
              }}
              className={`rounded-xl border-2 border-[#142e32] px-3 py-1.5 font-pixel text-[10px] font-bold transition ${
                filter === f
                  ? 'bg-[#0b6b58] text-white shadow-[0_2px_0_#142e32]'
                  : 'bg-[#faf7ef] text-[#142e32] hover:bg-white'
              }`}
            >
              {f === 'all' ? 'ALL FLOORS (18)' : f === 'python' ? 'PYTHON (13)' : 'SQL (5)'}
            </button>
          ))}

          <select
            value={challenge.id}
            onChange={(e) => {
              playClickSfx();
              setSelectedId(e.target.value);
            }}
            className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-1.5 text-xs font-extrabold text-[#142e32] focus:outline-none"
          >
            {filteredList.map((c) => {
              const done = state.challenges[c.id]?.passed;
              const m = MONSTER_LORE[c.id];
              return (
                <option key={c.id} value={c.id}>
                  {done ? '★ ' : '⚔️ '}
                  {c.id} (Camp {c.phaseId + 1}) — {m ? `${m.monster}: ` : ''}
                  {c.title}
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border-2 border-[#142e32] bg-[#ffcf56] px-3 py-1 font-pixel text-[10px] font-bold text-[#142e32]">
            BOUNTY: +{challenge.xp} XP
          </span>
          {srsItem && (
            <span className="rounded-xl border-2 border-[#0b6b58] bg-[#dff3e8] px-2.5 py-1 font-pixel text-[10px] text-[#0b6b58]">
              {srsItem.stage === 1
                ? `RECALL DAY+2 (${srsItem.dueDate})`
                : srsItem.stage === 2
                ? `RECALL DAY+7 (${srsItem.dueDate})`
                : 'MASTERED ★'}
            </span>
          )}
        </div>
      </div>

      {/* RPG Monster Encounter Banner + HP Bar */}
      <div className="rpg-boss p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#ffcf56] bg-[#0b1b1e] text-3xl shadow-inner">
              {lore.emoji}
            </div>
            <div>
              <div className="font-pixel text-[10px] tracking-wider text-[#ffcf56]">
                FLOOR {challenge.id} • CAMP 0{challenge.phaseId + 1} • {challenge.difficulty.toUpperCase()}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                {lore.monster}{' '}
                <span className="font-normal text-[#b9dcd7]">— {challenge.title}</span>
              </h2>
            </div>
          </div>

          <div className="w-full sm:w-64">
            <div className="flex items-center justify-between font-pixel text-[10px]">
              <span className="inline-flex items-center gap-1 text-[#ff8b8b]">
                <Heart className="h-3.5 w-3.5 fill-current" />
                MONSTER HP
              </span>
              <span className={monsterHpPct === 0 ? 'text-[#a6e22e]' : 'text-white'}>
                {monsterHpPct === 0 ? '0% • DEFEATED!' : `${monsterHpPct} / 100 HP`}
              </span>
            </div>
            <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full border-2 border-black bg-[#091517]">
              <div
                className={`h-full transition-all duration-500 ${
                  monsterHpPct === 0 ? 'bg-[#a6e22e]' : 'bg-gradient-to-r from-[#e63946] to-[#ff7b54]'
                }`}
                style={{ width: `${monsterHpPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Battle Arena Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Quest Scroll + Sage Hint Chest */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rpg-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-[#0b6b58]">
                📜 BATTLE RULES (0% AI COLD TRIAL)
              </span>
              {state.challenges[challenge.id]?.passed && (
                <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#0b6b58]">
                  <CheckCircle2 className="h-4 w-4" />
                  CLEARED
                </span>
              )}
            </div>

            <p className="whitespace-pre-line text-sm font-medium leading-relaxed text-[#142e32]">
              {challenge.prompt}
            </p>

            <div className="rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] p-3.5 space-y-1.5">
              <div className="font-pixel text-[10px] text-[#142e32]">
                🛡️ LAWS OF THIS FLOOR
              </div>
              <ul className="list-disc space-y-1 pl-4 text-xs font-medium text-[#355256]">
                {challenge.constraints.map((con, idx) => (
                  <li key={idx}>{con}</li>
                ))}
              </ul>
            </div>

            {challenge.lang === 'sql' && challenge.schemaSql && (
              <details className="rounded-xl border-2 border-[#142e32] bg-[#132c30] p-3 text-white">
                <summary className="cursor-pointer font-pixel text-[10px] text-[#ffcf56]">
                  🔍 INSPECT DUNGEON TABLE SCHEMA &amp; ROWS
                </summary>
                <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-[#d9ece9]">
                  {challenge.schemaSql.trim()}
                </pre>
              </details>
            )}
          </div>

          {/* Locked Sage Hint Chest */}
          <div className="rpg-card p-5 space-y-3 bg-[#fffaf0]">
            <div className="flex items-center gap-2 font-pixel text-[10px] text-[#9e6b00]">
              {hintUnlocked ? <Eye className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              SAGE&apos;S SEALED HINT CHEST
            </div>

            {!hintUnlocked ? (
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#4a666a]">
                  Speak your battle hypothesis first (min 15 chars — what edge case or step failed?) to break the seal:
                </p>
                <input
                  type="text"
                  value={hypothesis}
                  onChange={(e) => setHypothesis(e.target.value)}
                  placeholder="e.g. Failing when two students tie or score is 0..."
                  className="w-full rounded-xl border-2 border-[#c7d2c9] bg-white px-3 py-2 text-xs text-[#142e32] focus:border-[#142e32] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={hypothesis.trim().length < 15}
                  onClick={() => {
                    playClickSfx();
                    setHintUnlocked(true);
                  }}
                  className="rpg-btn-gold px-3.5 py-1.5 text-xs"
                >
                  Break Seal &amp; Read Hint
                </button>
              </div>
            ) : (
              <p className="rounded-xl border-2 border-[#ffcf56] bg-white p-3 text-xs font-semibold leading-relaxed text-[#142e32]">
                🧙‍♂️ {challenge.hint}
              </p>
            )}
          </div>
        </div>

        {/* Right: Code Spellbook + Combat Log */}
        <div className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border-[3px] border-[#142e32] bg-[#0e2024] shadow-[0_6px_0_#142e32]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#142e32] bg-[#173338] px-4 py-2.5">
              <span className="font-pixel text-[10px] text-[#c3ed92]">
                {challenge.lang === 'python'
                  ? `SPELLBOOK: ${challenge.id}.PY (PYODIDE WASM)`
                  : `SPELLBOOK: ${challenge.id}.SQL (SQLITE WASM)`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setCode(challenge.starterCode);
                  }}
                  className="rounded-lg border border-[#446b72] bg-[#0e2024] px-2.5 py-1 text-xs font-semibold text-[#cde3df] hover:bg-[#20444a]"
                >
                  <RotateCcw className="mr-1 inline h-3 w-3" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  disabled={running}
                  className="rpg-btn-gold inline-flex items-center gap-1.5 px-4 py-1.5 text-xs"
                >
                  <Swords className="h-3.5 w-3.5" />
                  {running ? 'CASTING...' : 'STRIKE & TEST (⌘+Enter)'}
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              rows={14}
              className="w-full resize-y bg-[#0c1b1e] p-4 font-mono text-sm leading-relaxed text-[#ecfdf5] focus:outline-none"
            />
          </div>

          {/* Python Combat Results */}
          {pyResult && (
            <div className="rpg-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {pyResult.passedAll ? (
                  <span className="inline-flex items-center gap-1.5 font-pixel text-xs text-[#0b6b58]">
                    <Sparkles className="h-4 w-4" />
                    VICTORY! MONSTER DEFEATED IN {pyResult.durationMs}MS (+{challenge.xp} XP)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-pixel text-xs text-[#c0392b]">
                    <ShieldAlert className="h-4 w-4" />
                    ATTACK BLOCKED! CHECK FAILED EDGE CASES ({pyResult.durationMs}MS)
                  </span>
                )}

                {!pyResult.passedAll && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      setShowMistakeForm((s) => !s);
                    }}
                    className="rpg-btn-ghost inline-flex items-center gap-1 px-2.5 py-1 text-xs"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    Carve into Mistake Tome
                  </button>
                )}
              </div>

              {pyResult.runtimeError && (
                <pre className="overflow-x-auto rounded-xl border-2 border-[#c0392b] bg-[#fde8e6] p-3 font-mono text-xs text-[#7c1d13]">
                  {pyResult.runtimeError}
                </pre>
              )}

              {pyResult.stdout && (
                <div>
                  <div className="mb-1 font-pixel text-[10px] text-[#567175]">
                    CONSOLE SCROLL (STDOUT)
                  </div>
                  <pre className="overflow-x-auto rounded-xl border-2 border-[#142e32] bg-[#0e2024] p-3 font-mono text-xs text-[#c3ed92]">
                    {pyResult.stdout}
                  </pre>
                </div>
              )}

              <div className="space-y-2">
                {pyResult.results.map((r, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border-2 p-3 text-xs ${
                      r.passed
                        ? 'border-[#0b6b58] bg-[#e6f5ed] text-[#093d32]'
                        : 'border-[#c0392b] bg-[#fde8e6] text-[#7c1d13]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {r.passed ? '💥 Critical Hit! ' : '🛡️ Blocked: '}
                        {r.name}
                      </span>
                      <span className="font-pixel text-[9px]">
                        {r.hidden ? 'HIDDEN BOSS TRAP' : 'VISIBLE STRIKE'}
                      </span>
                    </div>
                    {!r.passed && (
                      <div className="mt-1.5 space-y-0.5 font-mono text-[11px]">
                        {r.error ? (
                          <div>{r.error}</div>
                        ) : !r.hidden ? (
                          <>
                            <div>Expected: {r.expected}</div>
                            <div>Your Hit: {r.actual}</div>
                          </>
                        ) : (
                          <div>Hidden trap triggered! Test empty, tie, zero, or negative boundaries.</div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SQL Combat Results */}
          {sqlResult && (
            <div className="rpg-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 font-pixel text-xs ${
                    sqlResult.passed ? 'text-[#0b6b58]' : 'text-[#c0392b]'
                  }`}
                >
                  {sqlResult.passed ? (
                    <Sparkles className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  {sqlResult.feedback} ({sqlResult.durationMs}ms)
                </span>
                {!sqlResult.passed && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      setShowMistakeForm((s) => !s);
                    }}
                    className="rpg-btn-ghost inline-flex items-center gap-1 px-2.5 py-1 text-xs"
                  >
                    <BookMarked className="h-3.5 w-3.5" />
                    Carve into Mistake Tome
                  </button>
                )}
              </div>

              {sqlResult.error && (
                <pre className="overflow-x-auto rounded-xl border-2 border-[#c0392b] bg-[#fde8e6] p-3 font-mono text-xs text-[#7c1d13]">
                  {sqlResult.error}
                </pre>
              )}

              {sqlResult.userTable && sqlResult.userTable.columns.length > 0 && (
                <div className="overflow-x-auto rounded-xl border-2 border-[#142e32] bg-white">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b-2 border-[#142e32] bg-[#f4efe2] font-bold text-[#142e32]">
                      <tr>
                        {sqlResult.userTable.columns.map((col, idx) => (
                          <th key={idx} className="px-3 py-2">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e5e0d0] text-[#142e32]">
                      {sqlResult.userTable.values.slice(0, 15).map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3 py-1.5">
                              {cell === null ? (
                                <span className="text-slate-400">NULL</span>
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

          {/* Carve Mistake Rune Form */}
          {showMistakeForm && (
            <div className="rpg-card bg-[#fffaf0] p-4 space-y-3">
              <div className="font-pixel text-[10px] text-[#9e6b00]">
                📖 CARVE RUNE INTO MISTAKE TOME (SCHEDULES DAY+2 RE-ENCOUNTER)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={mistakeCat}
                  onChange={(e) => setMistakeCat(e.target.value as MistakeCategory)}
                  className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold text-[#142e32]"
                >
                  <option value="edge-case">Trap: Edge Case (0 / None / Tie / Empty)</option>
                  <option value="concept-gap">Trap: Core Concept Gap</option>
                  <option value="planning-skip">Trap: Skipped Paper Plan</option>
                  <option value="syntax-memory">Trap: Python / SQL Syntax Slip</option>
                  <option value="ai-crutch">Trap: Reached for AI Prematurely</option>
                </select>
                <input
                  type="text"
                  value={mistakeRule}
                  onChange={(e) => setMistakeRule(e.target.value)}
                  placeholder="1-line battle rule so this never hits you again..."
                  className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs text-[#142e32]"
                />
              </div>
              <button
                type="button"
                disabled={mistakeRule.trim().length < 6}
                onClick={() => {
                  onAddMistake(
                    `${challenge.id}: ${challenge.title}`,
                    mistakeCat,
                    pyResult?.runtimeError || sqlResult?.feedback || 'Blocked in Code Dungeon',
                    mistakeRule.trim()
                  );
                  playQuestClearSfx();
                  setMistakeRule('');
                  setShowMistakeForm(false);
                  setMistakeSavedToast(true);
                  window.setTimeout(() => setMistakeSavedToast(false), 2500);
                }}
                className="rpg-btn-gold px-4 py-2 text-xs"
              >
                Carve Rune &amp; Queue Re-Encounter
              </button>
            </div>
          )}

          {mistakeSavedToast && (
            <div className="font-pixel text-xs text-[#0b6b58]">
              ★ RUNE CARVED INTO MISTAKE TOME!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
