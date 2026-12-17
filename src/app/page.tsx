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
  isSfxMuted,
  playClickSfx,
  setSfxMuted,
} from '@/lib/gameSfx';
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
  Backpack,
  Compass,
  Lock,
  Mic,
  ScrollText,
  Star,
  Swords,
  Tent,
  Volume2,
  VolumeX,
} from 'lucide-react';

type TabKey = 'today' | 'roadmap' | 'arena' | 'english' | 'career' | 'vault';

const PLAYER_TITLES = [
  'Lv.1 Trail Novice',
  'Lv.2 Python Scout',
  'Lv.3 Schema Ranger',
  'Lv.4 Service Knight',
  'Lv.5 Systems Vanguard',
  'Lv.6 Gradient Sage',
  'Lv.7 Agent Architect',
  'Lv.8 Summit Legend',
];

export default function HomePage() {
  const [hydrated, setHydrated] = useState(false);
  const [today, setToday] = useState<string>('2026-12-17');
  const [state, setState] = useState<SummitState>(DEFAULT_STATE);
  const [tab, setTab] = useState<TabKey>('today');
  const [arenaTargetId, setArenaTargetId] = useState<string | undefined>(undefined);
  const [muted, setMuted] = useState<boolean>(false);

  const [unlocked, setUnlocked] = useState<boolean>(true);
  const [pinEntry, setPinEntry] = useState<string>('');
  const [pinError, setPinError] = useState<boolean>(false);

  useEffect(() => {
    setToday(todayIso());
    setMuted(isSfxMuted());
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
    const now = todayIso();
    setState((prev) => {
      const existing = prev.habitLogs[habitId] || [];
      if (existing.includes(now)) return prev;
      return {
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [habitId]: [...existing, now],
        },
      };
    });
  }, []);

  const handleClaimBoss = useCallback((phaseId: number, proof: string) => {
    setState((prev) => ({
      ...prev,
      bossProofs: {
        ...(prev.bossProofs || {}),
        [phaseId]: proof,
      },
    }));
  }, []);

  const handleRecordChallengeAttempt = useCallback(
    (challenge: CodingChallenge, code: string, passed: boolean) => {
      const now = todayIso();
      setState((prev) => {
        const old = prev.challenges[challenge.id];
        const nextProg = {
          passed: Boolean(old?.passed || passed),
          attempts: (old?.attempts || 0) + 1,
          lastCode: code,
          firstPassedAt: old?.firstPassedAt || (passed ? now : undefined),
          lastPassedAt: passed ? now : old?.lastPassedAt,
        };
        const nextSrs = { ...prev.srs };
        if (passed || nextSrs[challenge.id]) {
          nextSrs[challenge.id] = scheduleOrAdvanceSrs(
            nextSrs[challenge.id],
            challenge.id,
            'challenge',
            `${challenge.id}: ${challenge.title}`,
            passed,
            now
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
      const now = todayIso();
      const id = `m-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        mistakes: [
          {
            id,
            createdAt: now,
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
            dueDate: addDaysIso(now, 2),
            lastReviewed: now,
            failures: 1,
          },
        },
      }));
    },
    []
  );

  const handleToggleMistakeRetested = useCallback((id: string) => {
    const now = todayIso();
    setState((prev) => {
      const nextMistakes = prev.mistakes.map((m) =>
        m.id === id ? { ...m, retestedCold: !m.retestedCold } : m
      );
      const target = nextMistakes.find((m) => m.id === id);
      const nextSrs = { ...prev.srs };
      if (target?.retestedCold && nextSrs[id]) {
        nextSrs[id] = { ...nextSrs[id], stage: 3, lastReviewed: now };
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
    const now = todayIso();
    setState((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [mod.id]: {
          scenarioPassed: true,
          proofNote,
          completedAt: prev.modules[mod.id]?.completedAt || now,
        },
      },
    }));
  }, []);

  const handleSaveVoiceMeta = useCallback((meta: VoiceRecordingMeta) => {
    const now = todayIso();
    setState((prev) => {
      const curDay = prev.dailyChecks[now] || {
        cold: false,
        college: false,
        english: false,
      };
      return {
        ...prev,
        voiceLogs: [meta, ...prev.voiceLogs],
        dailyChecks: {
          ...prev.dailyChecks,
          [now]: { ...curDay, english: true },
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
          title: `48h Rematch (${total}/10): ${entry.taskTitle}`,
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
    xp += Object.keys(state.bossProofs || {}).length * 150;
    xp += state.voiceLogs.length * 20;
    return xp;
  }, [state]);

  const playerLevelIdx = Math.min(7, Math.floor(verifiedXp / 450));
  const playerTitle = PLAYER_TITLES[playerLevelIdx];

  const dueSrsCount = useMemo(() => {
    if (!hydrated) return 0;
    return Object.values(state.srs).filter((i) => i.stage < 3 && i.dueDate <= today).length;
  }, [state.srs, hydrated, today]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center font-pixel text-xs text-[#0b6b58]">
        LOADING SUMMIT 29 EXPEDITION...
      </div>
    );
  }

  if (state.pinHash && !unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="rpg-card w-full max-w-sm p-6 space-y-4">
          <div className="flex items-center gap-2 font-pixel text-xs text-[#0b6b58]">
            <Lock className="h-4 w-4" />
            SUMMIT 29 • SEALED CAMP
          </div>
          <h1 className="text-xl font-extrabold text-[#142e32]">Speak Your Secret Passphrase</h1>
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
            className="w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3.5 py-2.5 text-sm font-bold"
          />
          {pinError && (
            <div className="font-pixel text-[10px] text-[#c0392b]">
              WRONG PASSPHRASE! TRY AGAIN.
            </div>
          )}
          <button
            type="button"
            onClick={async () => {
              const h = await sha256Hex(pinEntry.trim());
              if (h === state.pinHash) {
                setUnlocked(true);
                setPinEntry('');
              } else {
                setPinError(true);
              }
            }}
            className="rpg-btn-gold w-full py-2.5 text-xs"
          >
            Enter Basecamp
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: TabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'today', label: 'Camp', icon: <Tent className="h-4 w-4" />, badge: dueSrsCount || undefined },
    { id: 'roadmap', label: 'Map', icon: <Compass className="h-4 w-4" /> },
    { id: 'arena', label: 'Dungeon', icon: <Swords className="h-4 w-4" /> },
    { id: 'english', label: 'Bard', icon: <Mic className="h-4 w-4" /> },
    { id: 'career', label: 'Scholar', icon: <ScrollText className="h-4 w-4" /> },
    { id: 'vault', label: 'Pack', icon: <Backpack className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen pb-14">
      {/* Classic Warm Indie RPG Top HUD */}
      <header className="sticky top-0 z-30 border-b-[3px] border-[#142e32] bg-[#fffdf8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Pixel Mountain Emblem */}
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setTab('today');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <svg
              width="38"
              height="32"
              viewBox="0 0 44 36"
              aria-hidden="true"
              className="shrink-0"
            >
              <path fill="#142e32" d="M0 34 15 8l14 26z" />
              <path fill="#0b6b58" d="M2 34 15 11l12 23z" />
              <path fill="#fffdf8" d="M15 11l-4 7 4-2 4 2z" />
              <path fill="#142e32" d="M16 34 29 4l15 30z" />
              <path fill="#2b9473" d="M18 34 29 7l13 27z" />
              <path fill="#ffcf56" d="M29 1v9l8-4.5z" />
            </svg>
            <div>
              <div className="font-pixel text-base font-bold tracking-tight text-[#142e32]">
                SUMMIT <span className="text-[#0b6b58]">29</span>
              </div>
              <div className="font-pixel text-[9px] text-[#567175]">{playerTitle}</div>
            </div>
          </button>

          {/* Tactile Game Navigation */}
          <nav className="flex flex-wrap items-center gap-1.5">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setTab(item.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'border-[#142e32] bg-[#0b6b58] text-white shadow-[0_3px_0_#142e32]'
                      : 'border-transparent text-[#355256] hover:border-[#142e32] hover:bg-[#f4efe2]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-md border border-[#142e32] bg-[#ffcf56] px-1.5 font-pixel text-[9px] text-[#142e32]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* XP Counter + Sound SFX Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                setSfxMuted(next);
                if (!next) playClickSfx();
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#142e32] bg-[#faf7ef] text-[#142e32] hover:bg-white"
              title={muted ? 'Unmute 8-bit SFX' : 'Mute 8-bit SFX'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <div className="flex items-center gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#ffcf56] px-3 py-1.5 shadow-[0_3px_0_#142e32]">
              <Star className="h-4 w-4 fill-[#142e32] text-[#142e32]" />
              <span className="font-pixel text-xs font-bold text-[#142e32]">
                {verifiedXp.toLocaleString('en-IN')} XP
              </span>
            </div>

            <div
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#142e32] bg-[#dff3e8] font-pixel text-[10px] font-bold text-[#0b6b58]"
              title="Deepanshu Gupta"
            >
              DG
            </div>
          </div>
        </div>
      </header>

      {/* Active Game Screen */}
      <main className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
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
            onClaimBoss={handleClaimBoss}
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

        {tab === 'arena' && (
          <ArenaView
            state={state}
            initialChallengeId={arenaTargetId}
            onRecordAttempt={handleRecordChallengeAttempt}
            onAddMistake={handleAddMistake}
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
