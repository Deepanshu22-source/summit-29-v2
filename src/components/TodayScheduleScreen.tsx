'use client';

import React, { useMemo, useState } from 'react';
import { COURSE_SPRINT_PACKS } from '@/data/sprintPacks';
import { ALL_SKILLS } from '@/data/softSkills';
import {
  playBossVictorySfx,
  playClickSfx,
  playQuestClearSfx,
  spawnPixelConfetti,
} from '@/lib/gameSfx';
import {
  formatPrettyDateKey,
  shiftDateKey,
} from '@/lib/roadmapStorage';
import {
  DailyBlockMode,
  DailyScheduleItem,
  RoadmapSaveState,
  RoadmapSkill,
} from '@/types/roadmap';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Zap,
} from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  todayKey: string;
  selectedDateKey: string;
  onSelectDateKey: (dateKey: string) => void;
  onUpdateDayItems: (dateKey: string, items: DailyScheduleItem[]) => void;
  onUpdateDayReflection: (dateKey: string, note: string) => void;
  onOpenSkill: (skill: RoadmapSkill) => void;
}

const MODE_META: Record<
  DailyBlockMode,
  { label: string; badgeBg: string; badgeText: string }
> = {
  lecture: {
    label: '🎥 1-Teacher Lecture',
    badgeBg: 'bg-[#132c30]',
    badgeText: 'text-[#ffcf56]',
  },
  'cold-practice': {
    label: '⚔️ Cold Practice (0% AI)',
    badgeBg: 'bg-[#dff3e8]',
    badgeText: 'text-[#0b6b58]',
  },
  revision: {
    label: '📖 World-Expert Revision',
    badgeBg: 'bg-[#efe3ff]',
    badgeText: 'text-[#5e2ca5]',
  },
  college: {
    label: '🎓 IITM Exam / Assignment',
    badgeBg: 'bg-[#e6f3ff]',
    badgeText: 'text-[#0f5499]',
  },
  english: {
    label: '🗣️ Spoken English Output',
    badgeBg: 'bg-[#fff0c2]',
    badgeText: 'text-[#8f5b00]',
  },
};

