'use client';

import React, { useState } from 'react';
import PixelWorldMap from '@/components/PixelWorldMap';
import { CAMPS } from '@/data/campsAndGuides';
import { COURSE_SPRINT_PACKS } from '@/data/sprintPacks';
import { SOFT_SKILLS } from '@/data/softSkills';
import { TECHNICAL_SKILLS } from '@/data/technicalSkills';
import {
  playBossVictorySfx,
  playClickSfx,
  playQuestClearSfx,
  playTravelSfx,
  spawnPixelConfetti,
} from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill, SkillStatus } from '@/types/roadmap';
import {
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Flame,
  GraduationCap,
  Map as MapIcon,
  Sun,
  Trophy,
  Zap,
} from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  todayKey: string;
  selectedCampId: number;
  onSelectCamp: (campId: number) => void;
  onSetActiveHikerCamp: (campId: number) => void;
  onOpenSkill: (skill: RoadmapSkill) => void;
  onQuickToggleDone: (skillId: string, next: SkillStatus) => void;
  onClaimMilestone: (campId: number) => void;
  onJumpToSprintMode: () => void;
  onJumpToToday: () => void;
  onAddSkillToToday: (skill: RoadmapSkill) => void;
}

export default function ExpeditionMapScreen({
  state,
  todayKey,
  selectedCampId,
  onSelectCamp,
  onSetActiveHikerCamp,
  onOpenSkill,
  onQuickToggleDone,
  onClaimMilestone,
  onJumpToSprintMode,
  onJumpToToday,
  onAddSkillToToday,
}: Props) {
  const [trackTab, setTrackTab] = useState<'technical' | 'soft'>('technical');
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [showCampBrief, setShowCampBrief] = useState(false);

  const camp = CAMPS[selectedCampId] || CAMPS[0];
  const campTech = TECHNICAL_SKILLS.filter((s) => s.campId === camp.id);
  const campSoft = SOFT_SKILLS.filter((s) => s.campId === camp.id);
  const allCampSkills = [...campTech, ...campSoft];

  const techDone = campTech.filter((s) => state.skillStatus[s.id] === 'done').length;
  const softDone = campSoft.filter((s) => state.skillStatus[s.id] === 'done').length;
  const totalDone = techDone + softDone;

  const completedCampIds = CAMPS.filter((c) => {
    const skills = [
      ...TECHNICAL_SKILLS.filter((s) => s.campId === c.id),
      ...SOFT_SKILLS.filter((s) => s.campId === c.id),
    ];
    return (
      Boolean(state.campMilestones[c.id]) ||
      (skills.length > 0 && skills.every((s) => state.skillStatus[s.id] === 'done'))
    );
  }).map((c) => c.id);

  const milestoneClaimed = Boolean(state.campMilestones[camp.id]);
  const milestoneReady = totalDone >= Math.max(1, allCampSkills.length - 2);

  const activeSprint =
    COURSE_SPRINT_PACKS.find((p) => p.id === state.activeSprintId) ||
    COURSE_SPRINT_PACKS[0];
  const todayItems = todayKey ? state.dailySchedules[todayKey] || [] : [];
  const todayDone = todayItems.filter((it) => it.done).length;

  const visibleSkills = trackTab === 'technical' ? campTech : campSoft;

  function renderCompactSkillRow(skill: RoadmapSkill) {
    const st = state.skillStatus[skill.id] || 'todo';
    const hasNote = Boolean(state.skillNotes[skill.id]);

    return (
      <div
        key={skill.id}
        className={`rounded-2xl border-2 px-3.5 py-3 flex items-center justify-between gap-2.5 transition ${
          st === 'done'
            ? 'border-[#0b6b58] bg-[#ecf8f1]'
            : st === 'studying'
            ? 'border-[#142e32] bg-[#fff9e6] shadow-[0_2px_0_#142e32]'
            : 'border-[#c7d2c9] bg-white hover:border-[#142e32]'
        }`}
      >
        {/* Tap Row -> Opens Full Skill Detail Modal */}
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            onOpenSkill(skill);
          }}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded border border-[#142e32] px-1.5 py-0.5 font-pixel text-[9px] font-bold ${
                skill.track === 'technical'
                  ? 'bg-[#dff3e8] text-[#0b6b58]'
                  : 'bg-[#fff0c2] text-[#8f5b00]'
              }`}
            >
              {skill.id}
            </span>
            <span className="truncate font-pixel text-[8px] sm:text-[9px] text-[#567175]">
              {skill.subjectGroup} • {skill.lectureSource.expertOrOrg}
            </span>
            {st === 'studying' && (
              <span className="rounded bg-[#ffcf56] px-1.5 py-0.5 font-pixel text-[8px] font-bold text-[#142e32]">
                ACTIVE
              </span>
            )}
            {hasNote && (
              <span className="font-pixel text-[8px] text-[#0b6b58]">📌</span>
            )}
          </div>

          <div className="mt-1 flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#142e32]">
            <span className="line-clamp-2">{skill.title}</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#567175]" />
          </div>
        </button>

        {/* Quick Actions: +Today & Mastered Check */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              onAddSkillToToday(skill);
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
              onQuickToggleDone(skill.id, next);
            }}
            title={st === 'done' ? 'Undo Mastered' : 'Mark Mastered (+25 XP)'}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#142e32] transition ${
              st === 'done'
                ? 'bg-[#a6e22e] text-[#142e32] shadow-[0_2px_0_#142e32]'
                : 'bg-[#faf7ef] hover:bg-[#e5e0d0]'
            }`}
          >
            <Check
              className="h-4 w-4 stroke-[3] text-[#142e32]"
              style={{ opacity: st === 'done' ? 1 : 0.25 }}
            />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. Compact Quick-Jump Strip: Today + Locked 1-by-1 Sprint */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            onJumpToToday();
          }}
          className="rpg-card px-3 py-2.5 text-left flex items-center justify-between gap-2 bg-[#fff9e6] hover:bg-[#fff3c4]"
        >
          <div className="min-w-0">
            <div className="font-pixel text-[8px] sm:text-[9px] text-[#8f5b00]">
              ☀️ TODAY’S PLAN
            </div>
            <div className="truncate text-xs font-extrabold text-[#142e32]">
              {todayItems.length > 0
                ? `${todayDone}/${todayItems.length} Blocks Done`
                : 'Tap to Schedule Today'}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#142e32]" />
        </button>

        <button
          type="button"
          onClick={() => {
            playClickSfx();
            onJumpToSprintMode();
          }}
          className="rpg-card px-3 py-2.5 text-left flex items-center justify-between gap-2 bg-[#ecf8f1] hover:bg-[#dff3e8]"
        >
          <div className="min-w-0">
            <div className="font-pixel text-[8px] sm:text-[9px] text-[#0b6b58]">
              ⚡ SOLO SPRINT LOCK
            </div>
            <div className="truncate text-xs font-extrabold text-[#142e32]">
              #{activeSprint.orderNumber} {activeSprint.shortName}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#142e32]" />
        </button>
      </div>

      {/* 2. Horizontal Swipeable 10-Camp Level Strip (Zero 5-Row Vertical Stack!) */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {CAMPS.map((c) => {
          const tSkills = TECHNICAL_SKILLS.filter((s) => s.campId === c.id);
          const sSkills = SOFT_SKILLS.filter((s) => s.campId === c.id);
          const cleared = [...tSkills, ...sSkills].filter(
            (s) => state.skillStatus[s.id] === 'done'
          ).length;
          const total = tSkills.length + sSkills.length;
          const active = c.id === camp.id;

          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                playClickSfx();
                onSelectCamp(c.id);
              }}
              className={`shrink-0 w-36 sm:w-40 rounded-2xl border-2 px-3 py-2 text-left transition ${
                active
                  ? 'border-[#142e32] bg-[#ffcf56] shadow-[0_3px_0_#142e32]'
                  : 'border-[#c7d2c9] bg-[#fffdf8] hover:border-[#142e32]'
              }`}
            >
              <div className="flex items-center justify-between font-pixel text-[9px] text-[#567175]">
                <span>LVL {c.number}</span>
                <span>
                  {cleared}/{total}
                </span>
              </div>
              <div className="mt-0.5 truncate text-xs font-extrabold text-[#142e32]">
                {c.name}
              </div>
              <div className="truncate text-[10px] font-medium text-[#4a666a]">
                {c.dates}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Mobile Toggle for Interactive Pixel World Map (Always Visible on Desktop lg:+) */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            setShowMobileMap((v) => !v);
          }}
          className="w-full rounded-2xl border-2 border-[#142e32] bg-[#132c30] px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-[#ffcf56]"
        >
          <span className="inline-flex items-center gap-2 font-pixel text-[10px]">
            <MapIcon className="h-4 w-4" />
            {showMobileMap
              ? 'HIDE MOUNTAIN WORLD MAP'
              : 'OPEN INTERACTIVE MOUNTAIN WORLD MAP'}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${
              showMobileMap ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showMobileMap && (
          <div className="mt-2.5">
            <PixelWorldMap
              selectedCampId={camp.id}
              activeCampId={state.activeCampId}
              completedCampIds={completedCampIds}
              onSelectCamp={(id) => {
                onSelectCamp(id);
              }}
            />
          </div>
        )}
      </div>

      {/* Desktop Side-by-Side World Map + Compact Camp Banner */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="hidden lg:block lg:col-span-7">
          <PixelWorldMap
            selectedCampId={camp.id}
            activeCampId={state.activeCampId}
            completedCampIds={completedCampIds}
            onSelectCamp={onSelectCamp}
          />
        </div>

        {/* Compact Camp Header Card (Click "Camp Match & Goal" to expand details) */}
        <div className="rpg-card overflow-hidden flex flex-col justify-between lg:col-span-5">
          <div>
            <div
              className="relative h-28 sm:h-32 w-full bg-cover bg-center border-b-[2.5px] border-[#142e32] pixel-art"
              style={{ backgroundImage: `url(${camp.biomeArt})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#142e32]/90 via-[#142e32]/35 to-transparent" />
              <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-pixel text-[9px] text-[#ffcf56]">
                    LEVEL {camp.number} / 10 • {camp.dates.toUpperCase()}
                  </div>
                  <h1 className="truncate text-xl font-extrabold text-white">
                    {camp.name}
                  </h1>
                </div>
                <span className="shrink-0 rounded-lg border-2 border-[#142e32] bg-[#fffdf8] px-2.5 py-1 font-pixel text-[10px] font-bold text-[#142e32]">
                  {totalDone}/{allCampSkills.length}
                </span>
              </div>
            </div>

            <div className="p-4 space-y-2.5">
              <div className="text-xs sm:text-sm font-extrabold text-[#142e32]">
                {camp.subtitle}
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-[#142e32] bg-[#e5e0d0]">
                <div
                  className="h-full bg-[#0b6b58] transition-all duration-500"
                  style={{
                    width: `${
                      allCampSkills.length
                        ? (totalDone / allCampSkills.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              {/* Click-to-open Camp UDS 3.0 / IITM / Milestone Brief */}
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setShowCampBrief((v) => !v);
                }}
                className="w-full rounded-xl border border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 flex items-center justify-between text-left text-xs font-bold text-[#142e32] hover:border-[#142e32]"
              >
                <span>
                  {showCampBrief
                    ? 'Hide UDS 3.0, College Match & Milestone'
                    : 'View UDS 3.0, College Match & Milestone'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${
                    showCampBrief ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showCampBrief && (
                <div className="space-y-2 rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] p-3 text-xs">
                  <div className="flex items-start gap-2 font-semibold text-[#9e5200]">
                    <Flame className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>UDS 3.0:</strong> {camp.udsBatchFocus}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 font-semibold text-[#0f5499]">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>IITM BS:</strong> {camp.iitmTermFocus}
                    </span>
                  </div>
                  <div className="border-t border-[#ded8c8] pt-2 text-[#142e32]">
                    <strong>👑 Milestone ({camp.milestoneBadge}):</strong>{' '}
                    {camp.milestoneGoal}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#e5e0d0] bg-[#faf7ef] px-4 py-2.5">
            {state.activeCampId === camp.id ? (
              <span className="font-pixel text-[10px] text-[#0b6b58]">
                ⛺ HIKER HERE
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTravelSfx();
                  onSetActiveHikerCamp(camp.id);
                }}
                className="rpg-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                <Compass className="h-3.5 w-3.5" />
                Move Hiker Here
              </button>
            )}

            <button
              type="button"
              disabled={!milestoneReady || milestoneClaimed}
              onClick={() => {
                onClaimMilestone(camp.id);
                playBossVictorySfx();
                spawnPixelConfetti();
              }}
              className={
                milestoneClaimed
                  ? 'inline-flex items-center gap-1 rounded-xl border-2 border-[#142e32] bg-[#a6e22e] px-2.5 py-1 font-pixel text-[9px] font-bold text-[#142e32]'
                  : 'rpg-btn-gold inline-flex items-center gap-1 px-2.5 py-1.5 text-xs'
              }
            >
              {milestoneClaimed ? (
                <>
                  <Award className="h-3.5 w-3.5" />
                  {camp.milestoneBadge} ★
                </>
              ) : (
                <>
                  <Trophy className="h-3.5 w-3.5" />
                  Claim +100 XP
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 4. Compact Skill List With 1-Tap Technical / Soft Skill Switcher (Tap Any Skill -> Opens Modal!) */}
      <div className="rpg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-2 gap-1.5 w-full sm:w-auto rounded-xl border-2 border-[#142e32] bg-[#faf7ef] p-1">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setTrackTab('technical');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                trackTab === 'technical'
                  ? 'bg-[#0b6b58] text-white shadow-[0_2px_0_#142e32]'
                  : 'text-[#355256] hover:text-[#142e32]'
              }`}
            >
              ⚙️ Technical ({techDone}/{campTech.length})
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setTrackTab('soft');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                trackTab === 'soft'
                  ? 'bg-[#ffcf56] text-[#142e32] shadow-[0_2px_0_#142e32]'
                  : 'text-[#355256] hover:text-[#142e32]'
              }`}
            >
              🗣️ Soft Skills ({softDone}/{campSoft.length})
            </button>
          </div>

          <span className="font-pixel text-[9px] text-[#567175]">
            TAP ANY SKILL TO OPEN LINKS &amp; NOTES
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {visibleSkills.map(renderCompactSkillRow)}
        </div>
      </div>
    </div>
  );
}
