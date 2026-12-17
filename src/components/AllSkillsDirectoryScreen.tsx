'use client';

import React, { useMemo, useState } from 'react';
import { CAMPS } from '@/data/campsAndGuides';
import { ALL_SKILLS } from '@/data/softSkills';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill, SkillStatus } from '@/types/roadmap';
import { Check, ExternalLink, Search } from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onOpenSkill: (skill: RoadmapSkill) => void;
  onQuickToggleDone: (skillId: string, next: SkillStatus) => void;
  onAddSkillToToday: (skill: RoadmapSkill) => void;
}

export default function AllSkillsDirectoryScreen({
  state,
  onOpenSkill,
  onQuickToggleDone,
  onAddSkillToToday,
}: Props) {
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<'all' | 'technical' | 'soft'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'studying' | 'done'>('all');
  const [campFilter, setCampFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return ALL_SKILLS.filter((sk) => {
      if (trackFilter !== 'all' && sk.track !== trackFilter) return false;
      const st = state.skillStatus[sk.id] || 'todo';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (campFilter !== 'all' && String(sk.campId) !== campFilter) return false;
      if (terms.length > 0) {
        const hay = [
          sk.id,
          sk.subjectGroup,
          sk.title,
          sk.whatToMaster,
          sk.udsMatch,
          sk.iitmMatch,
          sk.lectureSource.label,
          sk.lectureSource.expertOrOrg,
          sk.revisionResource.label,
          sk.revisionResource.expertOrOrg,
          sk.practiceResource.label,
          sk.practiceResource.expertOrOrg,
          state.skillNotes[sk.id] || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
  }, [query, trackFilter, statusFilter, campFilter, state.skillStatus, state.skillNotes]);

  return (
    <div className="space-y-5">
      {/* Filter Header */}
      <div className="rpg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-pixel text-[10px] text-[#0b6b58]">
              ⚡ COMPLETE 2026–2029 SKILL MATRIX (76 TECHNICAL + 70 SOFT SKILLS)
            </div>
            <h1 className="text-xl font-extrabold text-[#142e32]">
              All 146 Skills • Locked 1 Lecture Teacher + Expert Revision + Practice
            </h1>
          </div>
          <span className="rounded-xl border-2 border-[#142e32] bg-[#ffcf56] px-3 py-1 font-pixel text-xs font-bold">
            {filtered.length} SHOWN
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#567175]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Python, Karpathy, CS50P, LangGraph, MCP, UDS 3.0, English..."
              className="w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] py-2 pl-9 pr-3 text-xs font-semibold text-[#142e32]"
            />
          </div>

          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value as 'all' | 'technical' | 'soft')}
            className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold md:col-span-2"
          >
            <option value="all">All Tracks (146)</option>
            <option value="technical">⚙️ Technical (76)</option>
            <option value="soft">🗣️ Soft Skills (70)</option>
          </select>

          <select
            value={campFilter}
            onChange={(e) => setCampFilter(e.target.value)}
            className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold md:col-span-3"
          >
            <option value="all">All 10 Timeline Camps</option>
            {CAMPS.map((c) => (
              <option key={c.id} value={String(c.id)}>
                L{c.number}: {c.name} ({c.dates})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'todo' | 'studying' | 'done')
            }
            className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold md:col-span-2"
          >
            <option value="all">Any Status</option>
            <option value="studying">◐ Studying Now</option>
            <option value="done">★ Mastered</option>
            <option value="todo">○ Remaining</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((sk) => {
          const st = state.skillStatus[sk.id] || 'todo';
          const camp = CAMPS[sk.campId];

          return (
            <div
              key={sk.id}
              className={`rpg-card p-4 flex flex-col justify-between gap-3 ${
                st === 'done'
                  ? 'bg-[#ecf8f1]'
                  : st === 'studying'
                  ? 'bg-[#fff9e6]'
                  : 'bg-[#fffdf8]'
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
                    <span className="font-pixel text-[9px] text-[#567175]">
                      L{camp.number} • {camp.dates}
                    </span>
                    <span className="rounded-md border border-[#142e32]/30 bg-[#f4efe2] px-1.5 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                      📚 {sk.subjectGroup}
                    </span>
                    <span className="rounded-md border border-[#c7d2c9] px-1.5 py-0.5 font-pixel text-[9px] text-[#0b6b58]">
                      {sk.futureTag}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-[#142e32]">{sk.title}</div>
                  <div className="text-[11px] font-semibold text-[#9e5200]">
                    🔥 {sk.udsMatch}
                  </div>
                  <div className="text-[11px] font-semibold text-[#0f5499]">
                    🎓 {sk.iitmMatch}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next: SkillStatus = st === 'done' ? 'todo' : 'done';
                    if (next === 'done') playQuestClearSfx();
                    else playClickSfx();
                    onQuickToggleDone(sk.id, next);
                  }}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#142e32] ${
                    st === 'done' ? 'bg-[#a6e22e]' : 'bg-[#faf7ef]'
                  }`}
                >
                  <Check
                    className="h-4 w-4 stroke-[3] text-[#142e32]"
                    style={{ opacity: st === 'done' ? 1 : 0.2 }}
                  />
                </button>
              </div>

              <div className="space-y-1.5 border-t border-[#e5e0d0] pt-2 text-xs">
                <a
                  href={sk.lectureSource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (st === 'todo') onQuickToggleDone(sk.id, 'studying');
                  }}
                  className="inline-flex items-center gap-1 font-extrabold text-[#0b6b58] hover:underline max-w-full"
                >
                  <span className="truncate">
                    🎥 {sk.lectureSource.expertOrOrg}: {sk.lectureSource.label}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    <a
                      href={sk.revisionResource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-[#d4c4f7] bg-[#f6f1ff] px-2 py-0.5 text-[#5e2ca5] hover:bg-[#ece2ff]"
                    >
                      📖 {sk.revisionResource.expertOrOrg} ↗
                    </a>
                    <a
                      href={sk.practiceResource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-[#b9dfd0] bg-[#ecf8f1] px-2 py-0.5 text-[#0b6b58] hover:bg-[#dcf2e6]"
                    >
                      ⚔️ {sk.practiceResource.expertOrOrg} ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSfx();
                        onAddSkillToToday(sk);
                      }}
                      className="rounded-md border border-[#142e32] bg-[#fff3c4] px-2 py-0.5 text-[#142e32] hover:bg-[#ffcf56]"
                    >
                      ☀️ + Today
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      onOpenSkill(sk);
                    }}
                    className="font-pixel text-[9px] text-[#567175] hover:text-[#142e32]"
                  >
                    OPEN CARD →
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
