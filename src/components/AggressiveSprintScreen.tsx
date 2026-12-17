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
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  ExternalLink,
  Flame,
  Lock,
  ShieldCheck,
  Sun,
  Swords,
  Video,
  Zap,
} from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onLockSprint: (sprintId: string) => void;
  onToggleSprintStep: (stepId: string, nextDone: boolean) => void;
  onOpenSkill: (skill: RoadmapSkill) => void;
  onQuickToggleSkillDone: (skillId: string, next: SkillStatus) => void;
  onScheduleStepToday: (title: string, linkedSkillId?: string, stepId?: string) => void;
}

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

  const preJan25Packs = COURSE_SPRINT_PACKS.filter(
    (p) => p.tier === 'pre-jan25-blitz'
  );
  const soloCoursePacks = COURSE_SPRINT_PACKS.filter(
    (p) => p.tier === 'solo-course-sprint'
  );

  const sprint: CourseSprintPack =
    COURSE_SPRINT_PACKS.find((p) => p.id === selectedId) ||
    COURSE_SPRINT_PACKS[0];

  const lockedSprint =
    COURSE_SPRINT_PACKS.find((p) => p.id === state.activeSprintId) ||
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
  const pct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const currentIndex = COURSE_SPRINT_PACKS.findIndex((p) => p.id === sprint.id);
  const nextSprint =
    currentIndex >= 0 && currentIndex + 1 < COURSE_SPRINT_PACKS.length
      ? COURSE_SPRINT_PACKS[currentIndex + 1]
      : null;

  function renderPackButton(pack: CourseSprintPack) {
    const active = pack.id === sprint.id;
    const isLockedFocus = pack.id === state.activeSprintId;
    const stDone = pack.steps.filter((s) =>
      Boolean(state.sprintStepDone[s.id])
    ).length;
    const skDone = pack.linkedSkillIds.filter(
      (id) => state.skillStatus[id] === 'done'
    ).length;
    const allClear =
      stDone === pack.steps.length && skDone === pack.linkedSkillIds.length;

    return (
      <button
        key={pack.id}
        type="button"
        onClick={() => {
          playClickSfx();
          setSelectedId(pack.id);
        }}
        className={`rounded-2xl border-2 p-3 text-left transition hover:-translate-y-0.5 ${
          active
            ? 'border-[#142e32] bg-[#ffcf56] shadow-[0_3px_0_#142e32]'
            : allClear
            ? 'border-[#0b6b58] bg-[#ecf8f1]'
            : 'border-[#c7d2c9] bg-[#fffdf8] hover:border-[#142e32]'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="font-pixel text-[9px] font-bold text-[#142e32]">
            #{pack.orderNumber}
          </span>
          <div className="flex items-center gap-1">
            {isLockedFocus && (
              <span className="rounded bg-[#142e32] px-1.5 py-0.5 font-pixel text-[8px] text-[#ffcf56]">
                LOCKED
              </span>
            )}
            <span className="font-pixel text-[9px] text-[#355256]">
              {stDone}/{pack.steps.length}
            </span>
          </div>
        </div>
        <div className="mt-1 truncate text-xs font-extrabold text-[#142e32]">
          {pack.shortName}
        </div>
        <div className="mt-0.5 truncate text-[10px] font-medium text-[#4a666a]">
          {pack.targetWindow.split('(')[0].trim()}
        </div>
      </button>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Anti-Overload Doctrine Header */}
      <div className="rpg-boss p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] tracking-wider text-[#ffcf56]">
            <Zap className="h-3.5 w-3.5" />
            AGGRESSIVE 1-BY-1 SOLO SPRINT MODE • ZERO PARALLEL OVERLOAD
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold text-white">
            Lock ONE Subject → Crush It Aggressively Start-to-Finish → Lock the Next
          </h1>
          <p className="text-xs font-medium text-[#cde3df]">
            Fixes calendar-camp scattering: pick any single IITM BS or UDS 3.0 course below, execute its day-by-day milestones in one unbroken streak, and auto-sync <strong>+25 XP</strong> per skill to your main Mountain Map.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClickSfx();
            setSelectedId(lockedSprint.id);
          }}
          className="rounded-2xl border-2 border-[#ffcf56] bg-[#0b1b1e] px-4 py-2.5 text-left transition hover:bg-[#122a2e]"
        >
          <div className="font-pixel text-[9px] text-[#ffcf56]">
            🔒 YOUR ACTIVE SOLO LOCK
          </div>
          <div className="mt-0.5 text-xs font-extrabold text-white">
            #{lockedSprint.orderNumber}: {lockedSprint.shortName}
          </div>
        </button>
      </div>

      {/* 2. Queue A: Pre-25-Jan Aggressive 4-Subject + Python Exam Blitz */}
      <div className="rpg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] font-bold text-[#b35c00]">
            <Flame className="h-3.5 w-3.5" />
            PART 1: PRE-25-JAN AGGRESSIVE BLITZ QUEUE (18 DEC 2026 → 25 JAN 2027 • RUN IN STRICT ORDER 01 → 05)
          </div>
          <span className="font-pixel text-[9px] text-[#0b6b58]">
            PRE-CRUSHES PYTHON + BDM + MLF + DBMS + MAD 1
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {preJan25Packs.map(renderPackButton)}
        </div>
      </div>

      {/* 3. Queue B: Full 2027-2029 Solo Course Sprints */}
      <div className="rpg-card p-5 space-y-3">
        <div className="font-pixel text-[10px] font-bold text-[#0b6b58]">
          ⛰️ PART 2: 2027–2029 SOLO COURSE SPRINTS (PICK ANY 1 IITM / UDS 3.0 SUBJECT &amp; CRUSH 0% → 100%)
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {soloCoursePacks.map(renderPackButton)}
        </div>
      </div>

      {/* 4. Focused Single-Subject Execution Cockpit */}
      <div className="rpg-card p-6 space-y-6 border-[3px] border-[#142e32]">
        {/* Sprint Header & Lock Button */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#e5e0d0] pb-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-0.5 font-pixel text-[10px] font-bold text-[#142e32]">
                SPRINT #{sprint.orderNumber} • {sprint.targetWindow}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#0b6b58] bg-[#dff3e8] px-2.5 py-0.5 text-xs font-extrabold text-[#0b6b58]">
                <Clock className="h-3.5 w-3.5" />
                {sprint.dailyHours}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#142e32]">
              {sprint.title}
            </h2>

            <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#355256]">
              <strong>Why This Sequence Works:</strong> {sprint.whyThisOrder}
            </p>

            <div className="inline-flex items-start gap-1.5 rounded-xl border-2 border-[#0b6b58] bg-[#e6f5ed] px-3 py-2 text-xs font-bold text-[#093d32]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0b6b58]" />
              <span>
                <strong>Done When:</strong> {sprint.completionTarget}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-2.5 min-w-[210px]">
            {state.activeSprintId === sprint.id ? (
              <span className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#a6e22e] px-4 py-2 font-pixel text-[10px] font-bold text-[#142e32] shadow-[0_2px_0_#142e32]">
                <Lock className="h-3.5 w-3.5" />
                LOCKED AS CURRENT FOCUS ★
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTravelSfx();
                  onLockSprint(sprint.id);
                }}
                className="rpg-btn-gold inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs"
              >
                <Lock className="h-3.5 w-3.5" />
                Lock as My Solo Focus
              </button>
            )}

            {nextSprint && (
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setSelectedId(nextSprint.id);
                }}
                className="rpg-btn-ghost inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[11px]"
              >
                Next: #{nextSprint.orderNumber} {nextSprint.shortName}
                <ArrowRight className="h-3 w-3" />
              </button>
            )}

            <div className="w-full space-y-1 pt-1">
              <div className="flex justify-between font-pixel text-[9px] text-[#355256]">
                <span>SPRINT COMPLETION</span>
                <span>{pct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#142e32] bg-[#e5e0d0]">
                <div
                  className="h-full bg-[#0b6b58] transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Strict 3-Slot Course Resources */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-2xl border-2 border-[#142e32] bg-[#132c30] p-4 text-white flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#ffcf56]">
                <Video className="h-3.5 w-3.5" />
                1. SINGLE LECTURE TEACHER
              </div>
              <div className="text-xs font-extrabold text-white">
                {sprint.oneLectureTeacher.label}
              </div>
              <div className="font-pixel text-[9px] text-[#c3ed92]">
                {sprint.oneLectureTeacher.expertOrOrg}
              </div>
              <p className="text-[11px] leading-relaxed text-[#cde3df]">
                {sprint.oneLectureTeacher.note}
              </p>
            </div>
            <div>
              <a
                href={sprint.oneLectureTeacher.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSfx()}
                className="rpg-btn-gold inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
              >
                Open Lecture Course <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#142e32] bg-[#f6f1ff] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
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
              <p className="text-[11px] font-medium leading-relaxed text-[#355256]">
                {sprint.bestRevisionDoc.note}
              </p>
            </div>
            <div>
              <a
                href={sprint.bestRevisionDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSfx()}
                className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
              >
                Open Revision Docs <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#142e32] bg-[#ecf8f1] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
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
              <p className="text-[11px] font-medium leading-relaxed text-[#355256]">
                {sprint.bestPracticeArena.note}
              </p>
            </div>
            <div>
              <a
                href={sprint.bestPracticeArena.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSfx()}
                className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
              >
                Open Practice Arena <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Ordered Day-by-Day / Week-by-Week Aggressive Execution Steps */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-pixel text-xs text-[#142e32]">
              ⚡ STEP-BY-STEP AGGRESSIVE EXECUTION PLAN ({stepsDoneCount}/{sprint.steps.length} CLEARED)
            </h3>
          </div>

          <div className="space-y-2.5">
            {sprint.steps.map((step, idx) => {
              const isDone = Boolean(state.sprintStepDone[step.id]);
              return (
                <div
                  key={step.id}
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
                  className={`cursor-pointer rounded-2xl border-2 p-4 flex items-start justify-between gap-3 transition ${
                    isDone
                      ? 'border-[#0b6b58] bg-[#ecf8f1]'
                      : 'border-[#c7d2c9] bg-[#fffdf8] hover:border-[#142e32]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-[#142e32] bg-[#ffcf56] px-2 py-0.5 font-pixel text-[10px] font-bold text-[#142e32]">
                        STEP {idx + 1} • {step.dayWindow.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playClickSfx();
                          onScheduleStepToday(
                            `${sprint.shortName}: ${step.title}`,
                            sprint.linkedSkillIds[0],
                            step.id
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-[#142e32] bg-[#fff3c4] px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32] hover:bg-[#ffcf56]"
                      >
                        <Sun className="h-3 w-3" />+ TODAY
                      </button>
                    </div>
                    <div className="text-sm font-extrabold text-[#142e32]">
                      {step.title}
                    </div>
                    <p className="text-xs font-medium text-[#355256]">
                      <strong>Proof of Completion:</strong> {step.deliverable}
                    </p>
                  </div>

                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#142e32] ${
                      isDone
                        ? 'bg-[#a6e22e] shadow-[0_2px_0_#142e32]'
                        : 'bg-[#faf7ef]'
                    }`}
                  >
                    <Check
                      className="h-4 w-4 stroke-[3] text-[#142e32]"
                      style={{ opacity: isDone ? 1 : 0.25 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Linked Roadmap Skills (Auto-Syncs +25 XP With Main 146-Skill Mountain Map) */}
        <div className="space-y-3 border-t-2 border-[#e5e0d0] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-pixel text-xs text-[#0b6b58]">
              🏆 LINKED ROADMAP SKILLS IN THIS SPRINT ({skillsDoneCount}/{linkedSkills.length} MASTERED • AUTO-SYNCS +25 XP TO MAP)
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {linkedSkills.map((sk) => {
              const st = state.skillStatus[sk.id] || 'todo';
              return (
                <div
                  key={sk.id}
                  className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                    st === 'done'
                      ? 'border-[#0b6b58] bg-[#ecf8f1]'
                      : st === 'studying'
                      ? 'border-[#142e32] bg-[#fff9e6]'
                      : 'border-[#c7d2c9] bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSfx();
                        onOpenSkill(sk);
                      }}
                      className="text-left space-y-1 flex-1"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md border border-[#142e32] bg-[#ffcf56] px-2 py-0.5 font-pixel text-[10px] font-bold">
                          {sk.id}
                        </span>
                        <span className="font-pixel text-[9px] text-[#0b6b58]">
                          {sk.subjectGroup}
                        </span>
                      </div>
                      <div className="text-sm font-extrabold text-[#142e32]">
                        {sk.title}
                      </div>
                      <p className="text-xs font-medium text-[#425f63]">
                        {sk.whatToMaster}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next: SkillStatus = st === 'done' ? 'todo' : 'done';
                        if (next === 'done') playQuestClearSfx();
                        else playClickSfx();
                        onQuickToggleSkillDone(sk.id, next);
                      }}
                      title={st === 'done' ? 'Undo Mastered' : 'Mark Mastered (+25 XP)'}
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

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e0d0] pt-2 text-[11px] font-bold">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <a
                        href={sk.lectureSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-[#142e32] bg-[#132c30] px-2 py-0.5 text-[#ffcf56] hover:bg-[#1f4248]"
                      >
                        🎥 Lecture ↗
                      </a>
                      <a
                        href={sk.revisionResource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-[#d4c4f7] bg-[#f6f1ff] px-2 py-0.5 text-[#5e2ca5]"
                      >
                        📖 Docs ↗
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
                      CARD →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
