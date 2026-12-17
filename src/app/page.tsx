'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import TodayView from '@/components/TodayView';
import ArenaView from '@/components/ArenaView';
import RoadmapView from '@/components/RoadmapView';
import EnglishLabView from '@/components/EnglishLabView';
import CareerIitmView from '@/components/CareerIitmView';
import VaultView from '@/components/VaultView';
import { CODING_CHALLENGES } from '@/data/challenges';
import {
  addDaysIso,
  DEFAULT_STATE,
  loadSummitState,
  saveSummitState,
  scheduleOrAdvanceSrs,
  sha256Hex,
  todayIso,
} from '@/lib/storage';
import {
  CGPAState,
  CodingChallenge,
  DepthSpike,
  IncomeLead,
  MistakeCategory,
  ModuleSkill,
  SummitState,
  SundayTestEntry,
  VoiceRecordingMeta,
} from '@/types/summit';
import {
  Compass,
  GraduationCap,
  Lock,
  Mic,
  Mountain,
  ShieldCheck,
  Terminal,
  Vault,
} from 'lucide-react';

type TabKey = 'today' | 'arena' | 'roadmap' | 'english' | 'career' | 'vault';

export default function HomePage() {
  const [hydrated, setHydrated] = useState(false);
  const [today, setToday] = useState<string>('2026-12-17');
  const [state, setState] = useState<SummitState>(DEFAULT_STATE);
  const [tab, setTab] = useState<TabKey>('today');
  const [arenaTargetId, setArenaTargetId] = useState<string | undefined>(undefined);

  // Optional passcode lock session state
  const [unlocked, setUnlocked] = useState<boolean>(true);
  const [pinEntry, setPinEntry] = useState<string>('');
  const [pinError, setPinError] = useState<boolean>(false);

  useEffect(() => {
    setToday(todayIso());
    const loaded = loadSummitState();
    setState(loaded);
    if (loaded.pinHash) {
      setUnlocked(false);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSummitState(state);
  }, [state, hydrated]);

  const handleToggleDaily = useCallback(
    (date: string, field: 'cold' | 'college' | 'english') => {
      setState((prev) => {
        const cur = prev.dailyChecks[date] || {
          cold: false,
          college: false,
          english: false,
        };
        return {
          ...prev,
          dailyChecks: {
            ...prev.dailyChecks,
            [date]: { ...cur, [field]: !cur[field] },
          },
        };
      });
    },
    []
  );

  const handleLogHabitToday = useCallback((habitId: string) => {
    const today = todayIso();
    setState((prev) => {
      const existing = prev.habitLogs[habitId] || [];
      if (existing.includes(today)) return prev;
      return {
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [habitId]: [...existing, today],
        },
      };
    });
  }, []);

  const handleRecordChallengeAttempt = useCallback(
    (challenge: CodingChallenge, code: string, passed: boolean) => {
      const today = todayIso();
      setState((prev) => {
        const old = prev.challenges[challenge.id];
        const nextProg = {
          passed: Boolean(old?.passed || passed),
          attempts: (old?.attempts || 0) + 1,
          lastCode: code,
          firstPassedAt: old?.firstPassedAt || (passed ? today : undefined),
          lastPassedAt: passed ? today : old?.lastPassedAt,
        };
        const nextSrs = { ...prev.srs };
        if (passed || nextSrs[challenge.id]) {
          nextSrs[challenge.id] = scheduleOrAdvanceSrs(
            nextSrs[challenge.id],
            challenge.id,
            'challenge',
            `${challenge.id}: ${challenge.title}`,
            passed,
            today
          );
        }
        return {
          ...prev,
          challenges: {
            ...prev.challenges,
            [challenge.id]: nextProg,
          },
          srs: nextSrs,
        };
      });
    },
    []
  );

  const handleAddMistake = useCallback(
    (topic: string, category: MistakeCategory, whatFailed: string, fixRule: string) => {
      const today = todayIso();
      const id = `m-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        mistakes: [
          {
            id,
            createdAt: today,
            topic,
            category,
            whatFailed,
            fixRule,
            retestedCold: false,
          },
          ...prev.mistakes,
        ],
        srs: {
          ...prev.srs,
          [id]: {
            id,
            kind: 'mistake',
            title: `Mistake Retest: ${topic}`,
            stage: 1,
            dueDate: addDaysIso(today, 2),
            lastReviewed: today,
            failures: 1,
          },
        },
      }));
    },
    []
  );

  const handleToggleMistakeRetested = useCallback((id: string) => {
    const today = todayIso();
    setState((prev) => {
      const nextMistakes = prev.mistakes.map((m) =>
        m.id === id ? { ...m, retestedCold: !m.retestedCold } : m
      );
      const target = nextMistakes.find((m) => m.id === id);
      const nextSrs = { ...prev.srs };
      if (target?.retestedCold && nextSrs[id]) {
        nextSrs[id] = { ...nextSrs[id], stage: 3, lastReviewed: today };
      }
      return { ...prev, mistakes: nextMistakes, srs: nextSrs };
    });
  }, []);

  const handlePassScenario = useCallback((moduleId: string) => {
    setState((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [moduleId]: {
          scenarioPassed: true,
          proofNote: prev.modules[moduleId]?.proofNote || '',
          completedAt: prev.modules[moduleId]?.completedAt,
        },
      },
    }));
  }, []);

  const handleCompleteModule = useCallback((mod: ModuleSkill, proofNote: string) => {
    const today = todayIso();
    setState((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [mod.id]: {
          scenarioPassed: true,
          proofNote,
          completedAt: prev.modules[mod.id]?.completedAt || today,
        },
      },
    }));
  }, []);

  const handleSaveVoiceMeta = useCallback((meta: VoiceRecordingMeta) => {
    const today = todayIso();
    setState((prev) => {
      const curDay = prev.dailyChecks[today] || {
        cold: false,
        college: false,
        english: false,
      };
      return {
        ...prev,
        voiceLogs: [meta, ...prev.voiceLogs],
        dailyChecks: {
          ...prev.dailyChecks,
          [today]: { ...curDay, english: true },
        },
      };
    });
  }, []);

  const handleDeleteVoiceMeta = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      voiceLogs: prev.voiceLogs.filter((v) => v.id !== id),
    }));
  }, []);

  const handleUpdateCgpa = useCallback((cgpa: CGPAState) => {
    setState((prev) => ({ ...prev, cgpa }));
  }, []);

  const handleAddLead = useCallback((lead: IncomeLead) => {
    setState((prev) => ({ ...prev, leads: [lead, ...prev.leads] }));
  }, []);

  const handleUpdateLeadStatus = useCallback(
    (id: string, status: IncomeLead['status']) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) => (l.id === id ? { ...l, status } : l)),
      }));
    },
    []
  );

  const handleDeleteLead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.filter((l) => l.id !== id),
    }));
  }, []);

  const handleAddSundayTest = useCallback((entry: SundayTestEntry) => {
    const total =
      entry.approachScore +
      entry.correctnessScore +
      entry.edgeCaseScore +
      entry.englishScore;
    setState((prev) => {
      const nextSrs = { ...prev.srs };
      if (total < 7) {
        nextSrs[entry.id] = {
          id: entry.id,
          kind: 'mistake',
          title: `48h Cold Retest (${total}/10): ${entry.taskTitle}`,
          stage: 1,
          dueDate: addDaysIso(entry.date, 2),
          lastReviewed: entry.date,
          failures: 1,
        };
      }
      return {
        ...prev,
        sundayTests: [entry, ...prev.sundayTests],
        srs: nextSrs,
      };
    });
  }, []);

  const verifiedXp = useMemo(() => {
    let xp = 0;
    for (const ch of CODING_CHALLENGES) {
      if (state.challenges[ch.id]?.passed) xp += ch.xp;
    }
    for (const mod of Object.values(state.modules)) {
      if (mod.completedAt) xp += 50;
    }
    for (const d of Object.values(state.dailyChecks)) {
      if (d.cold && d.college && d.english) xp += 15;
    }
    xp += state.voiceLogs.length * 20;
    return xp;
  }, [state]);

  const dueSrsCount = useMemo(() => {
    if (!hydrated) return 0;
    return Object.values(state.srs).filter((i) => i.stage < 3 && i.dueDate <= today).length;
  }, [state.srs, hydrated, today]);

  const passedArenaCount = useMemo(
    () => CODING_CHALLENGES.filter((c) => state.challenges[c.id]?.passed).length,
    [state.challenges]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm font-mono text-slate-400">
        Booting Summit 29 v2 Command Center...
      </div>
    );
  }

  if (state.pinHash && !unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
        <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400">
            <Lock className="h-4 w-4" />
            Summit 29 v2 • Private Lock
          </div>
          <h1 className="text-xl font-semibold text-white">Enter Your Passphrase</h1>
          <input
            type="password"
            value={pinEntry}
            onChange={(e) => {
              setPinEntry(e.target.value);
              setPinError(false);
            }}
            onKeyDown={async (e) => {
              if (e.key === 'Enter') {
                const h = await sha256Hex(pinEntry.trim());
                if (h === state.pinHash) {
                  setUnlocked(true);
                  setPinEntry('');
                } else {
                  setPinError(true);
                }
              }
            }}
            placeholder="Passphrase..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
          />
          {pinError && (
            <div className="text-xs text-rose-400">Incorrect passphrase. Try again.</div>
          )}
          <button
            onClick={async () => {
              const h = await sha256Hex(pinEntry.trim());
              if (h === state.pinHash) {
                setUnlocked(true);
                setPinEntry('');
              } else {
                setPinError(true);
              }
            }}
            className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Unlock Command Center
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: TabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'today', label: 'Today', icon: <ShieldCheck className="h-4 w-4" />, badge: dueSrsCount || undefined },
    { id: 'arena', label: 'Cold Arena', icon: <Terminal className="h-4 w-4" /> },
    { id: 'roadmap', label: '2026–29 Roadmap', icon: <Compass className="h-4 w-4" /> },
    { id: 'english', label: 'English Lab', icon: <Mic className="h-4 w-4" /> },
    { id: 'career', label: 'IITM & Career', icon: <GraduationCap className="h-4 w-4" /> },
    { id: 'vault', label: 'Vault & Sync', icon: <Vault className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Calm Uncluttered Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Mountain className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-white">
                  SUMMIT 29
                </span>
                <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  v2 FINAL
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Deepanshu Gupta • IITM BS → AI Systems Engineering
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-emerald-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-mono font-bold ${
                        active ? 'bg-slate-950 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-300">
              Arena {passedArenaCount}/{CODING_CHALLENGES.length}
            </span>
            <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300">
              {verifiedXp.toLocaleString('en-IN')} Verified XP
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {tab === 'today' && (
          <TodayView
            state={state}
            today={today}
            onToggleDaily={handleToggleDaily}
            onOpenArena={(challengeId) => {
              setArenaTargetId(challengeId);
              setTab('arena');
            }}
            onOpenTab={(t) => setTab(t)}
            onLogHabitToday={handleLogHabitToday}
          />
        )}

        {tab === 'arena' && (
          <ArenaView
            state={state}
            initialChallengeId={arenaTargetId}
            onRecordAttempt={handleRecordChallengeAttempt}
            onAddMistake={handleAddMistake}
          />
        )}

        {tab === 'roadmap' && (
          <RoadmapView
            state={state}
            onSelectPhase={(phaseId) => setState((prev) => ({ ...prev, activePhaseId: phaseId }))}
            onSelectSpike={(spike: DepthSpike) =>
              setState((prev) => ({ ...prev, selectedSpike: spike }))
            }
            onCompleteModule={handleCompleteModule}
            onPassScenario={handlePassScenario}
            onOpenArena={(challengeId) => {
              setArenaTargetId(challengeId);
              setTab('arena');
            }}
          />
        )}

        {tab === 'english' && (
          <EnglishLabView
            state={state}
            today={today}
            onSaveVoiceMeta={handleSaveVoiceMeta}
            onDeleteVoiceMeta={handleDeleteVoiceMeta}
            onLogHabitToday={handleLogHabitToday}
          />
        )}

        {tab === 'career' && (
          <CareerIitmView
            state={state}
            onUpdateCgpa={handleUpdateCgpa}
            onAddLead={handleAddLead}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onDeleteLead={handleDeleteLead}
            onAddSundayTest={handleAddSundayTest}
          />
        )}

        {tab === 'vault' && (
          <VaultView
            state={state}
            onReplaceState={(next) => setState(next)}
            onAddMistake={handleAddMistake}
            onToggleMistakeRetested={handleToggleMistakeRetested}
            onLockNow={() => setUnlocked(false)}
          />
        )}
      </main>
    </div>
  );
}
