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
import { formatPrettyDateKey, shiftDateKey } from '@/lib/roadmapStorage';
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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Moon,
  Plus,
  RotateCcw,
  Trash2,
  X,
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
  { label: string; shortLabel: string; badgeBg: string; badgeText: string }
> = {
  lecture: {
    label: '🎥 1-Teacher Lecture',
    shortLabel: '🎥 Lecture',
    badgeBg: 'bg-[#132c30]',
    badgeText: 'text-[#ffcf56]',
  },
  'cold-practice': {
    label: '⚔️ Cold Practice (0% AI)',
    shortLabel: '⚔️ Practice',
    badgeBg: 'bg-[#dff3e8]',
    badgeText: 'text-[#0b6b58]',
  },
  revision: {
    label: '📖 World-Expert Revision',
    shortLabel: '📖 Revision',
    badgeBg: 'bg-[#efe3ff]',
    badgeText: 'text-[#5e2ca5]',
  },
  college: {
    label: '🎓 IITM Exam / Assignment',
    shortLabel: '🎓 IITM',
    badgeBg: 'bg-[#e6f3ff]',
    badgeText: 'text-[#0f5499]',
  },
  english: {
    label: '🗣️ Spoken English Output',
    shortLabel: '🗣️ English',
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
  const [showAddModal, setShowAddModal] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [showReflection, setShowReflection] = useState(false);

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
    setShowAddModal(false);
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
            title: `Cold Python Exam Prep (0% AI) — ${nextPythonSkill.title}`,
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
            title: '30m Spoken English — Explain 1 Solved Problem Aloud',
            linkedSkillId: nextEnglishSkill?.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '20:00 – 21:30',
            hours: 1.5,
            mode: 'revision',
            title: `Revision: ${activeSprint.bestRevisionDoc.label}`,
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
            title: `${activeSprint.shortName} — ${nextStep.title}`,
            linkedSkillId: nextSprintTechSkill?.id,
            linkedSprintStepId: nextStep.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '13:00 – 17:00',
            hours: 4,
            mode: 'cold-practice',
            title: `Cold Practice: ${activeSprint.bestPracticeArena.label}`,
            linkedSkillId: nextSprintTechSkill?.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '18:00 – 18:30',
            hours: 0.5,
            mode: 'english',
            title: '30m Spoken English — Explain Today’s Topic Aloud',
            linkedSkillId: nextEnglishSkill?.id,
            done: false,
          },
          {
            id: makeId(),
            timeSlot: '20:00 – 21:30',
            hours: 1.5,
            mode: 'revision',
            title: `Docs & PYQs: ${activeSprint.bestRevisionDoc.label}`,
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
    <div className="space-y-4">
      {/* 1. Compact Daily Command Header */}
      <div className="rpg-boss p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-pixel text-[9px] text-[#ffcf56]">
              ☀️ {isToday ? 'TODAY’S PLAN' : isTomorrow ? 'TOMORROW’S PLAN' : 'DAILY PLAN'}
            </div>
            <h1 className="text-base sm:text-xl font-extrabold text-white">
              {formatPrettyDateKey(selectedDateKey)}
            </h1>
          </div>

          {/* Single-Row Date Switcher */}
          <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-1.5">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onSelectDateKey(shiftDateKey(selectedDateKey, -1));
              }}
              className="rounded-xl border-2 border-[#3d6b70] bg-[#0b1b1e] px-2.5 py-1.5 text-xs font-bold text-[#cde3df]"
              aria-label="Previous Day"
            >
              <ChevronLeft className="h-4 w-4" />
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
                  : 'border-[#3d6b70] bg-[#0b1b1e] text-[#cde3df]'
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
                  : 'border-[#3d6b70] bg-[#0b1b1e] text-[#cde3df]'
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
              className="rounded-xl border-2 border-[#3d6b70] bg-[#0b1b1e] px-2.5 py-1.5 text-xs font-bold text-[#cde3df]"
              aria-label="Next Day"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact Single Progress Bar */}
        <div className="rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] px-3.5 py-2.5 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-pixel text-[9px]">
            <span className={totalHours > 13 ? 'text-[#ff8f6b]' : 'text-[#ffcf56]'}>
              {completedHours.toFixed(1)} / {totalHours.toFixed(1)} HRS
              {totalHours > 13 ? ' (OVER 13H CAP!)' : ''}
            </span>
            <span className="text-[#a6e22e]">
              {doneCount}/{items.length} BLOCKS ({pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#355c61] bg-[#142e32]">
            <div
              className="h-full bg-[#a6e22e] transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Primary Action Buttons: Click "+ Add Study Block" to Open Composer Modal */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setShowAddModal(true);
            }}
            className="rpg-btn-gold inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
          >
            <Plus className="h-4 w-4" />
            Schedule Study Block
          </button>

          <button
            type="button"
            onClick={handleAutoFillFromSprint}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#3d6b70] bg-[#0b1b1e] px-3 py-1.5 text-xs font-extrabold text-[#ffcf56] hover:bg-[#163136]"
          >
            <Zap className="h-3.5 w-3.5" />
            Auto-Fill From #{activeSprint.orderNumber} {activeSprint.shortName}
          </button>

          {yesterdayUnfinished.length > 0 && (
            <button
              type="button"
              onClick={handleCarryOverYesterday}
              className="inline-flex items-center gap-1 rounded-xl border border-[#ffcf56] bg-[#0b1b1e] px-2.5 py-1.5 text-xs font-bold text-[#ffcf56]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Carry Over ({yesterdayUnfinished.length})
            </button>
          )}
        </div>
      </div>

      {/* 2. Scheduled Blocks List (Compact Click-to-Expand Rows — Right Above the Fold!) */}
      <div className="rpg-card p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-pixel text-[10px] text-[#0b6b58]">
            📋 TAP ANY BLOCK FOR LINKS &amp; OPTIONS
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onUpdateDayItems(selectedDateKey, []);
              }}
              className="font-pixel text-[9px] text-[#9e2a2b] hover:underline"
            >
              CLEAR ALL
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-[#b8c6bc] bg-[#faf7ef] p-5 text-center space-y-3">
            <p className="text-xs sm:text-sm font-extrabold text-[#142e32]">
              No blocks scheduled for {formatPrettyDateKey(selectedDateKey)} yet.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setShowAddModal(true);
                }}
                className="rpg-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Custom Block
              </button>
              <button
                type="button"
                onClick={handleAutoFillFromSprint}
                className="rpg-btn-gold inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Zap className="h-3.5 w-3.5" />
                Load #{activeSprint.orderNumber} {activeSprint.shortName}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item, idx) => {
              const meta = MODE_META[item.mode] || MODE_META.lecture;
              const sk = item.linkedSkillId
                ? ALL_SKILLS.find((s) => s.id === item.linkedSkillId)
                : undefined;
              const isOpen = expandedItemId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border-2 transition ${
                    item.done
                      ? 'border-[#0b6b58] bg-[#ecf8f1]'
                      : 'border-[#142e32] bg-[#fffdf8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5 px-3.5 py-3">
                    {/* Click Row -> Expands Resource Links & Controls */}
                    <button
                      type="button"
                      onClick={() => {
                        playClickSfx();
                        setExpandedItemId(isOpen ? null : item.id);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded border border-[#142e32] bg-[#ffcf56] px-1.5 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                          <Clock className="h-2.5 w-2.5" />
                          {item.timeSlot} ({item.hours}h)
                        </span>
                        <span
                          className={`rounded border border-[#142e32]/30 px-1.5 py-0.5 font-pixel text-[8px] font-bold ${meta.badgeBg} ${meta.badgeText}`}
                        >
                          {meta.shortLabel}
                        </span>
                      </div>

                      <div
                        className={`mt-1 flex items-center gap-1 text-xs sm:text-sm font-extrabold ${
                          item.done
                            ? 'line-through text-[#3f645c]'
                            : 'text-[#142e32]'
                        }`}
                      >
                        <span className="line-clamp-2">{item.title}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-[#567175] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {/* Direct Complete Check */}
                    <button
                      type="button"
                      onClick={() => handleToggleDone(item.id)}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#142e32] transition ${
                        item.done
                          ? 'bg-[#a6e22e] shadow-[0_2px_0_#142e32]'
                          : 'bg-[#faf7ef]'
                      }`}
                    >
                      <Check
                        className="h-4 w-4 stroke-[3] text-[#142e32]"
                        style={{ opacity: item.done ? 1 : 0.25 }}
                      />
                    </button>
                  </div>

                  {/* Expanded Tray: 3-Slot Links + Reorder/Delete */}
                  {isOpen && (
                    <div className="border-t border-[#e5e0d0] bg-[#faf7ef] px-3.5 py-2.5 space-y-2 rounded-b-2xl">
                      {sk && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                          <a
                            href={sk.lectureSource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-[#142e32] bg-[#132c30] px-2.5 py-1 text-[#ffcf56]"
                          >
                            🎥 Lecture ({sk.lectureSource.expertOrOrg}) ↗
                          </a>
                          <a
                            href={sk.revisionResource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-[#d4c4f7] bg-[#f6f1ff] px-2.5 py-1 text-[#5e2ca5]"
                          >
                            📖 Revision ↗
                          </a>
                          <a
                            href={sk.practiceResource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-[#b9dfd0] bg-[#ecf8f1] px-2.5 py-1 text-[#0b6b58]"
                          >
                            ⚔️ Practice ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              playClickSfx();
                              onOpenSkill(sk);
                            }}
                            className="rounded-lg border border-[#142e32] bg-white px-2.5 py-1 text-[#142e32]"
                          >
                            Full Card →
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-0.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleMove(idx, -1)}
                            disabled={idx === 0}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#c7d2c9] bg-white px-2 py-1 text-[11px] font-bold text-[#355256] disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" /> Up
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(idx, 1)}
                            disabled={idx === items.length - 1}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#c7d2c9] bg-white px-2 py-1 text-[11px] font-bold text-[#355256] disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" /> Down
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#e3c2c2] bg-white px-2.5 py-1 text-[11px] font-bold text-[#9e2a2b]"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Click-to-Open End-of-Day Reflection Accordion */}
      <div className="rpg-card overflow-hidden">
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            setShowReflection((v) => !v);
          }}
          className="w-full px-4 py-3 flex items-center justify-between text-left"
        >
          <span className="inline-flex items-center gap-2 font-pixel text-[10px] text-[#0b6b58]">
            <Moon className="h-3.5 w-3.5" />
            END-OF-DAY ACCOUNTABILITY NOTE {reflection ? '• SAVED ★' : ''}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#142e32] transition-transform ${
              showReflection ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showReflection && (
          <div className="border-t border-[#e5e0d0] p-4 bg-[#faf7ef]">
            <textarea
              rows={3}
              value={reflection}
              onChange={(e) =>
                onUpdateDayReflection(selectedDateKey, e.target.value)
              }
              placeholder="What did I solve cold without AI today? What mistake needs a Day-2 retest, and what is #1 tomorrow morning?"
              className="w-full rounded-xl border-2 border-[#c7d2c9] bg-white px-3.5 py-2 text-xs font-medium text-[#142e32] focus:border-[#142e32] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* 4. Click-to-Open "Schedule Study Block" Popup Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1d20]/70 p-4 backdrop-blur-xs"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddBlock}
            onClick={(e) => e.stopPropagation()}
            className="rpg-card max-h-[88vh] w-full max-w-lg overflow-y-auto p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-pixel text-[9px] text-[#0b6b58]">
                  ➕ SCHEDULE BLOCK • {formatPrettyDateKey(selectedDateKey).toUpperCase()}
                </div>
                <h2 className="text-lg font-extrabold text-[#142e32]">
                  What Do You Need to Learn?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#142e32] bg-[#faf7ef]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block font-pixel text-[9px] text-[#355256]">
                1. LINK A SKILL (OPTIONAL — ATTACHES LECTURE / DOCS / PRACTICE)
              </label>
              <input
                type="text"
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
                placeholder="Filter skills (DBMS, Flask, T10, Python, English)..."
                className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-1.5 text-xs font-medium text-[#142e32]"
              />
              <select
                value={linkedSkillId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setLinkedSkillId(nextId);
                  if (nextId && !title.trim()) {
                    const sk = ALL_SKILLS.find((s) => s.id === nextId);
                    if (sk) setTitle(sk.title);
                  }
                }}
                className="w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold text-[#142e32]"
              >
                <option value="">— Custom Topic (No Skill Link) —</option>
                {selectableSkills.map((sk) => (
                  <option key={sk.id} value={sk.id}>
                    {activeSprint.linkedSkillIds.includes(sk.id) ? '⚡ ' : ''}
                    {sk.id} • {sk.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block font-pixel text-[9px] text-[#355256]">
                2. EXACT GOAL / LECTURES / PROBLEMS
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. IITM DBMS Week 4 Joins + 15 PGExercises cold"
                className="w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3.5 py-2 text-xs font-semibold text-[#142e32]"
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
                  className="w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold text-[#142e32]"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-pixel text-[9px] text-[#355256]">
                  4. DURATION
                </label>
                <select
                  value={String(hours)}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold text-[#142e32]"
                >
                  <option value="0.5">0.5 hr</option>
                  <option value="1">1.0 hr</option>
                  <option value="1.5">1.5 hrs</option>
                  <option value="2">2.0 hrs</option>
                  <option value="3">3.0 hrs</option>
                  <option value="4">4.0 hrs</option>
                  <option value="5.5">5.5 hrs</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(MODE_META) as DailyBlockMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-xl border-2 px-2.5 py-1 text-[11px] font-extrabold ${
                    mode === m
                      ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32]'
                      : 'border-[#c7d2c9] bg-[#faf7ef] text-[#355256]'
                  }`}
                >
                  {MODE_META[m].shortLabel}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="rpg-btn-primary w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs"
            >
              <Plus className="h-4 w-4" />
              Save to Schedule
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
