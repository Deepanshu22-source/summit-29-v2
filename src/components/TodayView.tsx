'use client';

import React, { useEffect, useState } from 'react';
import {
  addDaysIso,
  daysUntilIso,
} from '@/lib/storage';
import { getSprintForDate, PHASES } from '@/data/curriculum';
import { SummitState } from '@/types/summit';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Mic,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

interface Props {
  state: SummitState;
  today: string;
  onToggleDaily: (date: string, field: 'cold' | 'college' | 'english') => void;
  onOpenArena: (challengeId?: string) => void;
  onOpenTab: (tab: 'today' | 'arena' | 'roadmap' | 'english' | 'career' | 'vault') => void;
  onLogHabitToday: (habitId: string) => void;
}

export default function TodayView({
  state,
  today,
  onToggleDaily,
  onOpenArena,
  onOpenTab,
  onLogHabitToday,
}: Props) {
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerCompleted, setTimerCompleted] = useState<boolean>(false);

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
          onLogHabitToday('H03');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, onLogHabitToday]);

  const sprint = getSprintForDate(selectedDate);
  const checks = state.dailyChecks[selectedDate] || {
    cold: false,
    college: false,
    english: false,
  };
  const doneCount = [checks.cold, checks.college, checks.english].filter(Boolean).length;

  const daysToPythonExam = daysUntilIso('2027-01-10', today);
  const daysToTermStart = daysUntilIso('2027-01-15', today);
  const activePhase = PHASES[state.activePhaseId] || PHASES[0];

  const dueSrs = Object.values(state.srs)
    .filter((item) => item.stage < 3 && item.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      {/* Focused Milestone Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {activePhase.code} • FINAL LOCKED PLAN
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              {activePhase.title}
            </h1>
            <p className="max-w-2xl text-sm text-slate-400">
              {activePhase.mission}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {daysToPythonExam >= 0 && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-right">
                <div className="text-xs font-medium uppercase tracking-wider text-amber-300">
                  10 Jan Python Exam
                </div>
                <div className="text-2xl font-bold font-mono text-amber-200">
                  {daysToPythonExam === 0 ? 'TODAY' : `${daysToPythonExam}d left`}
                </div>
              </div>
            )}
            {daysToTermStart >= 0 && (
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-right">
                <div className="text-xs font-medium uppercase tracking-wider text-sky-300">
                  15 Jan Term Launch
                </div>
                <div className="text-2xl font-bold font-mono text-sky-200">
                  {daysToTermStart === 0 ? 'TODAY' : `${daysToTermStart}d left`}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Left = Today's 3 Non-Negotiables, Right = 25m Timer & Due SRS */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                  {sprint.label}
                </div>
                <h2 className="text-lg font-semibold text-white">
                  Today&apos;s 3 Non-Negotiables ({doneCount}/3)
                </h2>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
                <button
                  onClick={() => setSelectedDate(addDaysIso(selectedDate, -1))}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  title="Previous day"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setSelectedDate(today)}
                  className="rounded-lg px-2.5 py-1 text-xs font-mono text-slate-200 hover:bg-slate-800"
                >
                  {selectedDate === today ? `Today (${selectedDate})` : selectedDate}
                </button>
                <button
                  onClick={() => setSelectedDate(addDaysIso(selectedDate, 1))}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  title="Next day"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {/* 1. Cold Technical Block */}
              <div
                className={`rounded-xl border p-4 transition ${
                  checks.cold
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleDaily(selectedDate, 'cold')}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checks.cold
                        ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                        : 'border-slate-600 bg-slate-900'
                    }`}
                    aria-label="Toggle cold technical block"
                  >
                    {checks.cold && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                        1 • Zone 1 Cold Coding (0% AI)
                      </span>
                      <button
                        onClick={() => onOpenArena(sprint.arenaChallengeId)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200"
                      >
                        <Terminal className="h-3.5 w-3.5" />
                        {sprint.arenaChallengeId
                          ? `Open ${sprint.arenaChallengeId} in Arena`
                          : 'Open Cold Arena'}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {sprint.coldTask}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. IITM BS Degree / CGPA Protection Block */}
              <div
                className={`rounded-xl border p-4 transition ${
                  checks.college
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleDaily(selectedDate, 'college')}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checks.college
                        ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                        : 'border-slate-600 bg-slate-900'
                    }`}
                    aria-label="Toggle IITM degree block"
                  >
                    {checks.college && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-sky-400">
                        2 • IITM BS Degree &amp; CGPA 7.5+ Guard
                      </span>
                      <button
                        onClick={() => onOpenTab('career')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200"
                      >
                        CGPA Planner
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {sprint.collegeTask}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Spoken English Output Block */}
              <div
                className={`rounded-xl border p-4 transition ${
                  checks.english
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => onToggleDaily(selectedDate, 'english')}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checks.english
                        ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                        : 'border-slate-600 bg-slate-900'
                    }`}
                    aria-label="Toggle spoken English block"
                  >
                    {checks.english && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-purple-400">
                        3 • 30m Spoken English Output
                      </span>
                      <button
                        onClick={() => onOpenTab('english')}
                        className="inline-flex items-center gap-1 text-xs font-medium text-purple-300 hover:text-purple-200"
                      >
                        <Mic className="h-3.5 w-3.5" />
                        Record in Voice Lab
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {sprint.englishTask}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 25m Struggle Timer + Spaced Repetition Queue */}
        <div className="space-y-4 lg:col-span-5">
          {/* 25-Minute Anti-AI Struggle Gate */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
                <Clock className="h-4 w-4" />
                25-Min Zero-AI Struggle Timer
              </div>
              {timerCompleted && (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                  Socratic Hint Unlocked
                </span>
              )}
            </div>

            <p className="mt-2 text-xs text-slate-400">
              Phone away. Attempt the problem on paper and code alone for 25 minutes before asking AI for a single guiding question.
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3">
              <div className="text-3xl font-bold font-mono tracking-tight text-white">
                {mm}:{ss}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTimerRunning((r) => !r)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  <Play className="h-3.5 w-3.5" />
                  {timerRunning ? 'Pause' : 'Start 25m'}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(25 * 60);
                  }}
                  className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
                  title="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Automated Day-2 & Day-7 Spaced Repetition Queue */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400">
                <Flame className="h-4 w-4" />
                Cold Spaced-Repetition Queue
              </div>
              <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-xs font-mono text-slate-300">
                {dueSrs.length} due
              </span>
            </div>

            {dueSrs.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                No Day-2 or Day-7 cold retests due today. Every challenge you pass in the Cold Arena automatically schedules a Day +2 and Day +7 recall check here.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {dueSrs.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-950/15 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-xs font-medium text-white">{item.title}</div>
                      <div className="text-[11px] font-mono text-amber-300">
                        {item.stage === 1 ? 'Day +2 Cold Retest' : 'Day +7 Cold Retest'} • Due {item.dueDate}
                      </div>
                    </div>
                    {item.kind === 'challenge' ? (
                      <button
                        onClick={() => onOpenArena(item.id)}
                        className="rounded-lg bg-amber-400 px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300"
                      >
                        Retest
                      </button>
                    ) : (
                      <button
                        onClick={() => onOpenTab('vault')}
                        className="rounded-lg border border-amber-400/40 px-2.5 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
                      >
                        Review
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Anti-Switching Reminder */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="text-xs leading-relaxed text-slate-400">
                <strong className="text-slate-200">Anti-Switching Rule:</strong> Do not buy a new course or start a new roadmap when stuck. Shrink the failing task to a 5-line example and solve that cold.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
