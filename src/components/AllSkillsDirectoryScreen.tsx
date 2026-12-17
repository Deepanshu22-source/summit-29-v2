'use client';

import React, { useMemo, useState } from 'react';
import { CAMPS } from '@/data/campsAndGuides';
import { ALL_SKILLS } from '@/data/softSkills';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill, SkillStatus } from '@/types/roadmap';
import {
  Check,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';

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
  const [showFilters, setShowFilters] = useState(false);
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

  // Group by Camp so user can open/collapse camps or browse cleanly without 30,000px scroll!
  const [openCampGroup, setOpenCampGroup] = useState<number | null>(0);
  const isSearching =
    query.trim().length > 0 ||
    trackFilter !== 'all' ||
    statusFilter !== 'all' ||
    campFilter !== 'all';

  function renderSkillRow(sk: RoadmapSkill) {
    const st = state.skillStatus[sk.id] || 'todo';
    const camp = CAMPS[sk.campId];

    return (
      <div
        key={sk.id}
        className={`rounded-2xl border-2 px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition ${
          st === 'done'
            ? 'border-[#0b6b58] bg-[#ecf8f1]'
            : st === 'studying'
            ? 'border-[#142e32] bg-[#fff9e6]'
            : 'border-[#c7d2c9] bg-[#fffdf8] hover:border-[#142e32]'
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
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded border border-[#142e32] bg-[#ffcf56] px-1.5 py-0.5 font-pixel text-[9px] font-bold">
              {sk.id}
            </span>
            <span className="font-pixel text-[8px] text-[#567175]">
              L{camp.number}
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

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              onAddSkillToToday(sk);
            }}
            title="Schedule for Today"
            className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#142e32] bg-[#fff3c4] text-[#142e32] hover:bg-[#ffcf56]"
          >
            <Sun className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next: SkillStatus = st === 'done' ? 'todo' : 'done';
              if (next === 'done') playQuestClearSfx();
              else playClickSfx();
              onQuickToggleDone(sk.id, next);
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#142e32] ${
              st === 'done' ? 'bg-[#a6e22e]' : 'bg-[#faf7ef]'
            }`}
          >
            <Check
              className="h-4 w-4 stroke-[3] text-[#142e32]"
              style={{ opacity: st === 'done' ? 1 : 0.2 }}
            />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Search + 1-Tap Filter Toggle */}
      <div className="rpg-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-base sm:text-lg font-extrabold text-[#142e32]">
            All 146 Skills (Tap Any Skill to Open)
          </h1>
          <span className="rounded-xl border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-0.5 font-pixel text-[10px] font-bold">
            {filtered.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#567175]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Python, DBMS, Karpathy, LangGraph, English..."
              className="w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] py-2 pl-9 pr-3 text-xs font-semibold text-[#142e32]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setShowFilters((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-[#142e32] px-3 py-2 text-xs font-extrabold ${
              showFilters ? 'bg-[#0b6b58] text-white' : 'bg-white text-[#142e32]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 pt-1">
            <select
              value={trackFilter}
              onChange={(e) =>
                setTrackFilter(e.target.value as 'all' | 'technical' | 'soft')
              }
              className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold"
            >
              <option value="all">All Tracks (146)</option>
              <option value="technical">⚙️ Technical (76)</option>
              <option value="soft">🗣️ Soft Skills (70)</option>
            </select>

            <select
              value={campFilter}
              onChange={(e) => setCampFilter(e.target.value)}
              className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold"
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
                setStatusFilter(
                  e.target.value as 'all' | 'todo' | 'studying' | 'done'
                )
              }
              className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold"
            >
              <option value="all">Any Status</option>
              <option value="studying">◐ Studying Now</option>
              <option value="done">★ Mastered</option>
              <option value="todo">○ Remaining</option>
            </select>
          </div>
        )}
      </div>

      {/* When searching/filtering: show flat matching rows; otherwise show 10 click-to-open Camp Drawers! */}
      {isSearching ? (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {filtered.map(renderSkillRow)}
        </div>
      ) : (
        <div className="space-y-2.5">
          {CAMPS.map((camp) => {
            const campSkills = filtered.filter((s) => s.campId === camp.id);
            const doneCount = campSkills.filter(
              (s) => state.skillStatus[s.id] === 'done'
            ).length;
            const isOpen = openCampGroup === camp.id;

            return (
              <div key={camp.id} className="rpg-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    setOpenCampGroup(isOpen ? null : camp.id);
                  }}
                  className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition ${
                    isOpen ? 'bg-[#fff3c4] border-b-2 border-[#142e32]' : 'hover:bg-[#faf7ef]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-pixel text-[9px] text-[#0b6b58]">
                      LEVEL {camp.number} • {camp.dates.toUpperCase()}
                    </div>
                    <div className="truncate text-sm font-extrabold text-[#142e32]">
                      {camp.name} — {camp.subtitle}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-lg border border-[#142e32] bg-white px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                      {doneCount}/{campSkills.length}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 text-[#142e32] transition-transform ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="p-3 grid grid-cols-1 gap-2 md:grid-cols-2 bg-[#faf7ef]">
                    {campSkills.map(renderSkillRow)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
