'use client';

import React from 'react';
import { CAMPS } from '@/data/campsAndGuides';
import { playClickSfx, playQuestClearSfx, spawnPixelConfetti } from '@/lib/gameSfx';
import { RoadmapSkill, SkillStatus } from '@/types/roadmap';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  GraduationCap,
  Sparkles,
  Sun,
  Swords,
  Video,
  X,
} from 'lucide-react';

interface Props {
  skill: RoadmapSkill | null;
  status: SkillStatus;
  note: string;
  isScheduledToday?: boolean;
  onClose: () => void;
  onChangeStatus: (skillId: string, next: SkillStatus) => void;
  onChangeNote: (skillId: string, note: string) => void;
  onAddToToday?: (skill: RoadmapSkill) => void;
}

export default function SkillDetailModal({
  skill,
  status,
  note,
  isScheduledToday,
  onClose,
  onChangeStatus,
  onChangeNote,
  onAddToToday,
}: Props) {
  if (!skill) return null;
  const camp = CAMPS[skill.campId] || CAMPS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1d20]/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="rpg-card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-0.5 font-pixel text-[10px] font-bold text-[#142e32]">
                {skill.id} • CAMP {camp.number} ({camp.dates})
              </span>
              <span className="rounded-lg border border-[#142e32] bg-[#faf7ef] px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                📚 {skill.subjectGroup.toUpperCase()}
              </span>
              <span className="rounded-lg border border-[#0b6b58] bg-[#dff3e8] px-2 py-0.5 font-pixel text-[9px] text-[#0b6b58]">
                {skill.track === 'technical' ? '⚙️ TECHNICAL' : '🗣️ SOFT SKILL'}
              </span>
              <span className="rounded-lg border border-[#5e2ca5] bg-[#efe3ff] px-2 py-0.5 font-pixel text-[9px] text-[#5e2ca5]">
                ★ {skill.futureTag.toUpperCase()}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#142e32]">
              {skill.title}
            </h2>
            <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#355256]">
              {skill.whatToMaster}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              onClose();
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#142e32] bg-[#faf7ef] text-[#142e32] hover:bg-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* SLOT 1: ONE SINGLE LECTURE TEACHER (0% -> 100%) */}
        <div className="rpg-boss p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] tracking-wider text-[#ffcf56]">
              <Video className="h-3.5 w-3.5" />
              1. SINGLE LECTURE TEACHER (0% → 100% • DO NOT MIX TEACHERS)
            </span>
            <span className="rounded-md border border-[#3d6b70] bg-[#0b1b1e] px-2 py-0.5 font-pixel text-[9px] text-[#c3ed92]">
              {skill.lectureSource.expertOrOrg}
            </span>
          </div>
          <div className="text-base sm:text-lg font-extrabold text-white">
            {skill.lectureSource.label}
          </div>
          <p className="text-xs leading-relaxed text-[#cde3df]">
            {skill.lectureSource.note}
          </p>
          <div className="pt-1">
            <a
              href={skill.lectureSource.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                playClickSfx();
                if (status === 'todo') {
                  onChangeStatus(skill.id, 'studying');
                }
              }}
              className="rpg-btn-gold inline-flex items-center gap-2 px-4 py-2 text-xs"
            >
              Open Lecture Course
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* SLOTS 2 & 3: WORLD-EXPERT REVISION + HANDS-ON PRACTICE ARENA */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Slot 2: Revision / Reading */}
          <div className="rounded-2xl border-2 border-[#142e32] bg-[#f6f1ff] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#5e2ca5]">
                <BookOpen className="h-3.5 w-3.5" />
                2. WORLD-EXPERT REVISION &amp; DOCS
              </div>
              <div className="text-xs font-extrabold text-[#142e32]">
                {skill.revisionResource.label}
              </div>
              <div className="font-pixel text-[9px] text-[#5e2ca5]">
                EXPERT: {skill.revisionResource.expertOrOrg}
              </div>
              <p className="text-[11px] font-medium leading-relaxed text-[#355256]">
                {skill.revisionResource.note}
              </p>
            </div>
            <div>
              <a
                href={skill.revisionResource.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSfx()}
                className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                Open Revision Docs
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Slot 3: Hands-On Practice Arena */}
          <div className="rounded-2xl border-2 border-[#142e32] bg-[#ecf8f1] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#0b6b58]">
                <Swords className="h-3.5 w-3.5" />
                3. HANDS-ON PRACTICE ARENA
              </div>
              <div className="text-xs font-extrabold text-[#142e32]">
                {skill.practiceResource.label}
              </div>
              <div className="font-pixel text-[9px] text-[#0b6b58]">
                ARENA: {skill.practiceResource.expertOrOrg}
              </div>
              <p className="text-[11px] font-medium leading-relaxed text-[#355256]">
                {skill.practiceResource.note}
              </p>
            </div>
            <div>
              <a
                href={skill.practiceResource.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSfx()}
                className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                Open Practice Lab
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Ecosystem Sync: Krish Naik UDS 3.0 + IITM BS College */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-[#142e32] bg-[#fff5e4] p-4 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#b35c00]">
              <Flame className="h-3.5 w-3.5" />
              KRISH NAIK UDS 3.0 BATCH MATCH
            </div>
            <p className="text-xs font-bold leading-relaxed text-[#142e32]">
              {skill.udsMatch}
            </p>
            <a
              href="https://www.krishnaik.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#b35c00] hover:underline"
            >
              Open UDS 3.0 Dashboard ↗
            </a>
          </div>

          <div className="rounded-2xl border-2 border-[#142e32] bg-[#e6f3ff] p-4 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#0f5499]">
              <GraduationCap className="h-3.5 w-3.5" />
              IIT MADRAS BS COLLEGE MATCH
            </div>
            <p className="text-xs font-bold leading-relaxed text-[#142e32]">
              {skill.iitmMatch}
            </p>
            <a
              href="https://study.iitm.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#0f5499] hover:underline"
            >
              Open IITM Portal ↗
            </a>
          </div>
        </div>

        {/* Anti-Confusion Execution Rule */}
        <div className="rounded-2xl border-2 border-[#0b6b58] bg-[#e6f5ed] p-4">
          <div className="font-pixel text-[10px] text-[#0b6b58]">
            📌 ANTI-CONFUSION RULE (HOW LECTURE + REVISION + PRACTICE WORK TOGETHER)
          </div>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-[#093d32]">
            {skill.executionRule}
          </p>
        </div>

        {/* Personal Checkpoint Bookmark */}
        <div className="rounded-2xl border-2 border-[#c7d2c9] bg-white p-4 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="checkpoint-note"
              className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#142e32]"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#0b6b58]" />
              MY LECTURE / PRACTICE CHECKPOINT (AUTO-SAVED)
            </label>
            <span className="font-pixel text-[9px] text-[#0b6b58]">SAVED LOCALLY</span>
          </div>
          <input
            id="checkpoint-note"
            type="text"
            value={note}
            onChange={(e) => onChangeNote(skill.id, e.target.value)}
            placeholder="e.g. UDS 3.0 Lecture 14 done • CS50P Set 3 solved..."
            className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3.5 py-2 text-xs font-medium text-[#142e32] focus:border-[#142e32] focus:outline-none"
          />
        </div>

        {/* Progress Status Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#e5e0d0] pt-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onChangeStatus(skill.id, 'todo');
              }}
              className={`rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                status === 'todo'
                  ? 'border-[#142e32] bg-[#e5e0d0] text-[#142e32]'
                  : 'border-[#c7d2c9] bg-white text-[#567175]'
              }`}
            >
              ○ Not Started
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onChangeStatus(skill.id, 'studying');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold ${
                status === 'studying'
                  ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32] shadow-[0_2px_0_#142e32]'
                  : 'border-[#c7d2c9] bg-white text-[#142e32]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Studying Now
            </button>

            {onAddToToday && (
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  onAddToToday(skill);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold ${
                  isScheduledToday
                    ? 'border-[#0b6b58] bg-[#dff3e8] text-[#0b6b58]'
                    : 'border-[#142e32] bg-[#fff3c4] text-[#142e32] hover:bg-[#ffcf56]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                {isScheduledToday ? '✓ In Today’s Schedule' : '+ Schedule Today'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onChangeStatus(skill.id, 'done');
                playQuestClearSfx();
                spawnPixelConfetti();
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-4 py-2 text-xs font-extrabold ${
                status === 'done'
                  ? 'border-[#142e32] bg-[#a6e22e] text-[#142e32] shadow-[0_2px_0_#142e32]'
                  : 'rpg-btn-primary'
              }`}
            >
              {status === 'done' ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Mastered (+25 XP ★)
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Mark Mastered (+25 XP)
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
