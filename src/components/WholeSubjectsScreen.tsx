'use client';

import React, { useState } from 'react';
import { WHOLE_SUBJECT_GUIDES } from '@/data/campsAndGuides';
import { ALL_SKILLS } from '@/data/softSkills';
import { playClickSfx } from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill } from '@/types/roadmap';
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  Flame,
  GraduationCap,
  Swords,
  Video,
} from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onOpenSkill: (skill: RoadmapSkill) => void;
}

export default function WholeSubjectsScreen({ state, onOpenSkill }: Props) {
  const [openGuideId, setOpenGuideId] = useState<string | null>(
    WHOLE_SUBJECT_GUIDES[0]?.id || null
  );

  return (
    <div className="space-y-3.5">
      <div className="rpg-card p-4 space-y-1">
        <div className="font-pixel text-[10px] text-[#0b6b58]">
          📚 14 WHOLE-SUBJECT MASTER GUIDES • TAP ANY SUBJECT TO OPEN
        </div>
        <h1 className="text-base sm:text-xl font-extrabold text-[#142e32]">
          1 Subject = 1 Single Teacher + World-Expert Revision + Practice
        </h1>
      </div>

      <div className="space-y-2.5">
        {WHOLE_SUBJECT_GUIDES.map((guide) => {
          const linkedSkills = guide.linkedSkillIds
            .map((id) => ALL_SKILLS.find((s) => s.id === id))
            .filter((s): s is RoadmapSkill => Boolean(s));
          const doneCount = linkedSkills.filter(
            (s) => state.skillStatus[s.id] === 'done'
          ).length;
          const isOpen = openGuideId === guide.id;

          return (
            <div key={guide.id} className="rpg-card overflow-hidden">
              {/* Compact Click-to-Open Header Row */}
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setOpenGuideId(isOpen ? null : guide.id);
                }}
                className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition ${
                  isOpen
                    ? 'bg-[#fff3c4] border-b-2 border-[#142e32]'
                    : 'hover:bg-[#faf7ef]'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded border border-[#142e32] bg-[#ffcf56] px-1.5 py-0.5 font-pixel text-[9px] font-bold">
                      {guide.timelineWindow}
                    </span>
                    <span className="truncate font-pixel text-[9px] text-[#0b6b58]">
                      🎥 {guide.oneLectureTeacher.expertOrOrg}
                    </span>
                  </div>
                  <div className="text-xs sm:text-base font-extrabold text-[#142e32]">
                    {guide.subject}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {linkedSkills.length > 0 && (
                    <span className="rounded-lg border border-[#142e32] bg-white px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                      {doneCount}/{linkedSkills.length}
                    </span>
                  )}
                  <ChevronRight
                    className={`h-4 w-4 text-[#142e32] transition-transform ${
                      isOpen ? 'rotate-90' : ''
                    }`}
                  />
                </div>
              </button>

              {/* Expanded Subject Details */}
              {isOpen && (
                <div className="p-4 space-y-3.5 bg-[#faf7ef]">
                  {/* Strict 3-Slot Global Expert Stack */}
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                    <div className="rounded-2xl border-2 border-[#142e32] bg-[#132c30] p-3.5 text-white flex flex-col justify-between gap-2.5">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 font-pixel text-[9px] text-[#ffcf56]">
                          <Video className="h-3.5 w-3.5" />
                          1. SINGLE LECTURE TEACHER
                        </div>
                        <div className="text-xs font-extrabold">
                          {guide.oneLectureTeacher.label}
                        </div>
                        <div className="font-pixel text-[9px] text-[#c3ed92]">
                          {guide.oneLectureTeacher.expertOrOrg}
                        </div>
                        <p className="text-[11px] text-[#cde3df]">
                          {guide.oneLectureTeacher.note}
                        </p>
                      </div>
                      <div>
                        <a
                          href={guide.oneLectureTeacher.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rpg-btn-gold inline-flex items-center gap-1 px-3 py-1.5 text-[11px]"
                        >
                          Open Lecture <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    <div className="rounded-2xl border-2 border-[#142e32] bg-[#f6f1ff] p-3.5 flex flex-col justify-between gap-2.5">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 font-pixel text-[9px] text-[#5e2ca5]">
                          <BookOpen className="h-3.5 w-3.5" />
                          2. WORLD-EXPERT REVISION
                        </div>
                        <div className="text-xs font-extrabold text-[#142e32]">
                          {guide.bestRevisionDoc.label}
                        </div>
                        <div className="font-pixel text-[9px] text-[#5e2ca5]">
                          {guide.bestRevisionDoc.expertOrOrg}
                        </div>
                        <p className="text-[11px] text-[#355256]">
                          {guide.bestRevisionDoc.note}
                        </p>
                      </div>
                      <div>
                        <a
                          href={guide.bestRevisionDoc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rpg-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-[11px]"
                        >
                          Open Revision <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>

                    <div className="rounded-2xl border-2 border-[#142e32] bg-[#ecf8f1] p-3.5 flex flex-col justify-between gap-2.5">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 font-pixel text-[9px] text-[#0b6b58]">
                          <Swords className="h-3.5 w-3.5" />
                          3. HANDS-ON PRACTICE ARENA
                        </div>
                        <div className="text-xs font-extrabold text-[#142e32]">
                          {guide.bestPracticeArena.label}
                        </div>
                        <div className="font-pixel text-[9px] text-[#0b6b58]">
                          {guide.bestPracticeArena.expertOrOrg}
                        </div>
                        <p className="text-[11px] text-[#355256]">
                          {guide.bestPracticeArena.note}
                        </p>
                      </div>
                      <div>
                        <a
                          href={guide.bestPracticeArena.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rpg-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-[11px]"
                        >
                          Open Practice <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* UDS 3.0 + IITM Alignment */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#142e32] bg-[#fff5e4] p-3 space-y-1">
                      <div className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#b35c00]">
                        <Flame className="h-3 w-3" /> KRISH NAIK UDS 3.0
                      </div>
                      <p className="text-xs font-bold text-[#142e32]">
                        {guide.uds3Path}
                      </p>
                    </div>

                    <div className="rounded-xl border border-[#142e32] bg-[#e6f3ff] p-3 space-y-1">
                      <div className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#0f5499]">
                        <GraduationCap className="h-3 w-3" /> IIT MADRAS BS
                      </div>
                      <p className="text-xs font-bold text-[#142e32]">
                        {guide.iitmPath}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#0b6b58] bg-[#e6f5ed] p-3 text-xs font-semibold text-[#093d32]">
                    <strong>📌 Execution Rule:</strong> {guide.noConfusionRule}
                  </div>

                  {/* Linked Skills Jump Chips */}
                  {linkedSkills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {linkedSkills.map((sk) => {
                        const done = state.skillStatus[sk.id] === 'done';
                        return (
                          <button
                            key={sk.id}
                            type="button"
                            onClick={() => {
                              playClickSfx();
                              onOpenSkill(sk);
                            }}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                              done
                                ? 'border-[#142e32] bg-[#a6e22e] text-[#142e32]'
                                : 'border-[#142e32] bg-white text-[#142e32] hover:bg-[#ffcf56]'
                            }`}
                          >
                            {done ? '★ ' : ''}
                            {sk.id}: {sk.title}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
