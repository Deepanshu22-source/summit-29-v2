'use client';

import React, { useEffect, useState } from 'react';
import { addDaysIso, daysUntilIso } from '@/lib/storage';
import { getSprintForDate, MODULES, PHASES } from '@/data/curriculum';
import { CODING_CHALLENGES } from '@/data/challenges';
import { ModuleSkill, SummitState } from '@/types/summit';
import {
  playBossVictorySfx,
  playClickSfx,
  playQuestClearSfx,
  spawnPixelConfetti,
} from '@/lib/gameSfx';
import {
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Mic,
  Play,
  RotateCcw,
  Scroll,
  Shield,
  Swords,
  Trophy,
} from 'lucide-react';

interface Props {
  state: SummitState;
  today: string;
  onToggleDaily: (date: string, field: 'cold' | 'college' | 'english') => void;
  onOpenArena: (challengeId?: string) => void;
  onOpenTab: (tab: 'today' | 'arena' | 'roadmap' | 'english' | 'career' | 'vault') => void;
  onLogHabitToday: (habitId: string) => void;
  onClaimBoss: (phaseId: number, proof: string) => void;
}

export function getBiomeArt(phaseId: number): {
  src: string;
  darkOverlay: boolean;
  region: string;
} {
  if (phaseId <= 1) {
    return {
      src: '/art/biome-dawn.jpg',
      darkOverlay: false,
      region: 'ALPINE DAWN • FATEHPUR BASECAMP',
    };
  }
  if (phaseId <= 3) {
    return {
      src: '/art/biome-forest.jpg',
      darkOverlay: true,
      region: 'TWILIGHT GORGE • IRON BRIDGE & FOREST CAMP',
    };
  }
  if (phaseId <= 5) {
    return {
      src: '/art/biome-observatory.jpg',
      darkOverlay: true,
      region: 'AURORA RIDGE • OBSERVATORY & SIGNAL TOWER',
    };
  }
  return {
    src: '/art/biome-summit.jpg',
    darkOverlay: false,
    region: 'ABOVE THE CLOUDS • SUMMIT 2029',
  };
}

