'use client';

import React, { useState } from 'react';
import { COURSE_SPRINT_PACKS } from '@/data/sprintPacks';
import { ALL_SKILLS } from '@/data/softSkills';
import {
  playBossVictorySfx,
  playClickSfx,
  playQuestClearSfx,
  playTravelSfx,
  spawnPixelConfetti,
} from '@/lib/gameSfx';
import {
  CourseSprintPack,
  RoadmapSaveState,
  RoadmapSkill,
  SkillStatus,
} from '@/types/roadmap';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  Lock,
  Sun,
  Swords,
  Video,
  X,
  Zap,
} from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onLockSprint: (sprintId: string) => void;
  onToggleSprintStep: (stepId: string, nextDone: boolean) => void;
  onOpenSkill: (skill: RoadmapSkill) => void;
  onQuickToggleSkillDone: (skillId: string, next: SkillStatus) => void;
  onScheduleStepToday: (
    title: string,
    linkedSkillId?: string,
    stepId?: string
  ) => void;
}

type SprintSubTab = 'steps' | 'resources' | 'skills';

export default function AggressiveSprintScreen({
  state,
  onLockSprint,
  onToggleSprintStep,
  onOpenSkill,
  onQuickToggleSkillDone,
  onScheduleStepToday,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(
    state.activeSprintId || 'SP-01'
  );
  const [showSprintPicker, setShowSprintPicker] = useState(false);
  const [showWhyBox, setShowWhyBox] = useState(false);
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<SprintSubTab>('steps');

  const preJan25Packs = COURSE_SPRINT_PACKS.filter(
    (p) => p.tier === 'pre-jan25-blitz'
  );
  const soloCoursePacks = COURSE_SPRINT_PACKS.filter(
    (p) => p.tier === 'solo-course-sprint'
  );

  const sprint: CourseSprintPack =
    COURSE_SPRINT_PACKS.find((p) => p.id === selectedId) ||
    COURSE_SPRINT_PACKS[0];

  const linkedSkills = sprint.linkedSkillIds
    .map((id) => ALL_SKILLS.find((s) => s.id === id))
    .filter((s): s is RoadmapSkill => Boolean(s));

  const stepsDoneCount = sprint.steps.filter((st) =>
    Boolean(state.sprintStepDone[st.id])
  ).length;
  const skillsDoneCount = linkedSkills.filter(
    (sk) => state.skillStatus[sk.id] === 'done'
  ).length;

  const totalUnits = sprint.steps.length + linkedSkills.length;
  const completedUnits = stepsDoneCount + skillsDoneCount;
  const pct =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  function renderPickerRow(pack: CourseSprintPack) {
    const active = pack.id === sprint.id;
    const isLocked = pack.id === state.activeSprintId;
    const stDone = pack.steps.filter((s) =>
      Boolean(state.sprintStepDone[s.id])
    ).length;

    return (
      <button
        key={pack.id}
        type="button"
        onClick={() => {
          playClickSfx();
          setSelectedId(pack.id);
          setShowSprintPicker(false);
        }}
        className={`w-full rounded-2xl border-2 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
          active
            ? 'border-[#142e32] bg-[#ffcf56]'
            : 'border-[#c7d2c9] bg-[#fffdf8] hover:border-[#142e32]'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-pixel text-[9px] font-bold text-[#142e32]">
              #{pack.orderNumber}
            </span>
            {isLocked && (
              <span className="rounded bg-[#142e32] px-1.5 py-0.5 font-pixel text-[8px] text-[#ffcf56]">
                LOCKED
              </span>
            )}
            <span className="truncate text-[10px] font-semibold text-[#567175]">
              {pack.targetWindow.split('(')[0].trim()}
            </span>
          </div>
          <div className="truncate text-xs sm:text-sm font-extrabold text-[#142e32]">
            {pack.shortName}
          </div>
        </div>

        <span className="shrink-0 rounded-lg border border-[#142e32] bg-white px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
          {stDone}/{pack.steps.length}
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. Compact Course Sprint Selector Header (Tap to Open 15-Sprint Picker Modal!) */}
      <div className="rpg-boss p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 font-pixel text-[9px] text-[#ffcf56]">
            <Zap className="h-3.5 w-3.5" />
            1-BY-1 SOLO SPRINT MODE • SPRINT #{sprint.orderNumber} OF 15
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setShowSprintPicker(true);
            }}
            className="rpg-btn-gold inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            Switch Course Sprint (15)
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <div>
          <h1 className="text-base sm:text-xl font-extrabold text-white">
            {sprint.title}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#cde3df]">
            <span>📅 {sprint.targetWindow}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-[#c3ed92]">
              <Clock className="h-3 w-3" /> {sprint.dailyHours}
            </span>
          </div>
        </div>

        {/* Progress + Lock Action + Why Accordion */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {state.activeSprintId === sprint.id ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#a6e22e] px-3 py-1.5 font-pixel text-[9px] font-bold text-[#142e32]">
              <Lock className="h-3 w-3" />
              LOCKED AS ACTIVE FOCUS ★
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                playTravelSfx();
                onLockSprint(sprint.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#ffcf56] bg-[#0b1b1e] px-3 py-1.5 text-xs font-extrabold text-[#ffcf56]"
            >
              <Lock className="h-3.5 w-3.5" />
              Lock This Sprint as My Active Focus
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setShowWhyBox((v) => !v);
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#cde3df] hover:text-white"
          >
            {showWhyBox ? 'Hide Strategy' : 'Why This Order & Goal'}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                showWhyBox ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {showWhyBox && (
          <div className="rounded-2xl border border-[#355c61] bg-[#0b1b1e] p-3.5 space-y-1.5 text-xs text-[#d7ece8]">
            <p>
              <strong className="text-[#ffcf56]">Why This Sequence:</strong>{' '}
              {sprint.whyThisOrder}
            </p>
            <p>
              <strong className="text-[#a6e22e]">100% Done When:</strong>{' '}
              {sprint.completionTarget}
            </p>
          </div>
        )}

        <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#355c61] bg-[#0b1b1e]">
          <div
            className="h-full bg-[#a6e22e] transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* 2. Clean 3-Tab Cockpit Switcher (Steps | 3 Resources | Linked Skills — Zero Long Scroll!) */}
      <div className="rpg-card p-4 space-y-3.5">
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#faf7ef] p-1">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setSubTab('steps');
            }}
            className={`rounded-lg px-2 py-2 text-xs font-extrabold transition ${
              subTab === 'steps'
                ? 'bg-[#0b6b58] text-white shadow-[0_2px_0_#142e32]'
                : 'text-[#355256]'
            }`}
          >
            ⚡ Steps ({stepsDoneCount}/{sprint.steps.length})
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setSubTab('resources');
            }}
            className={`rounded-lg px-2 py-2 text-xs font-extrabold transition ${
              subTab === 'resources'
                ? 'bg-[#ffcf56] text-[#142e32] shadow-[0_2px_0_#142e32]'
                : 'text-[#355256]'
            }`}
          >
            🎥 3 Resources
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setSubTab('skills');
            }}
            className={`rounded-lg px-2 py-2 text-xs font-extrabold transition ${
              subTab === 'skills'
                ? 'bg-[#0b6b58] text-white shadow-[0_2px_0_#142e32]'
                : 'text-[#355256]'
            }`}
          >
            🏆 Skills ({skillsDoneCount}/{linkedSkills.length})
          </button>
        </div>

        {/* SUB-TAB 1: Compact Click-to-Expand Sprint Steps */}
        {subTab === 'steps' && (
          <div className="space-y-2">
            <div className="font-pixel text-[9px] text-[#567175]">
              TAP A STEP FOR DELIVERABLE &amp; +TODAY • TAP ✓ WHEN CLEARED
            </div>
            {sprint.steps.map((step, idx) => {
              const isDone = Boolean(state.sprintStepDone[step.id]);
              const isOpen = expandedStepId === step.id;

              return (
                <div
                  key={step.id}
                  className={`rounded-2xl border-2 transition ${
                    isDone
                      ? 'border-[#0b6b58] bg-[#ecf8f1]'
                      : 'border-[#c7d2c9] bg-[#fffdf8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5 px-3.5 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSfx();
                        setExpandedStepId(isOpen ? null : step.id);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="rounded border border-[#142e32] bg-[#ffcf56] px-1.5 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                          STEP {idx + 1} • {step.dayWindow.toUpperCase()}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#142e32]">
                        <span>{step.title}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-[#567175] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !isDone;
                        onToggleSprintStep(step.id, next);
                        if (next) {
                          if (stepsDoneCount + 1 === sprint.steps.length) {
                            playBossVictorySfx();
                            spawnPixelConfetti();
                          } else {
                            playQuestClearSfx();
                          }
                        } else {
                          playClickSfx();
                        }
                      }}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#142e32] ${
                        isDone
                          ? 'bg-[#a6e22e] shadow-[0_2px_0_#142e32]'
                          : 'bg-[#faf7ef]'
                      }`}
                    >
                      <Check
                        className="h-4 w-4 stroke-[3] text-[#142e32]"
                        style={{ opacity: isDone ? 1 : 0.25 }}
                      />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="border-t border-[#e5e0d0] bg-[#faf7ef] px-3.5 py-2.5 space-y-2 rounded-b-2xl">
                      <p className="text-xs font-medium text-[#355256]">
                        <strong>Proof of Completion:</strong> {step.deliverable}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSfx();
                          onScheduleStepToday(
                            `${sprint.shortName}: ${step.title}`,
                            sprint.linkedSkillIds[0],
                            step.id
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border-2 border-[#142e32] bg-[#fff3c4] px-3 py-1 text-xs font-extrabold text-[#142e32] hover:bg-[#ffcf56]"
                      >
                        <Sun className="h-3.5 w-3.5" />
                        Add This Step to Today’s Plan
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* SUB-TAB 2: Strict 3-Slot Course Resources */}
        {subTab === 'resources' && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-2xl border-2 border-[#142e32] bg-[#132c30] p-4 text-white space-y-2">
              <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#ffcf56]">
                <Video className="h-3.5 w-3.5" />
                1. SINGLE LECTURE TEACHER
              </div>
              <div className="text-xs font-extrabold">
                {sprint.oneLectureTeacher.label}
              </div>
              <div className="font-pixel text-[9px] text-[#c3ed92]">
                {sprint.oneLectureTeacher.expertOrOrg}
              </div>
              <p className="text-[11px] text-[#cde3df]">
                {sprint.oneLectureTeacher.note}
              </p>
              <a
                href={sprint.oneLectureTeacher.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rpg-btn-gold inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                Open Lecture <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="rounded-2xl border-2 border-[#142e32] bg-[#f6f1ff] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#5e2ca5]">
                <BookOpen className="h-3.5 w-3.5" />
                2. WORLD-EXPERT REVISION
              </div>
              <div className="text-xs font-extrabold text-[#142e32]">
                {sprint.bestRevisionDoc.label}
              </div>
              <div className="font-pixel text-[9px] text-[#5e2ca5]">
                {sprint.bestRevisionDoc.expertOrOrg}
              </div>
              <p className="text-[11px] text-[#355256]">
                {sprint.bestRevisionDoc.note}
              </p>
              <a
                href={sprint.bestRevisionDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                Open Docs <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="rounded-2xl border-2 border-[#142e32] bg-[#ecf8f1] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#0b6b58]">
                <Swords className="h-3.5 w-3.5" />
                3. HANDS-ON PRACTICE ARENA
              </div>
              <div className="text-xs font-extrabold text-[#142e32]">
                {sprint.bestPracticeArena.label}
              </div>
              <div className="font-pixel text-[9px] text-[#0b6b58]">
                {sprint.bestPracticeArena.expertOrOrg}
              </div>
              <p className="text-[11px] text-[#355256]">
                {sprint.bestPracticeArena.note}
              </p>
              <a
                href={sprint.bestPracticeArena.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                Open Practice <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: Compact Linked Roadmap Skills (Tap -> Opens Full Skill Modal) */}
        {subTab === 'skills' && (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {linkedSkills.map((sk) => {
              const st = state.skillStatus[sk.id] || 'todo';
              return (
                <div
                  key={sk.id}
                  className={`rounded-2xl border-2 px-3.5 py-2.5 flex items-center justify-between gap-2.5 ${
                    st === 'done'
                      ? 'border-[#0b6b58] bg-[#ecf8f1]'
                      : 'border-[#c7d2c9] bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      onOpenSkill(sk);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="rounded border border-[#142e32] bg-[#ffcf56] px-1.5 py-0.5 font-pixel text-[9px] font-bold">
                        {sk.id}
                      </span>
                      <span className="truncate font-pixel text-[8px] text-[#0b6b58]">
                        {sk.subjectGroup}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#142e32]">
                      <span className="line-clamp-1">{sk.title}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#567175]" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const next: SkillStatus = st === 'done' ? 'todo' : 'done';
                      if (next === 'done') playQuestClearSfx();
                      else playClickSfx();
                      onQuickToggleSkillDone(sk.id, next);
                    }}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#142e32] ${
                      st === 'done' ? 'bg-[#a6e22e]' : 'bg-[#faf7ef]'
                    }`}
                  >
                    <Check
                      className="h-4 w-4 stroke-[3] text-[#142e32]"
                      style={{ opacity: st === 'done' ? 1 : 0.25 }}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Click-to-Open 15-Sprint Picker Modal */}
      {showSprintPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1d20]/70 p-4 backdrop-blur-xs"
          onClick={() => setShowSprintPicker(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="rpg-card max-h-[88vh] w-full max-w-xl overflow-y-auto p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-pixel text-[9px] text-[#0b6b58]">
                  ⚡ CHOOSE 1 COURSE SPRINT AT A TIME
                </div>
                <h2 className="text-lg font-extrabold text-[#142e32]">
                  Select Your Solo Course Sprint
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSprintPicker(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#142e32] bg-[#faf7ef]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1 font-pixel text-[9px] font-bold text-[#b35c00]">
                <Flame className="h-3.5 w-3.5" />
                PART 1: PRE-25-JAN AGGRESSIVE BLITZ (#01 → #05)
              </div>
              <div className="space-y-1.5">
                {preJan25Packs.map(renderPickerRow)}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="font-pixel text-[9px] font-bold text-[#0b6b58]">
                ⛰️ PART 2: 2027–2029 SOLO COURSE SPRINTS (#06 → #15)
              </div>
              <div className="space-y-1.5">
                {soloCoursePacks.map(renderPickerRow)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