export default function TodayScheduleScreen({
  state,
  todayKey,
  selectedDateKey,
  onSelectDateKey,
  onUpdateDayItems,
  onUpdateDayReflection,
  onOpenSkill,
}: Props) {
  const [title, setTitle] = useState('');
  const [timeSlot, setTimeSlot] = useState('07:00 – 10:00');
  const [hours, setHours] = useState<number>(2);
  const [mode, setMode] = useState<DailyBlockMode>('lecture');
  const [linkedSkillId, setLinkedSkillId] = useState<string>('');
  const [skillSearch, setSkillSearch] = useState<string>('');

  const items = state.dailySchedules[selectedDateKey] || [];
  const reflection = state.dailyReflections[selectedDateKey] || '';

  const yesterdayKey = shiftDateKey(selectedDateKey, -1);
  const tomorrowKey = shiftDateKey(todayKey, 1);
  const yesterdayUnfinished = (state.dailySchedules[yesterdayKey] || []).filter(
    (it) => !it.done
  );

  const activeSprint =
    COURSE_SPRINT_PACKS.find((p) => p.id === state.activeSprintId) ||
    COURSE_SPRINT_PACKS[0];

  const totalHours = items.reduce((acc, it) => acc + (Number(it.hours) || 0), 0);
  const completedHours = items
    .filter((it) => it.done)
    .reduce((acc, it) => acc + (Number(it.hours) || 0), 0);
  const doneCount = items.filter((it) => it.done).length;
  const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  const isToday = selectedDateKey === todayKey;
  const isTomorrow = selectedDateKey === tomorrowKey;

  // Order skills in dropdown: Active Sprint skills first, then rest filtered by search
  const selectableSkills = useMemo(() => {
    const q = skillSearch.trim().toLowerCase();
    const sprintSet = new Set(activeSprint.linkedSkillIds);
    const base = ALL_SKILLS.filter((sk) => {
      if (!q) return true;
      return (
        sk.id.toLowerCase().includes(q) ||
        sk.title.toLowerCase().includes(q) ||
        sk.subjectGroup.toLowerCase().includes(q)
      );
    });
    return [
      ...base.filter((sk) => sprintSet.has(sk.id)),
      ...base.filter((sk) => !sprintSet.has(sk.id)),
    ];
  }, [skillSearch, activeSprint.linkedSkillIds]);

  function makeId() {
    return `blk-${Math.random().toString(36).slice(2, 10)}`;
  }

  function handleAddBlock(e: React.FormEvent) {
    e.preventDefault();
    const chosenSkill = linkedSkillId
      ? ALL_SKILLS.find((s) => s.id === linkedSkillId)
      : undefined;
    const cleanTitle =
      title.trim() ||
      (chosenSkill ? `${chosenSkill.id}: ${chosenSkill.title}` : '');
    if (!cleanTitle) return;

    playClickSfx();
    const nextItem: DailyScheduleItem = {
      id: makeId(),
      timeSlot: timeSlot.trim() || 'Study Block',
      hours: Number(hours) || 1,
      mode,
      title: cleanTitle,
      linkedSkillId: chosenSkill?.id,
      done: false,
    };
    onUpdateDayItems(selectedDateKey, [...items, nextItem]);
    setTitle('');
  }

  function handleAutoFillFromSprint() {
    playClickSfx();
    const nextStep =
      activeSprint.steps.find((st) => !state.sprintStepDone[st.id]) ||
      activeSprint.steps[0];
    const nextSprintTechSkill =
      activeSprint.linkedSkillIds
        .map((id) => ALL_SKILLS.find((s) => s.id === id))
        .find((s) => s && state.skillStatus[s.id] !== 'done') ||
      ALL_SKILLS.find((s) => s.id === activeSprint.linkedSkillIds[0]);

    const nextPythonSkill =
      ['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07']
        .map((id) => ALL_SKILLS.find((s) => s.id === id))
        .find((s) => s && state.skillStatus[s.id] !== 'done') || ALL_SKILLS[0];

    const nextEnglishSkill =
      ['S01', 'S02', 'S04', 'S08', 'S09']
        .map((id) => ALL_SKILLS.find((s) => s.id === id))
        .find((s) => s && state.skillStatus[s.id] !== 'done') ||
      ALL_SKILLS.find((s) => s.id === 'S01');

    const isPreJan10Combo =
      activeSprint.id === 'SP-01' ||
      activeSprint.id === 'SP-02' ||
      activeSprint.id === 'SP-03';

    const generated: DailyScheduleItem[] = isPreJan10Combo
      ? [
          {
            id: makeId(),
            timeSlot: '06:30 – 12:00',
            hours: 5.5,
            mode: 'cold-practice',
            title: `Cold Python Exam Prep (0% AI Blank-File OPPE + Mistake Log Retests) — ${nextPythonSkill.title}`,
            linkedSkillId: nextPythonSkill.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '14:00 – 17:00',
            hours: 3,
            mode: 'lecture',
            title: `${activeSprint.shortName}: ${nextStep.title}`,
            linkedSkillId: nextSprintTechSkill?.id,
            linkedSprintStepId: nextStep.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '18:00 – 18:30',
            hours: 0.5,
            mode: 'english',
            title:
              '30m Active Spoken English (10m No-Subtitle Listening + Explain 1 Solved Problem Aloud)',
            linkedSkillId: nextEnglishSkill?.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '20:00 – 21:30',
            hours: 1.5,
            mode: 'revision',
            title: `Revision & Docs Check: ${activeSprint.bestRevisionDoc.label}`,
            linkedSkillId: nextSprintTechSkill?.id,
            done: false,
          },
        ]
      : [
          {
            id: makeId(),
            timeSlot: '07:00 – 11:00',
            hours: 4,
            mode: 'lecture',
            title: `${activeSprint.shortName} Lecture Block — ${nextStep.title}`,
            linkedSkillId: nextSprintTechSkill?.id,
            linkedSprintStepId: nextStep.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '13:00 – 17:00',
            hours: 4,
            mode: 'cold-practice',
            title: `Cold Practice Arena (0% AI): ${activeSprint.bestPracticeArena.label}`,
            linkedSkillId: nextSprintTechSkill?.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '18:00 – 18:30',
            hours: 0.5,
            mode: 'english',
            title:
              '30m Unscripted Spoken English — Explain Today’s Core Concept Aloud',
            linkedSkillId: nextEnglishSkill?.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '20:00 – 21:30',
            hours: 1.5,
            mode: 'revision',
            title: `World-Expert Docs & PYQ Revision: ${activeSprint.bestRevisionDoc.label}`,
            linkedSkillId: nextSprintTechSkill?.id,
            done: false,
          },
        ];

    onUpdateDayItems(selectedDateKey, [...items, ...generated]);
  }

  function handleCarryOverYesterday() {
    if (yesterdayUnfinished.length === 0) return;
    playClickSfx();
    const cloned = yesterdayUnfinished.map((it) => ({
      ...it,
      id: makeId(),
      done: false,
    }));
    onUpdateDayItems(selectedDateKey, [...items, ...cloned]);
  }

  function handleToggleDone(itemId: string) {
    const next = items.map((it) =>
      it.id === itemId ? { ...it, done: !it.done } : it
    );
    const toggled = next.find((it) => it.id === itemId);
    onUpdateDayItems(selectedDateKey, next);

    if (toggled?.done) {
      if (next.length > 0 && next.every((it) => it.done)) {
        playBossVictorySfx();
        spawnPixelConfetti();
      } else {
        playQuestClearSfx();
      }
    } else {
      playClickSfx();
    }
  }

  function handleMove(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    playClickSfx();
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onUpdateDayItems(selectedDateKey, copy);
  }

  function handleDelete(itemId: string) {
    playClickSfx();
    onUpdateDayItems(
      selectedDateKey,
      items.filter((it) => it.id !== itemId)
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Top Daily Quest & Date Switcher Banner */}
      <div className="rpg-boss p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] tracking-wider text-[#ffcf56]">
              <Sun className="h-3.5 w-3.5" />
              DAILY LEARNING COMMAND BOARD • SCHEDULE WHAT YOU NEED TO LEARN TODAY
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              {isToday
                ? `Today’s Study Schedule — ${formatPrettyDateKey(selectedDateKey)}`
                : isTomorrow
                ? `Tomorrow’s Study Schedule — ${formatPrettyDateKey(selectedDateKey)}`
                : `Study Schedule — ${formatPrettyDateKey(selectedDateKey)}`}
            </h1>
          </div>

          {/* Date Controls (Single Clean Row on Mobile & Desktop) */}
          <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-1.5">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onSelectDateKey(shiftDateKey(selectedDateKey, -1));
              }}
              className="inline-flex items-center justify-center gap-1 rounded-xl border-2 border-[#3d6b70] bg-[#0b1b1e] px-2.5 py-1.5 text-xs font-bold text-[#cde3df] hover:text-white"
              aria-label="Previous Day"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onSelectDateKey(todayKey);
              }}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 rounded-xl border-2 px-3 py-1.5 font-pixel text-[10px] font-bold ${
                isToday
                  ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32]'
                  : 'border-[#3d6b70] bg-[#0b1b1e] text-[#cde3df] hover:text-white'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              TODAY
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onSelectDateKey(tomorrowKey);
              }}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 rounded-xl border-2 px-3 py-1.5 font-pixel text-[10px] font-bold ${
                isTomorrow
                  ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32]'
                  : 'border-[#3d6b70] bg-[#0b1b1e] text-[#cde3df] hover:text-white'
              }`}
            >
              TOMORROW
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onSelectDateKey(shiftDateKey(selectedDateKey, 1));
              }}
              className="inline-flex items-center justify-center gap-1 rounded-xl border-2 border-[#3d6b70] bg-[#0b1b1e] px-2.5 py-1.5 text-xs font-bold text-[#cde3df] hover:text-white"
              aria-label="Next Day"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Daily Capacity & Progress Bar (Compact 2-col on mobile, 3-col on desktop) */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div className="rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] p-3">
            <div className="font-pixel text-[8px] sm:text-[9px] text-[#b8dad5]">
              PLANNED (13H CAP)
            </div>
            <div
              className={`mt-1 font-pixel text-xs sm:text-base font-bold ${
                totalHours > 13 ? 'text-[#ff8f6b]' : 'text-[#ffcf56]'
              }`}
            >
              {totalHours.toFixed(1)}h{' '}
              {totalHours > 13 ? '• OVER CAP' : '• OK'}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] p-3">
            <div className="font-pixel text-[8px] sm:text-[9px] text-[#b8dad5]">
              COMPLETED
            </div>
            <div className="mt-1 font-pixel text-xs sm:text-base font-bold text-[#a6e22e]">
              {completedHours.toFixed(1)} / {totalHours.toFixed(1)}h
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] p-3 space-y-1.5">
            <div className="flex justify-between font-pixel text-[9px] text-[#b8dad5]">
              <span>BLOCKS CLEARED</span>
              <span>
                {doneCount}/{items.length} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#355c61] bg-[#142e32]">
              <div
                className="h-full bg-[#a6e22e] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick 1-Click Generators */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleAutoFillFromSprint}
            className="rpg-btn-gold inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
          >
            <Zap className="h-3.5 w-3.5" />
            Auto-Fill Day From Locked Sprint (#{activeSprint.orderNumber}{' '}
            {activeSprint.shortName})
          </button>

          {yesterdayUnfinished.length > 0 && (
            <button
              type="button"
              onClick={handleCarryOverYesterday}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#ffcf56] bg-[#0b1b1e] px-3 py-1.5 text-xs font-bold text-[#ffcf56] hover:bg-[#173338]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Carry Over {yesterdayUnfinished.length} Unfinished From Yesterday
            </button>
          )}

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onUpdateDayItems(selectedDateKey, []);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[#4a7479] px-3 py-1.5 text-xs font-bold text-[#cde3df] hover:bg-[#19373c]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Day
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 2. Left Column: Add a Study Block Composer */}
        <form
          onSubmit={handleAddBlock}
          className="rpg-card p-5 space-y-4 lg:col-span-5 self-start"
        >
          <div>
            <div className="font-pixel text-[10px] text-[#0b6b58]">
              ➕ ADD STUDY BLOCK FOR {isToday ? 'TODAY' : formatPrettyDateKey(selectedDateKey).toUpperCase()}
            </div>
            <h2 className="text-lg font-extrabold text-[#142e32]">
              What Do You Need to Learn?
            </h2>
          </div>

          <div className="space-y-1.5">
            <label className="block font-pixel text-[9px] text-[#355256]">
              1. LINK A SKILL (OPTIONAL — AUTO-ATTACHES LECTURE / DOCS / PRACTICE LINKS!)
            </label>
            <input
              type="text"
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              placeholder="Filter skills (e.g. DBMS, Flask, T10, Python, English)..."
              className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-1.5 text-xs font-medium text-[#142e32] focus:border-[#142e32] focus:outline-none"
            />
            <select
              value={linkedSkillId}
              onChange={(e) => {
                const nextId = e.target.value;
                setLinkedSkillId(nextId);
                if (nextId && !title.trim()) {
                  const sk = ALL_SKILLS.find((s) => s.id === nextId);
                  if (sk) setTitle(`${sk.title}`);
                }
              }}
              className="w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold text-[#142e32]"
            >
              <option value="">— Custom Topic (No Specific Skill Link) —</option>
              {selectableSkills.map((sk) => {
                const inActiveSprint = activeSprint.linkedSkillIds.includes(
                  sk.id
                );
                return (
                  <option key={sk.id} value={sk.id}>
                    {inActiveSprint ? '⚡ ' : ''}
                    {sk.id} • {sk.title} ({sk.subjectGroup})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-pixel text-[9px] text-[#355256]">
              2. EXACT GOAL / LECTURES / PROBLEMS TO FINISH TODAY
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. IITM DBMS Week 4 Joins + Solve 15 PGExercises cold"
              className="w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3.5 py-2 text-xs font-semibold text-[#142e32] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <label className="block font-pixel text-[9px] text-[#355256]">
                3. TIME WINDOW
              </label>
              <input
                type="text"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                placeholder="07:00 – 10:00"
                className="w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold text-[#142e32]"
              />
              <div className="flex flex-wrap gap-1 pt-0.5">
                {['06:30 – 10:00', '10:30 – 13:00', '14:00 – 17:00', '19:30 – 22:00'].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTimeSlot(preset)}
                      className="rounded border border-[#c7d2c9] bg-[#faf7ef] px-1.5 py-0.5 text-[10px] font-bold text-[#355256] hover:border-[#142e32]"
                    >
                      {preset}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-pixel text-[9px] text-[#355256]">
                4. DURATION (HRS)
              </label>
              <select
                value={String(hours)}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold text-[#142e32]"
              >
                <option value="0.5">0.5 hr (30 mins)</option>
                <option value="1">1.0 hr</option>
                <option value="1.5">1.5 hrs</option>
                <option value="2">2.0 hrs</option>
                <option value="2.5">2.5 hrs</option>
                <option value="3">3.0 hrs</option>
                <option value="4">4.0 hrs</option>
                <option value="5">5.0 hrs</option>
                <option value="5.5">5.5 hrs</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-pixel text-[9px] text-[#355256]">
              5. STUDY BLOCK TYPE
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(MODE_META) as DailyBlockMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-xl border-2 px-2.5 py-1 text-[11px] font-extrabold transition ${
                    mode === m
                      ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32] shadow-[0_2px_0_#142e32]'
                      : 'border-[#c7d2c9] bg-[#faf7ef] text-[#355256] hover:border-[#142e32]'
                  }`}
                >
                  {MODE_META[m].label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="rpg-btn-primary w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Add Block to {isToday ? 'Today’s' : 'Day’s'} Schedule
          </button>
        </form>

        {/* 3. Right Column: Today's Scheduled Quest Timeline */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rpg-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-pixel text-[10px] text-[#0b6b58]">
                  📋 SCHEDULED STUDY BLOCKS ({doneCount}/{items.length} COMPLETED)
                </div>
                <h2 className="text-lg font-extrabold text-[#142e32]">
                  {isToday ? 'Today’s' : formatPrettyDateKey(selectedDateKey)}{' '}
                  Execution Queue
                </h2>
              </div>
              <span className="rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3 py-1 font-pixel text-[10px] font-bold text-[#142e32]">
                {totalHours.toFixed(1)} HRS TOTAL
              </span>
            </div>

            {items.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-[#b8c6bc] bg-[#faf7ef] p-6 text-center space-y-3">
                <p className="text-sm font-extrabold text-[#142e32]">
                  Nothing scheduled for {formatPrettyDateKey(selectedDateKey)} yet.
                </p>
                <p className="text-xs font-medium text-[#4a666a]">
                  Add your exact study blocks on the left, click{' '}
                  <strong>Auto-Fill Day From Locked Sprint</strong> above, or tap{' '}
                  <strong>☀️ + Today</strong> on any skill across the roadmap!
                </p>
                <button
                  type="button"
                  onClick={handleAutoFillFromSprint}
                  className="rpg-btn-gold inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                >
                  <Zap className="h-3.5 w-3.5" />
                  Load 4-Block Schedule From #{activeSprint.orderNumber}{' '}
                  {activeSprint.shortName}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item, idx) => {
                  const meta = MODE_META[item.mode] || MODE_META.lecture;
                  const sk = item.linkedSkillId
                    ? ALL_SKILLS.find((s) => s.id === item.linkedSkillId)
                    : undefined;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border-2 p-4 space-y-2.5 transition ${
                        item.done
                          ? 'border-[#0b6b58] bg-[#ecf8f1]'
                          : 'border-[#142e32] bg-[#fffdf8] shadow-[0_3px_0_#142e32]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#142e32] bg-[#ffcf56] px-2 py-0.5 font-pixel text-[10px] font-bold text-[#142e32]">
                              <Clock className="h-3 w-3" />
                              {item.timeSlot} ({item.hours}h)
                            </span>
                            <span
                              className={`rounded-md border border-[#142e32]/40 px-2 py-0.5 font-pixel text-[9px] font-bold ${meta.badgeBg} ${meta.badgeText}`}
                            >
                              {meta.label}
                            </span>
                            {sk && (
                              <button
                                type="button"
                                onClick={() => {
                                  playClickSfx();
                                  onOpenSkill(sk);
                                }}
                                className="rounded-md border border-[#142e32] bg-[#faf7ef] px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32] hover:bg-[#ffcf56]"
                              >
                                {sk.id} • {sk.subjectGroup}
                              </button>
                            )}
                          </div>

                          <div
                            className={`text-sm sm:text-base font-extrabold ${
                              item.done
                                ? 'line-through text-[#3f645c]'
                                : 'text-[#142e32]'
                            }`}
                          >
                            {item.title}
                          </div>
                        </div>

                        {/* Reorder / Delete / Complete Controls */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMove(idx, -1)}
                            disabled={idx === 0}
                            title="Move Up"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#c7d2c9] bg-white text-[#355256] hover:border-[#142e32] disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(idx, 1)}
                            disabled={idx === items.length - 1}
                            title="Move Down"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#c7d2c9] bg-white text-[#355256] hover:border-[#142e32] disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Remove Block"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3c2c2] bg-white text-[#9e2a2b] hover:bg-[#fff0f0]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleDone(item.id)}
                            title={
                              item.done
                                ? 'Mark Unfinished'
                                : 'Mark Study Block Complete!'
                            }
                            className={`ml-1 flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#142e32] transition ${
                              item.done
                                ? 'bg-[#a6e22e] shadow-[0_2px_0_#142e32]'
                                : 'bg-[#faf7ef] hover:bg-[#e5e0d0]'
                            }`}
                          >
                            <Check
                              className="h-4 w-4 stroke-[3] text-[#142e32]"
                              style={{ opacity: item.done ? 1 : 0.25 }}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Auto-Attached 3-Slot Resource Quick Links When Linked to a Skill */}
                      {sk && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e0d0] pt-2 text-[11px] font-bold">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <a
                              href={sk.lectureSource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-md border border-[#142e32] bg-[#132c30] px-2 py-0.5 text-[#ffcf56] hover:bg-[#1f4248]"
                            >
                              🎥 Lecture ({sk.lectureSource.expertOrOrg}) ↗
                            </a>
                            <a
                              href={sk.revisionResource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-md border border-[#d4c4f7] bg-[#f6f1ff] px-2 py-0.5 text-[#5e2ca5]"
                            >
                              📖 Revision ↗
                            </a>
                            <a
                              href={sk.practiceResource.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-md border border-[#b9dfd0] bg-[#ecf8f1] px-2 py-0.5 text-[#0b6b58]"
                            >
                              ⚔️ Practice ↗
                            </a>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              playClickSfx();
                              onOpenSkill(sk);
                            }}
                            className="font-pixel text-[9px] text-[#567175] hover:text-[#142e32]"
                          >
                            OPEN SKILL CARD →
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* End-of-Day Reflection / Mistake Log Note */}
          <div className="rpg-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="daily-reflection"
                className="font-pixel text-[10px] text-[#0b6b58]"
              >
                🌙 END-OF-DAY ACCOUNTABILITY NOTE ({formatPrettyDateKey(selectedDateKey)})
              </label>
              <span className="font-pixel text-[9px] text-[#567175]">
                AUTO-SAVED
              </span>
            </div>
            <textarea
              id="daily-reflection"
              rows={2}
              value={reflection}
              onChange={(e) =>
                onUpdateDayReflection(selectedDateKey, e.target.value)
              }
              placeholder="What did I solve cold without AI today? What mistake needs a Day-2 retest, and what is #1 tomorrow morning?"
              className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3.5 py-2 text-xs font-medium text-[#142e32] focus:border-[#142e32] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
