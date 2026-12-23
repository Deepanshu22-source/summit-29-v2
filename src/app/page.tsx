'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ExpeditionMapScreen from '@/components/ExpeditionMapScreen';
import TodayScheduleScreen from '@/components/TodayScheduleScreen';
import AggressiveSprintScreen from '@/components/AggressiveSprintScreen';
import WholeSubjectsScreen from '@/components/WholeSubjectsScreen';
import AllSkillsDirectoryScreen from '@/components/AllSkillsDirectoryScreen';
import SaveAndCheckpointsScreen from '@/components/SaveAndCheckpointsScreen';
import SkillDetailModal from '@/components/SkillDetailModal';
import PwaHudControls from '@/components/PwaHudControls';
import { ALL_SKILLS } from '@/data/softSkills';
import { isSfxMuted, playClickSfx, setSfxMuted } from '@/lib/gameSfx';
import {
  DEFAULT_ROADMAP_STATE,
  formatLocalDateKey,
  loadRoadmapState,
  saveRoadmapState,
} from '@/lib/roadmapStorage';
import {
  DailyScheduleItem,
  RoadmapSaveState,
  RoadmapSkill,
  SkillStatus,
} from '@/types/roadmap';
import {
  Backpack,
  BookOpen,
  Compass,
  Layers,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';

type TabId = 'map' | 'today' | 'sprints' | 'subjects' | 'all-skills' | 'save';

const TITLES = [
  'Lv.1 Basecamp Explorer',
  'Lv.2 Python & SQL Ranger',
  'Lv.3 Backend & Data Builder',
  'Lv.4 Algorithms & Systems Knight',
  'Lv.5 Machine Learning Architect',
  'Lv.6 Deep Learning Scientist',
  'Lv.7 Agentic AI Engineer',
  'Lv.8 Production MLOps Master',
  'Lv.9 Summit Gate Gladiator',
  'Lv.10 Summit 2029 Legend',
];

export default function HomePage() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<RoadmapSaveState>(DEFAULT_ROADMAP_STATE);
  const [todayKey, setTodayKey] = useState<string>('2026-12-24');
  const [selectedDateKey, setSelectedDateKey] = useState<string>('2026-12-24');
  const [selectedCampId, setSelectedCampId] = useState<number>(0);
  const [tab, setTab] = useState<TabId>('map');
  const [modalSkill, setModalSkill] = useState<RoadmapSkill | null>(null);
  const [muted, setMuted] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadRoadmapState();
    const nowKey = formatLocalDateKey(new Date());
    setTodayKey(nowKey);
    setSelectedDateKey(nowKey);
    setState(loaded);
    setSelectedCampId(loaded.activeCampId || 0);
    setMuted(isSfxMuted());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveRoadmapState(state);
  }, [state, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  const handleChangeStatus = useCallback((skillId: string, next: SkillStatus) => {
    setState((prev) => ({
      ...prev,
      skillStatus: {
        ...prev.skillStatus,
        [skillId]: next,
      },
    }));
  }, []);

  const handleChangeNote = useCallback((skillId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      skillNotes: {
        ...prev.skillNotes,
        [skillId]: note,
      },
    }));
  }, []);

  const handleSetActiveHikerCamp = useCallback((campId: number) => {
    setState((prev) => ({ ...prev, activeCampId: campId }));
  }, []);

  const handleClaimMilestone = useCallback((campId: number) => {
    setState((prev) => ({
      ...prev,
      campMilestones: {
        ...prev.campMilestones,
        [campId]: true,
      },
    }));
  }, []);

  const handleLockSprint = useCallback((sprintId: string) => {
    setState((prev) => ({
      ...prev,
      activeSprintId: sprintId,
    }));
  }, []);

  const handleToggleSprintStep = useCallback((stepId: string, nextDone: boolean) => {
    setState((prev) => ({
      ...prev,
      sprintStepDone: {
        ...prev.sprintStepDone,
        [stepId]: nextDone,
      },
    }));
  }, []);

  const handleUpdateDayItems = useCallback(
    (dateKey: string, items: DailyScheduleItem[]) => {
      setState((prev) => ({
        ...prev,
        dailySchedules: {
          ...prev.dailySchedules,
          [dateKey]: items,
        },
      }));
    },
    []
  );

  const handleUpdateDayReflection = useCallback(
    (dateKey: string, note: string) => {
      setState((prev) => ({
        ...prev,
        dailyReflections: {
          ...prev.dailyReflections,
          [dateKey]: note,
        },
      }));
    },
    []
  );

  const handleAddSkillToToday = useCallback(
    (skill: RoadmapSkill) => {
      setState((prev) => {
        const existing = prev.dailySchedules[todayKey] || [];
        if (existing.some((it) => it.linkedSkillId === skill.id && !it.done)) {
          return prev;
        }
        const nextItem: DailyScheduleItem = {
          id: `blk-${Math.random().toString(36).slice(2, 10)}`,
          timeSlot: skill.track === 'soft' ? '18:00 – 18:30' : 'Study Block',
          hours: skill.track === 'soft' ? 0.5 : 2,
          mode: skill.track === 'soft' ? 'english' : 'lecture',
          title: `${skill.id}: ${skill.title}`,
          linkedSkillId: skill.id,
          done: false,
        };
        return {
          ...prev,
          dailySchedules: {
            ...prev.dailySchedules,
            [todayKey]: [...existing, nextItem],
          },
        };
      });
      setSelectedDateKey(todayKey);
      showToast(`Scheduled "${skill.id}: ${skill.title}" for Today!`);
    },
    [todayKey, showToast]
  );

  const handleScheduleSprintStepToday = useCallback(
    (title: string, linkedSkillId?: string, stepId?: string) => {
      setState((prev) => {
        const existing = prev.dailySchedules[todayKey] || [];
        const nextItem: DailyScheduleItem = {
          id: `blk-${Math.random().toString(36).slice(2, 10)}`,
          timeSlot: 'Solo Sprint Block',
          hours: 3,
          mode: 'lecture',
          title,
          linkedSkillId,
          linkedSprintStepId: stepId,
          done: false,
        };
        return {
          ...prev,
          dailySchedules: {
            ...prev.dailySchedules,
            [todayKey]: [...existing, nextItem],
          },
        };
      });
      setSelectedDateKey(todayKey);
      showToast(`Added "${title}" to Today’s Schedule!`);
    },
    [todayKey, showToast]
  );

  const totalXp = useMemo(() => {
    let xp = 0;
    for (const sk of ALL_SKILLS) {
      if (state.skillStatus[sk.id] === 'done') xp += 25;
    }
    xp += Object.values(state.campMilestones).filter(Boolean).length * 100;
    return xp;
  }, [state]);

  const maxXp = ALL_SKILLS.length * 25 + 10 * 100; // 4,650 XP
  const studyingCount = useMemo(
    () => ALL_SKILLS.filter((s) => state.skillStatus[s.id] === 'studying').length,
    [state.skillStatus]
  );

  const todayBlocks = state.dailySchedules[todayKey] || [];
  const todayDoneCount = todayBlocks.filter((b) => b.done).length;
  const todayBadge =
    todayBlocks.length > 0 ? `${todayDoneCount}/${todayBlocks.length}` : undefined;

  const playerTitle = TITLES[Math.min(TITLES.length - 1, Math.floor(totalXp / 450))];

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center font-pixel text-xs text-[#0b6b58]">
        LOADING SUMMIT 29 SKILL ROADMAP...
      </div>
    );
  }

  const desktopNavItems: {
    id: TabId;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    { id: 'map', label: 'Mountain Map', icon: <Compass className="h-4 w-4" /> },
    {
      id: 'today',
      label: 'Today’s Plan',
      icon: <Sun className="h-4 w-4" />,
      badge: todayBadge,
    },
    { id: 'sprints', label: '1-by-1 Sprints', icon: <Zap className="h-4 w-4" /> },
    { id: 'subjects', label: 'Guides (14)', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'all-skills', label: 'All 146 Skills', icon: <Layers className="h-4 w-4" /> },
    {
      id: 'save',
      label: 'Save',
      icon: <Backpack className="h-4 w-4" />,
      badge: studyingCount || undefined,
    },
  ];

  const mobileBottomItems: {
    id: TabId;
    shortLabel: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    { id: 'map', shortLabel: 'Map', icon: <Compass className="h-4 w-4" /> },
    {
      id: 'today',
      shortLabel: 'Today',
      icon: <Sun className="h-4 w-4" />,
      badge: todayBadge,
    },
    { id: 'sprints', shortLabel: 'Sprints', icon: <Zap className="h-4 w-4" /> },
    { id: 'subjects', shortLabel: 'Guides', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'all-skills', shortLabel: '146 Skills', icon: <Layers className="h-4 w-4" /> },
  ];

  const isModalSkillScheduledToday = Boolean(
    modalSkill && todayBlocks.some((it) => it.linkedSkillId === modalSkill.id)
  );

  return (
    <div className="min-h-screen pb-24 lg:pb-14">
      {/* Slim 1-Row Mobile Top HUD / Full Desktop Top HUD */}
      <header className="sticky top-0 z-30 border-b-[3px] border-[#142e32] bg-[#fffdf8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setTab('map');
            }}
            className="flex min-w-0 items-center gap-2 text-left"
          >
            <svg
              width="34"
              height="28"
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
            <div className="min-w-0">
              <div className="truncate font-pixel text-sm sm:text-base font-bold tracking-tight text-[#142e32]">
                SUMMIT <span className="text-[#0b6b58]">29</span>
              </div>
              <div className="truncate font-pixel text-[8px] sm:text-[9px] text-[#567175]">
                {playerTitle}
              </div>
            </div>
          </button>

          {/* Desktop Only Horizontal Nav (Hidden on Mobile/Tablet so header stays 1 slim row!) */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {desktopNavItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setTab(item.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'border-[#142e32] bg-[#0b6b58] text-white shadow-[0_3px_0_#142e32]'
                      : item.id === 'today'
                      ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32] hover:bg-[#ffd978]'
                      : item.id === 'sprints'
                      ? 'border-[#142e32] bg-[#fff3c4] text-[#142e32] hover:bg-[#ffcf56]'
                      : 'border-transparent text-[#355256] hover:border-[#142e32] hover:bg-[#f4efe2]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-md border border-[#142e32] bg-white px-1.5 font-pixel text-[9px] text-[#142e32]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Compact Controls: PWA + Save (Mobile) + Mute + XP */}
          <div className="flex shrink-0 items-center gap-1.5">
            <PwaHudControls />

            {/* Mobile/Tablet Save & Checkpoints Icon Button */}
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setTab('save');
              }}
              className={`relative flex lg:hidden h-8 w-8 items-center justify-center rounded-xl border-2 border-[#142e32] transition ${
                tab === 'save'
                  ? 'bg-[#0b6b58] text-white shadow-[0_2px_0_#142e32]'
                  : 'bg-[#faf7ef] text-[#142e32] hover:bg-white'
              }`}
              title="Checkpoints & Backup Save"
              aria-label="Checkpoints & Backup Save"
            >
              <Backpack className="h-4 w-4" />
              {studyingCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[#142e32] bg-[#ffcf56] px-1 font-pixel text-[8px] font-bold text-[#142e32]">
                  {studyingCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                setSfxMuted(next);
                if (!next) playClickSfx();
              }}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border-2 border-[#142e32] bg-[#faf7ef] text-[#142e32] hover:bg-white"
              title={muted ? 'Unmute 8-bit SFX' : 'Mute 8-bit SFX'}
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <div className="flex items-center gap-1 rounded-xl border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-1 sm:px-3 sm:py-1.5 shadow-[0_2px_0_#142e32] sm:shadow-[0_3px_0_#142e32]">
              <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#142e32] text-[#142e32]" />
              <span className="font-pixel text-[10px] sm:text-xs font-bold text-[#142e32]">
                {totalXp.toLocaleString('en-IN')}
                <span className="hidden sm:inline">
                  {' '}
                  / {maxXp.toLocaleString('en-IN')}
                </span>{' '}
                XP
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-3 pt-4 sm:px-6 sm:pt-6">
        {tab === 'map' && (
          <ExpeditionMapScreen
            state={state}
            todayKey={todayKey}
            selectedCampId={selectedCampId}
            onSelectCamp={(id) => setSelectedCampId(id)}
            onSetActiveHikerCamp={handleSetActiveHikerCamp}
            onOpenSkill={(sk) => setModalSkill(sk)}
            onQuickToggleDone={handleChangeStatus}
            onClaimMilestone={handleClaimMilestone}
            onJumpToSprintMode={() => setTab('sprints')}
            onJumpToToday={() => setTab('today')}
            onAddSkillToToday={handleAddSkillToToday}
          />
        )}

        {tab === 'today' && (
          <TodayScheduleScreen
            state={state}
            todayKey={todayKey}
            selectedDateKey={selectedDateKey}
            onSelectDateKey={setSelectedDateKey}
            onUpdateDayItems={handleUpdateDayItems}
            onUpdateDayReflection={handleUpdateDayReflection}
            onOpenSkill={(sk) => setModalSkill(sk)}
          />
        )}

        {tab === 'sprints' && (
          <AggressiveSprintScreen
            state={state}
            onLockSprint={handleLockSprint}
            onToggleSprintStep={handleToggleSprintStep}
            onOpenSkill={(sk) => setModalSkill(sk)}
            onQuickToggleSkillDone={handleChangeStatus}
            onScheduleStepToday={handleScheduleSprintStepToday}
          />
        )}

        {tab === 'subjects' && (
          <WholeSubjectsScreen
            state={state}
            onOpenSkill={(sk) => setModalSkill(sk)}
          />
        )}

        {tab === 'all-skills' && (
          <AllSkillsDirectoryScreen
            state={state}
            onOpenSkill={(sk) => setModalSkill(sk)}
            onQuickToggleDone={handleChangeStatus}
            onAddSkillToToday={handleAddSkillToToday}
          />
        )}

        {tab === 'save' && (
          <SaveAndCheckpointsScreen
            state={state}
            onOpenSkill={(sk) => setModalSkill(sk)}
            onReplaceState={(next) => setState(next)}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom RPG Tab Dock (1-Thumb Instant Access, Hidden on Desktop) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-40 border-t-[3px] border-[#142e32] bg-[#fffdf8]/98 backdrop-blur lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1 px-2 py-1.5">
          {mobileBottomItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClickSfx();
                  setTab(item.id);
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-1 py-1.5 transition ${
                  active
                    ? 'border-[#142e32] bg-[#0b6b58] text-white shadow-[0_2px_0_#142e32]'
                    : 'border-transparent text-[#355256] hover:bg-[#f4efe2]'
                }`}
              >
                {item.icon}
                <span className="truncate font-pixel text-[8px] font-bold tracking-tight">
                  {item.shortLabel}
                </span>
                {item.badge !== undefined && (
                  <span className="absolute -right-0.5 -top-1 rounded-full border border-[#142e32] bg-[#ffcf56] px-1 font-pixel text-[7px] font-bold text-[#142e32]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom-Right RPG Toast Notification (Raised above Mobile Bottom Dock) */}
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-40 flex items-center justify-between gap-3 rounded-2xl border-2 border-[#142e32] bg-[#132c30] px-4 py-3 text-xs font-extrabold text-white shadow-[0_4px_0_#142e32]">
          <span className="truncate">☀️ {toastMsg}</span>
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setToastMsg(null);
              setTab('today');
            }}
            className="shrink-0 rounded-lg border border-[#142e32] bg-[#ffcf56] px-2.5 py-1 font-pixel text-[9px] text-[#142e32]"
          >
            TODAY →
          </button>
        </div>
      )}

      {/* Skill Complete Resource & UDS 3.0 / IITM Match Modal */}
      <SkillDetailModal
        skill={modalSkill}
        status={modalSkill ? state.skillStatus[modalSkill.id] || 'todo' : 'todo'}
        note={modalSkill ? state.skillNotes[modalSkill.id] || '' : ''}
        isScheduledToday={isModalSkillScheduledToday}
        onClose={() => setModalSkill(null)}
        onChangeStatus={handleChangeStatus}
        onChangeNote={handleChangeNote}
        onAddToToday={handleAddSkillToToday}
      />
    </div>
  );
}
