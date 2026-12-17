'use client';

import React, { useState } from 'react';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { todayIso } from '@/lib/storage';
import {
  CGPAState,
  IncomeLane,
  IncomeLead,
  SummitState,
  SundayTestEntry,
} from '@/types/summit';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  GraduationCap,
  Plus,
  ScrollText,
  Trash2,
} from 'lucide-react';

interface Props {
  state: SummitState;
  onUpdateCgpa: (cgpa: CGPAState) => void;
  onAddLead: (lead: IncomeLead) => void;
  onUpdateLeadStatus: (id: string, status: IncomeLead['status']) => void;
  onDeleteLead: (id: string) => void;
  onAddSundayTest: (entry: SundayTestEntry) => void;
}

export default function CareerIitmView({
  state,
  onUpdateCgpa,
  onAddLead,
  onUpdateLeadStatus,
  onDeleteLead,
  onAddSundayTest,
}: Props) {
  const [subTab, setSubTab] = useState<'iitm' | 'income' | 'sunday'>('iitm');

  const [org, setOrg] = useState('');
  const [role, setRole] = useState('');
  const [lane, setLane] = useState<IncomeLane>('Lane A: Math/Python Tutoring');
  const [inr, setInr] = useState<number>(6000);
  const [note, setNote] = useState('');

  const [taskTitle, setTaskTitle] = useState('');
  const [sApp, setSApp] = useState(2);
  const [sCor, setSCor] = useState(3);
  const [sEdge, setSEdge] = useState(1);
  const [sEng, setSEng] = useState(1);
  const [errFix, setErrFix] = useState('');

  const { cgpa } = state;
  const activeCourses = cgpa.courses.filter((c) => c.active);
  const termCredits = activeCourses.reduce((acc, c) => acc + c.credits, 0);
  const termPoints = activeCourses.reduce((acc, c) => acc + c.credits * c.targetGrade, 0);
  const projectedSgpa = termCredits > 0 ? termPoints / termCredits : 0;

  const totalCreditsAfter = cgpa.completedCredits + termCredits;
  const projectedCgpa =
    totalCreditsAfter > 0
      ? (cgpa.currentCgpa * cgpa.completedCredits + termPoints) / totalCreditsAfter
      : cgpa.currentCgpa;

  const weeklyCollegeHours = activeCourses.reduce((acc, c) => acc + c.weeklyHours, 0);
  const weeklyIndependentAndEnglish = 15;
  const totalWeeklyHours =
    weeklyCollegeHours + weeklyIndependentAndEnglish + cgpa.weeklyPaidWorkHours;
  const sustainableWeeklyCap = 78;
  const overloaded = totalWeeklyHours > sustainableWeeklyCap;

  const activeMonthlyIncome = state.leads
    .filter((l) => l.status === 'Active / Won')
    .reduce((acc, l) => acc + l.monthlyInr, 0);

  function applyTermPreset(mode: 'safe-3-1' | 'full-4-2') {
    playClickSfx();
    const nextCourses = cgpa.courses.map((c) => {
      if (mode === 'safe-3-1') {
        const active = ['c-dbms', 'c-mlf', 'c-madi', 'c-madi-proj'].includes(c.id);
        return { ...c, active };
      }
      return { ...c, active: true };
    });
    onUpdateCgpa({ ...cgpa, courses: nextCourses });
  }

  return (
    <div className="space-y-6">
      <div className="rpg-card flex flex-wrap gap-2.5 p-3.5">
        {(
          [
            { id: 'iitm', label: 'IITM BS CGPA Shield', icon: <GraduationCap className="h-4 w-4" /> },
            { id: 'income', label: 'Gold Bounty Board (₹5–15k/mo)', icon: <Coins className="h-4 w-4" /> },
            { id: 'sunday', label: 'Sunday 45m Cold Trial', icon: <ScrollText className="h-4 w-4" /> },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              playClickSfx();
              setSubTab(t.id);
            }}
            className={
              subTab === t.id
                ? 'rpg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs'
                : 'rpg-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 text-xs'
            }
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'iitm' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rpg-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-pixel text-[10px] text-[#0b6b58]">
                    🎓 JAN 2027 TERM SHIELD
                  </div>
                  <h2 className="text-xl font-extrabold text-[#142e32]">
                    Lift CGPA From 6.85 → 7.5+ Placement Cutoff
                  </h2>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => applyTermPreset('safe-3-1')}
                    className="rpg-btn-gold px-3 py-1.5 text-xs"
                  >
                    Safer 3+1 Load
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTermPreset('full-4-2')}
                    className="rpg-btn-ghost px-3 py-1.5 text-xs"
                  >
                    Full 4+2 Load
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="font-pixel text-[9px] text-[#567175]">CURRENT CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    value={cgpa.currentCgpa}
                    onChange={(e) =>
                      onUpdateCgpa({ ...cgpa, currentCgpa: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="font-pixel text-[9px] text-[#567175]">PAST CREDITS</label>
                  <input
                    type="number"
                    value={cgpa.completedCredits}
                    onChange={(e) =>
                      onUpdateCgpa({ ...cgpa, completedCredits: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="font-pixel text-[9px] text-[#567175]">PAID WORK (H/WK)</label>
                  <input
                    type="number"
                    value={cgpa.weeklyPaidWorkHours}
                    onChange={(e) =>
                      onUpdateCgpa({ ...cgpa, weeklyPaidWorkHours: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3 py-2 font-mono text-sm font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {cgpa.courses.map((course) => (
                  <div
                    key={course.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 p-3 ${
                      course.active
                        ? 'border-[#142e32] bg-[#faf7ef]'
                        : 'border-[#d6ddd7] bg-white/50 opacity-55'
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#142e32]">
                      <input
                        type="checkbox"
                        checked={course.active}
                        onChange={(e) =>
                          onUpdateCgpa({
                            ...cgpa,
                            courses: cgpa.courses.map((c) =>
                              c.id === course.id ? { ...c, active: e.target.checked } : c
                            ),
                          })
                        }
                        className="h-4 w-4 accent-[#0b6b58]"
                      />
                      {course.name}{' '}
                      <span className="font-mono text-[#567175]">
                        ({course.credits}cr • {course.weeklyHours}h/wk)
                      </span>
                    </label>

                    <select
                      value={course.targetGrade}
                      disabled={!course.active}
                      onChange={(e) =>
                        onUpdateCgpa({
                          ...cgpa,
                          courses: cgpa.courses.map((c) =>
                            c.id === course.id
                              ? { ...c, targetGrade: Number(e.target.value) }
                              : c
                          ),
                        })
                      }
                      className="rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-1 font-pixel text-[10px] font-bold"
                    >
                      <option value={10}>S (10)</option>
                      <option value={9}>A (9)</option>
                      <option value={8}>B (8)</option>
                      <option value={7}>C (7)</option>
                      <option value={6}>D (6)</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rpg-boss p-6 space-y-4">
              <div className="font-pixel text-xs text-[#ffcf56]">
                🛡️ SCHOLAR STAMINA &amp; CGPA FORECAST
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] p-4">
                  <div className="font-pixel text-[9px] text-[#b8dad5]">TERM SGPA</div>
                  <div className="mt-1 font-pixel text-2xl text-[#a6e22e]">
                    {projectedSgpa.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-[#b8dad5]">{termCredits} active credits</div>
                </div>
                <div className="rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] p-4">
                  <div className="font-pixel text-[9px] text-[#b8dad5]">NEW CGPA</div>
                  <div className="mt-1 font-pixel text-2xl text-[#ffcf56]">
                    {projectedCgpa.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-[#b8dad5]">Target: ≥7.50</div>
                </div>
              </div>

              <div
                className={`rounded-2xl border-2 p-4 text-xs leading-relaxed ${
                  overloaded
                    ? 'border-[#ff6b6b] bg-[#3d1419] text-[#ffd7d7]'
                    : 'border-[#a6e22e] bg-[#102e26] text-[#d9f9e6]'
                }`}
              >
                <div className="flex items-center justify-between font-pixel text-[10px]">
                  <span>STAMINA BURN</span>
                  <span>
                    {totalWeeklyHours}H / {sustainableWeeklyCap}H CAP
                  </span>
                </div>
                <p className="mt-2 font-medium">
                  {overloaded ? (
                    <>
                      <AlertTriangle className="mr-1 inline h-4 w-4 text-[#ff8b8b]" />
                      Stamina Overload! {weeklyCollegeHours}h IITM + {weeklyIndependentAndEnglish}h Cold Quests + {cgpa.weeklyPaidWorkHours}h work = {totalWeeklyHours}h/wk. Click &ldquo;Safer 3+1 Load&rdquo; unless BDM theory is already 85%+ done.
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-1 inline h-4 w-4 text-[#a6e22e]" />
                      Balanced Stamina! Leaves protected hours for 7h sleep, 1h exercise, and deep cold-coding retention.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'income' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rpg-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-[10px] text-[#9e6b00]">
                  🪙 3-LANE GOLD BOUNTY ENGINE
                </span>
                <span className="rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-0.5 font-pixel text-[10px] font-bold">
                  ₹{activeMonthlyIncome.toLocaleString('en-IN')}/MO WON
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-[#142e32]">
                Post New Bounty Application ({state.leads.length}/20)
              </h2>

              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="Guild / Company / Tutoring Batch..."
                className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs font-semibold"
              />
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Quest Role (e.g. FastAPI Intern / Maths Tutor)..."
                className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs font-semibold"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={lane}
                  onChange={(e) => setLane(e.target.value as IncomeLane)}
                  className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold"
                >
                  <option value="Lane A: Math/Python Tutoring">Lane A: Math/Python Tutoring</option>
                  <option value="Lane B: STEM AI Eval / RLHF">Lane B: STEM AI Eval / RLHF</option>
                  <option value="Lane C: Engineering Internship">Lane C: Engineering Internship</option>
                </select>
                <input
                  type="number"
                  step="500"
                  value={inr}
                  onChange={(e) => setInr(Number(e.target.value) || 0)}
                  className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 font-mono text-xs font-bold"
                />
              </div>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Demo link sent or lesson learned..."
                className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs"
              />
              <button
                type="button"
                disabled={org.trim().length < 2 || role.trim().length < 2}
                onClick={() => {
                  playQuestClearSfx();
                  onAddLead({
                    id: `lead-${Date.now()}`,
                    dateSent: todayIso(),
                    organization: org.trim(),
                    role: role.trim(),
                    lane,
                    monthlyInr: inr,
                    status: 'Applied',
                    learningNote: note.trim(),
                  });
                  setOrg('');
                  setRole('');
                  setNote('');
                }}
                className="rpg-btn-gold inline-flex w-full items-center justify-center gap-1.5 py-2.5 text-xs"
              >
                <Plus className="h-4 w-4" />
                Add Bounty Quest
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rpg-card p-6 space-y-3">
              <h3 className="font-pixel text-xs text-[#142e32]">
                📜 ACTIVE BOUNTY CONTRACTS ({state.leads.length})
              </h3>
              {state.leads.map((l) => (
                <div
                  key={l.id}
                  className="rounded-2xl border-2 border-[#c7d2c9] bg-[#faf7ef] p-4 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-[#142e32]">
                      {l.organization} — <span className="font-semibold text-[#355256]">{l.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-[#142e32] bg-[#ffcf56] px-2 py-0.5 font-pixel text-[10px] font-bold">
                        ₹{l.monthlyInr.toLocaleString('en-IN')}/mo
                      </span>
                      <select
                        value={l.status}
                        onChange={(e) => {
                          playClickSfx();
                          onUpdateLeadStatus(l.id, e.target.value as IncomeLead['status']);
                        }}
                        className="rounded-lg border-2 border-[#142e32] bg-white px-2 py-1 text-[11px] font-bold"
                      >
                        <option value="Planned">Planned</option>
                        <option value="Applied">Applied</option>
                        <option value="Interview / Test">Interview / Test</option>
                        <option value="Active / Won">Active / Won ★</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSfx();
                          onDeleteLead(l.id);
                        }}
                        className="text-[#6c8286] hover:text-[#c0392b]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between font-pixel text-[9px] text-[#0b6b58]">
                    <span>{l.lane}</span>
                    <span>{l.dateSent}</span>
                  </div>
                  {l.learningNote && <div className="text-[#355256]">{l.learningNote}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'sunday' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rpg-card p-6 space-y-3">
              <div className="font-pixel text-[10px] text-[#9e6b00]">
                ⏱️ SUNDAY 45-MIN NO-AI BOSS TRIAL
              </div>
              <h2 className="text-lg font-extrabold text-[#142e32]">
                Score Out of 10 (&lt;7 Summons 48h Rematch)
              </h2>
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Unseen trial attempted..."
                className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs font-semibold"
              />
              <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
                <div>
                  <label>Paper Plan (0–2)</label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    value={sApp}
                    onChange={(e) => setSApp(Math.min(2, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label>Working Code (0–4)</label>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={sCor}
                    onChange={(e) => setSCor(Math.min(4, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label>Edge Traps (0–2)</label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    value={sEdge}
                    onChange={(e) => setSEdge(Math.min(2, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label>Spoken English (0–2)</label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    value={sEng}
                    onChange={(e) => setSEng(Math.min(2, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-white px-3 py-1.5 font-mono"
                  />
                </div>
              </div>
              <input
                type="text"
                value={errFix}
                onChange={(e) => setErrFix(e.target.value)}
                placeholder="Weakness to forge before next Sunday..."
                className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs"
              />
              <button
                type="button"
                disabled={taskTitle.trim().length < 4}
                onClick={() => {
                  playQuestClearSfx();
                  onAddSundayTest({
                    id: `sun-${Date.now()}`,
                    date: todayIso(),
                    taskTitle: taskTitle.trim(),
                    approachScore: sApp,
                    correctnessScore: sCor,
                    edgeCaseScore: sEdge,
                    englishScore: sEng,
                    errorToFix: errFix.trim() || 'Rebuild weakest branch cold',
                  });
                  setTaskTitle('');
                  setErrFix('');
                }}
                className="rpg-btn-primary w-full py-2.5 text-xs"
              >
                Record Trial Score ({sApp + sCor + sEdge + sEng}/10)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rpg-card p-6 space-y-3">
              <h3 className="font-pixel text-xs text-[#142e32]">
                📜 SUNDAY TRIAL CHRONICLE ({state.sundayTests.length})
              </h3>
              {state.sundayTests.length === 0 ? (
                <p className="text-xs font-medium text-[#4a666a]">
                  Your first 45-minute no-AI Sunday Trial begins Sunday, 20 December 2026.
                </p>
              ) : (
                state.sundayTests.map((t) => {
                  const total =
                    t.approachScore + t.correctnessScore + t.edgeCaseScore + t.englishScore;
                  return (
                    <div
                      key={t.id}
                      className="rounded-2xl border-2 border-[#c7d2c9] bg-[#faf7ef] p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          {t.date} • {t.taskTitle}
                        </span>
                        <span
                          className={`rounded-lg border border-[#142e32] px-2.5 py-0.5 font-pixel text-[10px] ${
                            total >= 7 ? 'bg-[#a6e22e]' : 'bg-[#ffcf56]'
                          }`}
                        >
                          {total}/10 {total < 7 ? '• REMATCH QUEUED' : '• PASSED'}
                        </span>
                      </div>
                      <div className="text-[#355256]">
                        Plan {t.approachScore}/2 • Code {t.correctnessScore}/4 • Edge {t.edgeCaseScore}/2 • English {t.englishScore}/2 — Fix: {t.errorToFix}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
