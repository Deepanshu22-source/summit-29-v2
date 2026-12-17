'use client';

import React from 'react';
import { WHOLE_SUBJECT_GUIDES } from '@/data/campsAndGuides';
import { ALL_SKILLS } from '@/data/softSkills';
import { playClickSfx } from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill } from '@/types/roadmap';
import {
  BookOpen,
  ExternalLink,
  Flame,
  GraduationCap,
  ShieldCheck,
  Swords,
  Video,
} from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onOpenSkill: (skill: RoadmapSkill) => void;
}

export default function WholeSubjectsScreen({ state, onOpenSkill }: Props) {
  return (
    <div className="space-y-6">
      <div className="rpg-card p-6 space-y-2">
        <div className="font-pixel text-xs text-[#0b6b58]">
          📚 14 WHOLE-SUBJECT MASTER GUIDES • STRICT 1-TEACHER-PER-SUBJECT SYSTEM
        </div>
        <h1 className="text-2xl font-extrabold text-[#142e32]">
          1 Subject = 1 Single Lecture Teacher (0% → 100%) + World-Expert Revision + Practice
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#355256]">
          Never mix two video teachers on the same subject. Every subject below locks onto <strong>ONE single primary lecture teacher from start to finish</strong> (aligned with your <strong>Krish Naik UDS 3.0 batch</strong> and <strong>IIT Madras BS degree</strong>), paired with the <strong>#1 world-expert reading/revision guide</strong> and <strong>#1 hands-on practice arena</strong>.
        </p>
      </div>

      <div className="space-y-4">
        {WHOLE_SUBJECT_GUIDES.map((guide) => {
          const linkedSkills = guide.linkedSkillIds
            .map((id) => ALL_SKILLS.find((s) => s.id === id))
            .filter((s): s is RoadmapSkill => Boolean(s));
          const doneCount = linkedSkills.filter(
            (s) => state.skillStatus[s.id] === 'done'
          ).length;

          return (
            <div key={guide.id} className="rpg-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-0.5 font-pixel text-[10px] font-bold">
                      {guide.timelineWindow}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-[#0b6b58] bg-[#dff3e8] px-2.5 py-0.5 text-xs font-bold text-[#0b6b58]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {guide.futureProofVerdict}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#142e32]">
                    {guide.subject}
                  </h2>
                </div>

                {linkedSkills.length > 0 && (
                  <div className="rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3 py-1.5 font-pixel text-[10px] text-[#142e32]">
                    {doneCount}/{linkedSkills.length} MASTERED
                  </div>
                )}
              </div>

              {/* Strict 3-Slot Global Expert Stack */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {/* 1. Single Lecture Teacher */}
                <div className="rounded-2xl border-2 border-[#142e32] bg-[#132c30] p-4 text-white flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#ffcf56]">
                      <Video className="h-3.5 w-3.5" />
                      1. SINGLE LECTURE TEACHER
                    </div>
                    <div className="text-xs font-extrabold text-white">
                      {guide.oneLectureTeacher.label}
                    </div>
                    <div className="font-pixel text-[9px] text-[#c3ed92]">
                      {guide.oneLectureTeacher.expertOrOrg}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#cde3df]">
                      {guide.oneLectureTeacher.note}
                    </p>
                  </div>
                  <div>
                    <a
                      href={guide.oneLectureTeacher.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playClickSfx()}
                      className="rpg-btn-gold inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
                    >
                      Open Lecture Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {/* 2. Best World-Expert Revision */}
                <div className="rounded-2xl border-2 border-[#142e32] bg-[#f6f1ff] p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#5e2ca5]">
                      <BookOpen className="h-3.5 w-3.5" />
                      2. WORLD-EXPERT REVISION
                    </div>
                    <div className="text-xs font-extrabold text-[#142e32]">
                      {guide.bestRevisionDoc.label}
                    </div>
                    <div className="font-pixel text-[9px] text-[#5e2ca5]">
                      {guide.bestRevisionDoc.expertOrOrg}
                    </div>
                    <p className="text-[11px] font-medium leading-relaxed text-[#355256]">
                      {guide.bestRevisionDoc.note}
                    </p>
                  </div>
                  <div>
                    <a
                      href={guide.bestRevisionDoc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playClickSfx()}
                      className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
                    >
                      Open Revision Docs <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                {/* 3. Best Hands-On Practice Arena */}
                <div className="rounded-2xl border-2 border-[#142e32] bg-[#ecf8f1] p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#0b6b58]">
                      <Swords className="h-3.5 w-3.5" />
                      3. HANDS-ON PRACTICE ARENA
                    </div>
                    <div className="text-xs font-extrabold text-[#142e32]">
                      {guide.bestPracticeArena.label}
                    </div>
                    <div className="font-pixel text-[9px] text-[#0b6b58]">
                      {guide.bestPracticeArena.expertOrOrg}
                    </div>
                    <p className="text-[11px] font-medium leading-relaxed text-[#355256]">
                      {guide.bestPracticeArena.note}
                    </p>
                  </div>
                  <div>
                    <a
                      href={guide.bestPracticeArena.url}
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

              {/* Owned Ecosystem Alignment: UDS 3.0 + IITM BS */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-[#142e32] bg-[#fff5e4] p-3.5 space-y-1">
                  <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#b35c00]">
                    <Flame className="h-3.5 w-3.5" />
                    KRISH NAIK UDS 3.0 BATCH ALIGNMENT
                  </div>
                  <p className="text-xs font-bold leading-relaxed text-[#142e32]">
                    {guide.uds3Path}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#142e32] bg-[#e6f3ff] p-3.5 space-y-1">
                  <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#0f5499]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    IIT MADRAS BS COLLEGE ALIGNMENT
                  </div>
                  <p className="text-xs font-bold leading-relaxed text-[#142e32]">
                    {guide.iitmPath}
                  </p>
                </div>
              </div>

              {/* Anti-Duplication Execution Rule */}
              <div className="rounded-2xl border-2 border-[#0b6b58] bg-[#e6f5ed] p-3.5 text-xs font-semibold text-[#093d32]">
                <strong>📌 Exact Anti-Confusion Rule:</strong> {guide.noConfusionRule}
              </div>

              {/* Linked Skills Jump Chips */}
              {linkedSkills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="font-pixel text-[9px] text-[#567175] mr-1">
                    SKILLS LOCKED TO THIS TEACHER:
                  </span>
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
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                          done
                            ? 'border-[#142e32] bg-[#a6e22e] text-[#142e32]'
                            : 'border-[#142e32] bg-[#faf7ef] text-[#142e32] hover:bg-[#ffcf56]'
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
          );
        })}
      </div>
    </div>
  );
}
