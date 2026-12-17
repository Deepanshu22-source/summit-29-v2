'use client';

import React from 'react';
import { WHOLE_SUBJECT_GUIDES } from '@/data/campsAndGuides';
import { ALL_SKILLS } from '@/data/softSkills';
import { playClickSfx } from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill } from '@/types/roadmap';
import { ExternalLink, Flame, GraduationCap, ShieldCheck } from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onOpenSkill: (skill: RoadmapSkill) => void;
}

export default function WholeSubjectsScreen({ state, onOpenSkill }: Props) {
  return (
    <div className="space-y-6">
      <div className="rpg-card p-6 space-y-2">
        <div className="font-pixel text-xs text-[#0b6b58]">
          📚 COMPLETE END-TO-END SUBJECT MASTER GUIDES (2026–2029)
        </div>
        <h1 className="text-2xl font-extrabold text-[#142e32]">
          One Subject → Complete Best Path (UDS 3.0 + IITM BS + Best Global Resource)
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#355256]">
          Whenever you start a major subject (like Complete Python, SQL, DSA, ML, Deep Learning, GenAI/Agents, MLOps, or Spoken English), follow its 3-way match below so your <strong>Krish Naik UDS 3.0 batch</strong> and <strong>IIT Madras BS degree</strong> reinforce each other without watching duplicate beginner playlists.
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

              {/* 3-Way Match Grid */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-2xl border-2 border-[#142e32] bg-[#fff5e4] p-4 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#b35c00]">
                    <Flame className="h-3.5 w-3.5" />
                    KRISH NAIK UDS 3.0 BATCH
                  </div>
                  <p className="text-xs font-bold leading-relaxed text-[#142e32]">
                    {guide.uds3Path}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#142e32] bg-[#e6f3ff] p-4 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#0f5499]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    IIT MADRAS BS COLLEGE
                  </div>
                  <p className="text-xs font-bold leading-relaxed text-[#142e32]">
                    {guide.iitmPath}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#142e32] bg-[#132c30] p-4 text-white space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="font-pixel text-[10px] text-[#ffcf56]">
                      🏆 BEST COMPLETE RESOURCE
                    </div>
                    <div className="mt-1 text-xs font-extrabold text-white">
                      {guide.bestExternalComplete.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#b8dad5]">
                      {guide.bestExternalComplete.provider}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={guide.bestExternalComplete.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rpg-btn-gold inline-flex items-center gap-1 px-3 py-1.5 text-[11px]"
                    >
                      Open Course <ExternalLink className="h-3 w-3" />
                    </a>
                    {guide.backupExternal && (
                      <a
                        href={guide.backupExternal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-[#5e858a] px-2.5 py-1.5 text-[11px] font-bold text-[#d9ece9] hover:bg-[#1f4248]"
                      >
                        Backup ({guide.backupExternal.provider}) ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Anti-Duplication Execution Rule */}
              <div className="rounded-2xl border-2 border-[#0b6b58] bg-[#e6f5ed] p-3.5 text-xs font-semibold text-[#093d32]">
                <strong>📌 Exact Execution Rule:</strong> {guide.noConfusionRule}
              </div>

              {/* Linked Skills Jump Chips */}
              {linkedSkills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="font-pixel text-[9px] text-[#567175] mr-1">
                    SKILLS IN THIS SUBJECT:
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