export default function TodayView({
  state,
  today,
  onToggleDaily,
  onOpenArena,
  onOpenTab,
  onLogHabitToday,
  onClaimBoss,
}: Props) {
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerCompleted, setTimerCompleted] = useState<boolean>(false);
  const [activeDrawer, setActiveDrawer] = useState<'none' | 'campfire' | 'boss'>('none');
  const [bossText, setBossText] = useState<string>('');

  useEffect(() => {
    setSelectedDate(today);
  }, [today]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerCompleted(true);
          playQuestClearSfx();
          onLogHabitToday('H03');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onLogHabitToday]);

  const activePhase = PHASES[state.activePhaseId] || PHASES[0];
  const biome = getBiomeArt(activePhase.id);

  const phaseModules = MODULES.filter(
    (m) => m.phaseId === activePhase.id && (!m.spike || m.spike === state.selectedSpike)
  );
  const isModDone = (m: ModuleSkill) =>
    Boolean(state.modules[m.id]?.completedAt) &&
    (m.arenaChallengeId ? Boolean(state.challenges[m.arenaChallengeId]?.passed) : true);

  const clearedModules = phaseModules.filter(isModDone).length;
  const nextModule = phaseModules.find((m) => !isModDone(m)) || phaseModules[0];

  const phaseChallenges = CODING_CHALLENGES.filter((c) => c.phaseId === activePhase.id);
  const nextChallenge =
    phaseChallenges.find((c) => !state.challenges[c.id]?.passed) ||
    CODING_CHALLENGES.find((c) => !state.challenges[c.id]?.passed) ||
    CODING_CHALLENGES[0];

  const sprint = getSprintForDate(selectedDate);
  const checks = state.dailyChecks[selectedDate] || {
    cold: false,
    college: false,
    english: false,
  };
  const doneRations = [checks.cold, checks.college, checks.english].filter(Boolean).length;

  const daysToPythonExam = daysUntilIso('2027-01-10', today);
  const dueSrs = Object.values(state.srs)
    .filter((item) => item.stage < 3 && item.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const bossWon = Boolean(state.bossProofs?.[activePhase.id]);
  const bossUnlocked = clearedModules >= Math.max(1, phaseModules.length - 1);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      {/* 1. Camp Level Header & Progress Bar (Exact Classic Game Layout!) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-pixel text-xs tracking-wider text-[#0b6b58]">
              CAMP 0{activePhase.id + 1} OF 08 • {activePhase.window}
            </span>
            {daysToPythonExam >= 0 && (
              <span className="rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-0.5 font-pixel text-[10px] font-bold text-[#142e32] shadow-[0_2px_0_#142e32]">
                ⚔️ {daysToPythonExam === 0 ? 'PYTHON BOSS TODAY!' : `${daysToPythonExam}D TO JAN 10 EXAM BOSS`}
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#142e32]">
            {activePhase.title}
          </h1>
        </div>

        <div className="w-full sm:w-64">
          <div className="flex items-center justify-between text-xs font-bold text-[#142e32]">
            <span>Camp Quests</span>
            <span className="font-pixel text-[11px]">
              {clearedModules} / {phaseModules.length} CLEARED
            </span>
          </div>
          <div className="mt-1.5 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#142e32] bg-[#e5e0d0]">
            <div
              className="h-full bg-[#0b6b58] transition-all duration-500"
              style={{
                width: `${phaseModules.length ? (clearedModules / phaseModules.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. THE HERO PIXEL-ART EXPEDITION STAGE CARD */}
      <section className="relative overflow-hidden rounded-3xl border-[3px] border-[#142e32] shadow-[0_7px_0_#142e32]">
        {/* Authentic 16-bit Pixel Art Landscape */}
        <div
          className="absolute inset-0 bg-cover bg-right bg-no-repeat pixel-art"
          style={{ backgroundImage: `url(${biome.src})` }}
        />
        {/* Contrast Reading Veil on Left so Pixel Art Hero on Right Shines Clearly */}
        <div
          className="absolute inset-0"
          style={{
            background: biome.darkOverlay
              ? 'linear-gradient(90deg, rgba(16,35,39,0.95) 0%, rgba(16,35,39,0.86) 44%, rgba(16,35,39,0.22) 76%, rgba(16,35,39,0.05) 100%)'
              : 'linear-gradient(90deg, rgba(253,249,238,0.96) 0%, rgba(253,249,238,0.89) 44%, rgba(253,249,238,0.18) 75%, rgba(253,249,238,0.0) 100%)',
          }}
        />

        <div className="relative z-10 flex min-h-[340px] sm:min-h-[380px] flex-col justify-between p-6 sm:p-10 md:max-w-[58%]">
          <div className="space-y-3">
            <div
              className={`inline-flex items-center gap-2 rounded-lg border-2 border-[#142e32] px-3 py-1 font-pixel text-[10px] tracking-wider shadow-[0_2px_0_#142e32] ${
                biome.darkOverlay
                  ? 'bg-[#ffcf56] text-[#142e32]'
                  : 'bg-[#0b6b58] text-white'
              }`}
            >
              ⚑ UP NEXT • DUNGEON ENCOUNTER {nextChallenge.id}
            </div>

            <h2
              className={`text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight ${
                biome.darkOverlay ? 'text-white' : 'text-[#142e32]'
              }`}
            >
              {nextChallenge.title}
            </h2>

            <p
              className={`text-sm sm:text-base leading-relaxed font-medium ${
                biome.darkOverlay ? 'text-slate-200' : 'text-[#2c4a4e]'
              }`}
            >
              {nextChallenge.prompt.split('\n')[0]}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onOpenArena(nextChallenge.id);
              }}
              className="rpg-btn-gold inline-flex items-center gap-2 px-5 py-3 text-sm"
            >
              <Swords className="h-4 w-4" />
              ENTER DUNGEON • +{nextChallenge.xp} XP
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSfx();
                onOpenTab('roadmap');
              }}
              className="rpg-btn-ghost inline-flex items-center gap-2 px-4 py-3 text-sm"
            >
              <BookOpen className="h-4 w-4" />
              {nextModule ? `Quest Guide (${nextModule.id})` : 'World Map'}
            </button>
          </div>
        </div>
      </section>

      {/* 3. THREE TACTILE GAME SHORTCUT CARDS (Exact Page-14 Trio!) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card A: Camp Quests & Map */}
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            onOpenTab('roadmap');
          }}
          className="rpg-card flex items-center gap-4 p-5 text-left transition hover:-translate-y-0.5"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#142e32] bg-[#dff3e8] text-[#0b6b58]">
            <Scroll className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-pixel text-[10px] text-[#0b6b58]">QUEST BOARD</div>
            <div className="truncate text-base font-extrabold text-[#142e32]">
              Camp Quests &amp; Map
            </div>
            <div className="text-xs font-medium text-[#4a666a]">
              {clearedModules} of {phaseModules.length} quests • Spike: {state.selectedSpike}
            </div>
          </div>
        </button>

        {/* Card B: 25-Min Campfire Focus & Recall Monsters */}
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            setActiveDrawer(activeDrawer === 'campfire' ? 'none' : 'campfire');
          }}
          className={`rpg-card flex items-center gap-4 p-5 text-left transition hover:-translate-y-0.5 ${
            activeDrawer === 'campfire' ? 'ring-4 ring-[#0b6b58]/30' : ''
          }`}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#142e32] bg-[#ffe8c2] text-[#b35c00]">
            <Flame className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-pixel text-[10px] text-[#b35c00]">
              {timerRunning ? `BURNING ${mm}:${ss}` : 'ZERO-AI CAMPFIRE'}
            </div>
            <div className="truncate text-base font-extrabold text-[#142e32]">
              25m Focus &amp; Recall
            </div>
            <div className="text-xs font-medium text-[#4a666a]">
              {dueSrs.length > 0
                ? `${dueSrs.length} Day+2/Day+7 monsters waiting!`
                : 'Start 25m unaided focus timer'}
            </div>
          </div>
        </button>

        {/* Card C: Camp Boss Challenge */}
        <button
          type="button"
          onClick={() => {
            playClickSfx();
            setActiveDrawer(activeDrawer === 'boss' ? 'none' : 'boss');
          }}
          className={`rpg-card flex items-center gap-4 p-5 text-left transition hover:-translate-y-0.5 ${
            activeDrawer === 'boss' ? 'ring-4 ring-[#ffcf56]' : ''
          }`}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#142e32] bg-[#fff2bd] text-[#9e6b00]">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-pixel text-[10px] text-[#9e6b00]">
              {bossWon ? 'BADGE EARNED ★' : 'BOSS CHALLENGE • +150 XP'}
            </div>
            <div className="truncate text-base font-extrabold text-[#142e32]">
              {activePhase.badge}
            </div>
            <div className="text-xs font-medium text-[#4a666a]">
              {bossWon
                ? 'Camp Boss defeated!'
                : bossUnlocked
                ? 'Ready to challenge the Boss!'
                : `Clear ${Math.max(1, phaseModules.length - 1)} camp quests to unlock`}
            </div>
          </div>
        </button>
      </div>

      {/* Expandable Drawer A: 25m Campfire Timer & Spaced Repetition Monsters */}
      {activeDrawer === 'campfire' && (
        <div className="rpg-card p-6 space-y-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rpg-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-pixel text-xs text-[#b35c00]">
                  <Clock className="h-4 w-4" />
                  25-MINUTE ZERO-AI CAMPFIRE
                </span>
                {timerCompleted && (
                  <span className="rounded-lg border border-[#142e32] bg-[#a6e22e] px-2 py-0.5 font-pixel text-[10px] text-[#142e32]">
                    SAGE HINT UNLOCKED!
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#365357]">
                Phone in another room. Struggle with paper &amp; code alone for 25 minutes before asking the Sage for a guiding hint.
              </p>
              <div className="flex items-center justify-between rounded-xl border-2 border-[#142e32] bg-white px-4 py-3">
                <span className="font-pixel text-2xl font-bold text-[#142e32]">
                  {mm}:{ss}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      setTimerRunning((r) => !r);
                    }}
                    className="rpg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                  >
                    <Play className="h-3.5 w-3.5" />
                    {timerRunning ? 'Pause' : 'Light Campfire'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      setTimerRunning(false);
                      setSecondsLeft(25 * 60);
                    }}
                    className="rpg-btn-ghost p-2"
                    title="Reset"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="rpg-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-xs text-[#0b6b58]">
                  DAY+2 &amp; DAY+7 RECALL MONSTERS
                </span>
                <span className="rounded-lg border border-[#142e32] bg-white px-2 py-0.5 font-pixel text-[10px]">
                  {dueSrs.length} DUE
                </span>
              </div>
              {dueSrs.length === 0 ? (
                <p className="text-xs font-medium text-[#365357]">
                  The trail behind you is clear! Every monster you defeat in the Code Dungeon automatically returns after 2 days and 7 days to test true memory retention.
                </p>
              ) : (
                <div className="space-y-2">
                  {dueSrs.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#142e32] bg-white px-3.5 py-2.5"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#142e32]">{item.title}</div>
                        <div className="font-pixel text-[10px] text-[#b35c00]">
                          {item.stage === 1 ? 'DAY+2 RE-ENCOUNTER' : 'DAY+7 RE-ENCOUNTER'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSfx();
                          if (item.kind === 'challenge') onOpenArena(item.id);
                          else onOpenTab('vault');
                        }}
                        className="rpg-btn-gold px-3 py-1.5 text-xs"
                      >
                        Fight
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Expandable Drawer B: Iconic Dark-Pine & Gold BOSS CHALLENGE Card! */}
      {activeDrawer === 'boss' && (
        <div className="rpg-boss p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-xs tracking-wider text-[#ffcf56]">
              👑 BOSS CHALLENGE • CAMP 0{activePhase.id + 1} • +150 XP
            </span>
            <span className="rounded-full border border-[#c3ed92]/40 bg-[#244c50] px-3 py-1 font-pixel text-[10px] text-[#c3ed92]">
              BADGE: {activePhase.badge.toUpperCase()}
            </span>
          </div>
          <h3 className="text-xl font-extrabold text-white">{activePhase.title} Gate</h3>
          <p className="text-sm leading-relaxed text-[#d9ece9]">{activePhase.gate}</p>

          <div className="space-y-2.5 pt-1">
            <label className="block font-pixel text-[10px] text-[#ffcf56]">
              VICTORY LOG (WHAT YOU BUILT / PASSED UNAIDED + LINK OR SCORE):
            </label>
            <textarea
              rows={2}
              value={bossText || state.bossProofs?.[activePhase.id] || ''}
              onChange={(e) => setBossText(e.target.value)}
              placeholder="e.g. Passed PY-01..04 cold, scored 86% on timed IITM mock without AI, recorded 2m debrief..."
              className="w-full rounded-xl border-2 border-[#142e32] bg-[#0d2023] p-3 text-xs text-white placeholder-slate-400 focus:border-[#ffcf56] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#b8dad5]">
                {bossUnlocked
                  ? 'Boss gate unlocked! Submit at least 15 chars of verified proof.'
                  : `Complete ${Math.max(1, phaseModules.length - 1)} camp quests first (${clearedModules}/${phaseModules.length} done).`}
              </span>
              <button
                type="button"
                disabled={
                  !bossUnlocked ||
                  (bossText || state.bossProofs?.[activePhase.id] || '').trim().length < 15
                }
                onClick={() => {
                  const proof = (bossText || state.bossProofs?.[activePhase.id] || '').trim();
                  onClaimBoss(activePhase.id, proof);
                  playBossVictorySfx();
                  spawnPixelConfetti();
                }}
                className="rpg-btn-gold inline-flex items-center gap-2 px-5 py-2.5 text-xs"
              >
                <Award className="h-4 w-4" />
                {bossWon ? 'Update Boss Victory Scroll' : 'Defeat Boss & Claim Badge (+150 XP)'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. TODAY'S 3 EXPEDITION RATIONS (Daily Non-Negotiable Scroll) */}
      <div className="rpg-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-pixel text-[10px] tracking-wider text-[#0b6b58]">
              DAILY EXPEDITION LOG • {sprint.label.toUpperCase()}
            </div>
            <h3 className="text-lg font-extrabold text-[#142e32]">
              Today&apos;s 3 Daily Rations ({doneRations}/3 Complete • +15 XP)
            </h3>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#f8f5ec] p-1">
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setSelectedDate(addDaysIso(selectedDate, -1));
              }}
              className="rounded-lg p-1.5 text-[#142e32] hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setSelectedDate(today);
              }}
              className="px-2.5 py-1 font-pixel text-[10px] text-[#142e32] hover:bg-white rounded-lg"
            >
              {selectedDate === today ? `TODAY (${selectedDate})` : selectedDate}
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                setSelectedDate(addDaysIso(selectedDate, 1));
              }}
              className="rounded-lg p-1.5 text-[#142e32] hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(
            [
              {
                field: 'cold',
                tag: '1 • COLD DUNGEON (0% AI)',
                text: sprint.coldTask,
                cta: sprint.arenaChallengeId ? `Fight ${sprint.arenaChallengeId}` : 'Open Dungeon',
                action: () => onOpenArena(sprint.arenaChallengeId),
              },
              {
                field: 'college',
                tag: '2 • IITM SCHOLAR SHIELD',
                text: sprint.collegeTask,
                cta: 'CGPA Shield',
                action: () => onOpenTab('career'),
              },
              {
                field: 'english',
                tag: '3 • BARD VOICE TAVERN (30M)',
                text: sprint.englishTask,
                cta: 'Record Voice',
                action: () => onOpenTab('english'),
              },
            ] as const
          ).map((item) => {
            const done = checks[item.field];
            return (
              <div
                key={item.field}
                className={`flex flex-col justify-between rounded-2xl border-2 p-4 transition ${
                  done
                    ? 'border-[#0b6b58] bg-[#e6f5ed]'
                    : 'border-[#c7d2c9] bg-[#faf7ef]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] text-[#0b6b58]">{item.tag}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!done) playQuestClearSfx();
                        else playClickSfx();
                        onToggleDaily(selectedDate, item.field);
                      }}
                      className={`flex h-6 w-6 items-center justify-center rounded-lg border-2 border-[#142e32] ${
                        done ? 'bg-[#a6e22e] text-[#142e32]' : 'bg-white'
                      }`}
                    >
                      {done && <Check className="h-4 w-4 stroke-[3]" />}
                    </button>
                  </div>
                  <p className="text-xs font-medium leading-relaxed text-[#142e32]">
                    {item.text}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClickSfx();
                    item.action();
                  }}
                  className="mt-3 inline-flex items-center gap-1 self-start font-pixel text-[10px] text-[#0b6b58] underline-offset-4 hover:underline"
                >
                  {item.cta} →
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
