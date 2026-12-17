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
  Compass,
  ExternalLink,
  Flame,
  GraduationCap,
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
  const [trackView, setTrackView] = useState<'both' | 'technical' | 'soft'>('both');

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
  const activeSprintStepsDone = activeSprint.steps.filter((s) =>
    Boolean(state.sprintStepDone[s.id])
  ).length;
  const todayItems = todayKey ? state.dailySchedules[todayKey] || [] : [];
  const todayDone = todayItems.filter((it) => it.done).length;

  function renderSkillRow(skill: RoadmapSkill) {
    const st = state.skillStatus[skill.id] || 'todo';
    const note = state.skillNotes[skill.id];

    return (
      <div
        key={skill.id}
        className={`rounded-2xl border-2 p-4 transition hover:-translate-y-0.5 ${
          st === 'done'
            ? 'border-[#0b6b58] bg-[#ecf8f1]'
            : st === 'studying'
            ? 'border-[#142e32] bg-[#fff9e6] shadow-[0_3px_0_#142e32]'
            : 'border-[#c7d2c9] bg-white hover:border-[#142e32]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              onOpenSkill(skill);
            }}
            className="flex-1 text-left space-y-1.5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-md border border-[#142e32] px-2 py-0.5 font-pixel text-[10px] font-bold ${
                  skill.track === 'technical'
                    ? 'bg-[#dff3e8] text-[#0b6b58]'
                    : 'bg-[#fff0c2] text-[#8f5b00]'
                }`}
              >
                {skill.id}
              </span>
              <span className="rounded-md border border-[#142e32]/30 bg-[#f4efe2] px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                📚 {skill.subjectGroup}
              </span>
              <span className="rounded-md border border-[#d6ddd7] bg-[#faf7ef] px-2 py-0.5 font-pixel text-[9px] text-[#567175]">
                {skill.futureTag}
              </span>
              {st === 'studying' && (
                <span className="rounded-md bg-[#ffcf56] px-2 py-0.5 font-pixel text-[9px] font-bold text-[#142e32]">
                  STUDYING
                </span>
              )}
            </div>

            <div className="text-sm sm:text-base font-extrabold text-[#142e32]">
              {skill.title}
            </div>
            <p className="text-xs font-medium leading-relaxed text-[#425f63]">
              {skill.whatToMaster}
            </p>

            {/* UDS 3.0 & IITM BS Quick Match Tags */}
            <div className="flex flex-col gap-1 pt-1 text-[11px]">
              <div className="text-[#9e5200] font-semibold">
                🔥 <strong>UDS 3.0:</strong> {skill.udsMatch}
              </div>
              <div className="text-[#0f5499] font-semibold">
                🎓 <strong>IITM BS:</strong> {skill.iitmMatch}
              </div>
              {note && (
                <div className="rounded-lg bg-[#f3efe4] px-2.5 py-1 text-[11px] font-medium text-[#142e32]">
                  📌 Checkpoint: {note}
                </div>
              )}
            </div>
          </button>

          {/* Direct Complete Check */}
          <button
            type="button"
            onClick={() => {
              const next: SkillStatus = st === 'done' ? 'todo' : 'done';
              if (next === 'done') playQuestClearSfx();
              else playClickSfx();
              onQuickToggleDone(skill.id, next);
            }}
            title={st === 'done' ? 'Undo Mastered' : 'Mark Mastered (+25 XP)'}
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-[#142e32] transition ${
              st === 'done'
                ? 'bg-[#a6e22e] text-[#142e32] shadow-[0_2px_0_#142e32]'
                : 'bg-[#faf7ef] text-transparent hover:bg-[#e5e0d0]'
            }`}
          >
            <Check
              className="h-4 w-4 stroke-[3] text-[#142e32]"
              style={{ opacity: st === 'done' ? 1 : 0.25 }}
            />
          </button>
        </div>

        {/* Bottom 3-Slot Resource Bar: 1 Locked Lecture + Revision + Practice */}
        <div className="mt-3 space-y-2 border-t border-[#e5e0d0] pt-2.5">
          <a
            href={skill.lectureSource.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              playClickSfx();
              if (st === 'todo') onQuickToggleDone(skill.id, 'studying');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0b6b58] hover:underline"
          >
            <span>
              🎥 1 Lecture ({skill.lectureSource.expertOrOrg}): {skill.lectureSource.label}
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <a
                href={skill.revisionResource.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSfx()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#d4c4f7] bg-[#f6f1ff] px-2 py-0.5 text-[#5e2ca5] hover:bg-[#ece2ff]"
                title={skill.revisionResource.label}
              >
                📖 Revision ({skill.revisionResource.expertOrOrg}) ↗
              </a>
              <a
                href={skill.practiceResource.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSfx()}
                className="inline-flex items-center gap-1 rounded-lg border border-[#b9dfd0] bg-[#ecf8f1] px-2 py-0.5 text-[#0b6b58] hover:bg-[#dcf2e6]"
                title={skill.practiceResource.label}
              >
                ⚔️ Practice ({skill.practiceResource.expertOrOrg}) ↗
              </a>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  onAddSkillToToday(skill);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#142e32] bg-[#fff3c4] px-2 py-0.5 text-[#142e32] hover:bg-[#ffcf56]"
                title="Add to Today's Study Schedule"
              >
                ☀️ + Today
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onOpenSkill(skill);
              }}
              className="font-pixel text-[10px] text-[#567175] hover:text-[#142e32]"
            >
              DETAILS &amp; NOTES →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 0. Active 1-by-1 Solo Sprint Quick-Jump Strip */}
      <div className="rpg-card border-2 border-[#142e32] bg-[#fff9e6] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-1 font-pixel text-[10px] font-bold text-[#142e32]">
            <Zap className="h-3.5 w-3.5" />
            1-BY-1 SOLO SPRINT LOCK
          </span>
          <div className="text-xs sm:text-sm font-extrabold text-[#142e32]">
            #{activeSprint.orderNumber} {activeSprint.shortName}{' '}
            <span className="font-semibold text-[#567175]">
              ({activeSprint.targetWindow} • {activeSprintStepsDone}/{activeSprint.steps.length} steps cleared)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              onJumpToToday();
            }}
            className="rpg-btn-gold inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
          >
            <Sun className="h-3.5 w-3.5" />
            Today’s Plan ({todayDone}/{todayItems.length}) →
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSfx();
              onJumpToSprintMode();
            }}
            className="rpg-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
          >
            <Zap className="h-3.5 w-3.5" />
            1-by-1 Sprint Mode →
          </button>
        </div>
      </div>

      {/* 1. Interactive Pixel World Map + Illustrated Camp Dossier */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PixelWorldMap
            selectedCampId={camp.id}
            activeCampId={state.activeCampId}
            completedCampIds={completedCampIds}
            onSelectCamp={onSelectCamp}
          />
        </div>

        <div className="rpg-card overflow-hidden flex flex-col justify-between lg:col-span-5">
          <div>
            {/* 16-Bit Pixel Art Biome Banner */}
            <div
              className="relative h-36 w-full bg-cover bg-center border-b-[2.5px] border-[#142e32] pixel-art"
              style={{ backgroundImage: `url(${camp.biomeArt})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#142e32]/90 via-[#142e32]/30 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                <div>
                  <div className="font-pixel text-[10px] text-[#ffcf56]">
                    LEVEL {camp.number} / 10 • {camp.dates.toUpperCase()}
                  </div>
                  <h1 className="text-2xl font-extrabold text-white">{camp.name}</h1>
                </div>
                <span className="rounded-lg border-2 border-[#142e32] bg-[#fffdf8] px-2.5 py-1 font-pixel text-[10px] font-bold text-[#142e32]">
                  {totalDone}/{allCampSkills.length}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div className="text-sm font-extrabold text-[#142e32]">{camp.subtitle}</div>

              {/* 3-Way Ecosystem Alignment Box */}
              <div className="space-y-2 rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] p-3 text-xs">
                <div className="flex items-start gap-2 font-semibold text-[#9e5200]">
                  <Flame className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong>UDS 3.0 Match:</strong> {camp.udsBatchFocus}
                  </span>
                </div>
                <div className="flex items-start gap-2 font-semibold text-[#0f5499]">
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong>College Match:</strong> {camp.iitmTermFocus}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-[11px] font-bold text-[#355256]">
                  <span>Technical: {techDone}/{campTech.length}</span>
                  <span>Soft Skills: {softDone}/{campSoft.length}</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full border-2 border-[#142e32] bg-[#e5e0d0]">
                  <div
                    className="h-full bg-[#0b6b58] transition-all duration-500"
                    style={{
                      width: `${
                        allCampSkills.length ? (totalDone / allCampSkills.length) * 100 : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#e5e0d0] bg-[#faf7ef] px-5 py-3">
            {state.activeCampId === camp.id ? (
              <span className="font-pixel text-[11px] text-[#0b6b58]">
                ⛺ HIKER AT THIS CAMP
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTravelSfx();
                  onSetActiveHikerCamp(camp.id);
                }}
                className="rpg-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
              >
                <Compass className="h-3.5 w-3.5" />
                Move Hiker to Level {camp.number}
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
                  ? 'inline-flex items-center gap-1 rounded-xl border-2 border-[#142e32] bg-[#a6e22e] px-3 py-1.5 font-pixel text-[10px] font-bold text-[#142e32]'
                  : 'rpg-btn-gold inline-flex items-center gap-1 px-3 py-1.5 text-xs'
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
                  Claim Badge (+100 XP)
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. 10-Camp Expedition Timeline Strip (Dec 2026 -> Sep 2029) */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:grid-cols-10">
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
              className={`rounded-2xl border-2 p-2.5 text-left transition ${
                active
                  ? 'border-[#142e32] bg-[#ffcf56] shadow-[0_3px_0_#142e32]'
                  : 'border-[#c7d2c9] bg-[#fffdf8] hover:border-[#142e32]'
              }`}
            >
              <div className="flex items-center justify-between font-pixel text-[9px] text-[#567175]">
                <span>L{c.number}</span>
                <span>
                  {cleared}/{total}
                </span>
              </div>
              <div className="mt-1 truncate text-xs font-extrabold text-[#142e32]">
                {c.name}
              </div>
              <div className="truncate text-[10px] font-medium text-[#4a666a]">
                {c.dates}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Level Milestone Banner */}
      <div className="rpg-boss p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-pixel text-[10px] tracking-wider text-[#ffcf56]">
            👑 LEVEL {camp.number} MILESTONE • {camp.milestoneBadge.toUpperCase()}
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#e3f2ef]">
            {camp.milestoneGoal}
          </p>
        </div>

        {/* Track Filter Switcher */}
        <div className="flex flex-wrap gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#0b1b1e] p-1">
          {(
            [
              { id: 'both', label: `Both Tracks (${allCampSkills.length})` },
              { id: 'technical', label: `⚙️ Technical (${techDone}/${campTech.length})` },
              { id: 'soft', label: `🗣️ Soft Skills (${softDone}/${campSoft.length})` },
            ] as const
          ).map((tv) => (
            <button
              key={tv.id}
              type="button"
              onClick={() => {
                playClickSfx();
                setTrackView(tv.id);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                trackView === tv.id
                  ? 'bg-[#ffcf56] text-[#142e32]'
                  : 'text-[#cde3df] hover:text-white'
              }`}
            >
              {tv.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Separate Technical & Soft Skill Columns */}
      {trackView === 'both' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-pixel text-xs text-[#0b6b58]">
                ⚙️ LEVEL {camp.number} TECHNICAL SKILLS ({techDone}/{campTech.length})
              </h2>
            </div>
            {campTech.map(renderSkillRow)}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-pixel text-xs text-[#8f5b00]">
                🗣️ LEVEL {camp.number} SOFT SKILLS &amp; ENGLISH ({softDone}/{campSoft.length})
              </h2>
            </div>
            {campSoft.map(renderSkillRow)}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(trackView === 'technical' ? campTech : campSoft).map(renderSkillRow)}
        </div>
      )}
    </div>
  );
}
