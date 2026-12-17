'use client';

import React, { useState } from 'react';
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
  Briefcase,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Plus,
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

  // Lead form state
  const [org, setOrg] = useState('');
  const [role, setRole] = useState('');
  const [lane, setLane] = useState<IncomeLane>('Lane A: Math/Python Tutoring');
  const [inr, setInr] = useState<number>(6000);
  const [note, setNote] = useState('');

  // Sunday 45-min Cold Test form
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
  const weeklyIndependentAndEnglish = 15; // ~2h10m/day cold coding + 30m English
  const totalWeeklyHours =
    weeklyCollegeHours + weeklyIndependentAndEnglish + cgpa.weeklyPaidWorkHours;
  const sustainableWeeklyCap = 78; // ~11-12h x 6.5 days
  const overloaded = totalWeeklyHours > sustainableWeeklyCap;

  const activeMonthlyIncome = state.leads
    .filter((l) => l.status === 'Active / Won')
    .reduce((acc, l) => acc + l.monthlyInr, 0);

  function applyTermPreset(mode: 'safe-3-1' | 'full-4-2') {
    const nextCourses = cgpa.courses.map((c) => {
      if (mode === 'safe-3-1') {
        // Keep DBMS, MLF, MAD I + MAD I Project; defer BDM / BDM Project if incomplete
        const active = ['c-dbms', 'c-mlf', 'c-madi', 'c-madi-proj'].includes(c.id);
        return { ...c, active };
      }
      return { ...c, active: true };
    });
    onUpdateCgpa({ ...cgpa, courses: nextCourses });
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
        <button
          onClick={() => setSubTab('iitm')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            subTab === 'iitm'
              ? 'bg-emerald-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Calculator className="h-3.5 w-3.5" />
          IITM BS CGPA &amp; Overload Guard
        </button>
        <button
          onClick={() => setSubTab('income')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            subTab === 'income'
              ? 'bg-emerald-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Briefcase className="h-3.5 w-3.5" />
          3-Lane Income &amp; 20-Application Pipeline
        </button>
        <button
          onClick={() => setSubTab('sunday')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            subTab === 'sunday'
              ? 'bg-emerald-500 text-slate-950'
              : 'text-slate-300 hover:bg-slate-800'
          }`}
        >
          <ClipboardCheck className="h-3.5 w-3.5" />
          Sunday 45-Min Cold Test Log
        </button>
      </div>

      {/* 1. IITM CGPA & OVERLOAD GUARD */}
      {subTab === 'iitm' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-sky-400">
                    Jan 2027 Term Simulator
                  </div>
                  <h2 className="text-lg font-semibold text-white">
                    Protect Your Path From 6.85 → 7.5+ CGPA
                  </h2>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => applyTermPreset('safe-3-1')}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                  >
                    Safer 3 Courses + 1 Proj
                  </button>
                  <button
                    onClick={() => applyTermPreset('full-4-2')}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Full 4 Courses + 2 Proj
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400">Current CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={cgpa.currentCgpa}
                    onChange={(e) =>
                      onUpdateCgpa({
                        ...cgpa,
                        currentCgpa: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400">
                    Completed Credits
                  </label>
                  <input
                    type="number"
                    min="4"
                    max="160"
                    value={cgpa.completedCredits}
                    onChange={(e) =>
                      onUpdateCgpa({
                        ...cgpa,
                        completedCredits: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400">
                    Paid Work (hrs/wk)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    value={cgpa.weeklyPaidWorkHours}
                    onChange={(e) =>
                      onUpdateCgpa({
                        ...cgpa,
                        weeklyPaidWorkHours: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {cgpa.courses.map((course) => (
                  <div
                    key={course.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                      course.active
                        ? 'border-slate-700 bg-slate-950'
                        : 'border-slate-800/60 bg-slate-950/30 opacity-60'
                    }`}
                  >
                    <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-white">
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
                        className="h-4 w-4 accent-emerald-500"
                      />
                      {course.name}{' '}
                      <span className="font-mono text-slate-400">
                        ({course.credits} cr • ~{course.weeklyHours}h/wk)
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
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-emerald-300"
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

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                Live CGPA &amp; Burnout Readout
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="text-xs text-slate-400">Target Term SGPA</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-emerald-400">
                    {projectedSgpa.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-slate-500">{termCredits} active credits</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="text-xs text-slate-400">Post-Term CGPA</div>
                  <div
                    className={`mt-1 font-mono text-2xl font-bold ${
                      projectedCgpa >= 7.3 ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {projectedCgpa.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Goal: ≥7.50 before placements
                  </div>
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  overloaded
                    ? 'border-rose-500/40 bg-rose-950/25 text-rose-200'
                    : 'border-emerald-500/30 bg-emerald-950/15 text-emerald-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Weekly Commitment Load</span>
                  <span className="font-mono">
                    {totalWeeklyHours}h / {sustainableWeeklyCap}h sustainable cap
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                  {overloaded ? (
                    <>
                      <AlertTriangle className="mr-1 inline h-3.5 w-3.5 text-rose-400" />
                      Overload alert: {weeklyCollegeHours}h IITM + {weeklyIndependentAndEnglish}h Cold Coding/English + {cgpa.weeklyPaidWorkHours}h paid work = {totalWeeklyHours}h/week. Deferring 1 project/course protects your SGPA and prevents mid-term collapse.
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-emerald-400" />
                      Sustainable load ({weeklyCollegeHours}h IITM + {weeklyIndependentAndEnglish}h Cold Practice + {cgpa.weeklyPaidWorkHours}h work) leaves margin for 7h sleep &amp; 1h exercise.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. 3-LANE INCOME & 20-APPLICATION PIPELINE */}
      {subTab === 'income' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                  3-Lane 2027 Income Engine
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
                  Active: ₹{activeMonthlyIncome.toLocaleString('en-IN')}/mo
                </span>
              </div>
              <h2 className="text-lg font-semibold text-white">
                Add Outreach / Application ({state.leads.length}/20 Target)
              </h2>

              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="Company, platform, or tutoring batch..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Role (e.g. FastAPI Intern / JEE Maths Tutor / Python RLHF)..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={lane}
                  onChange={(e) => setLane(e.target.value as IncomeLane)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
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
                  placeholder="Est. ₹/month"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Proof link sent or interview takeaway..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <button
                disabled={org.trim().length < 2 || role.trim().length < 2}
                onClick={() => {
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
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
                Add to Pipeline
              </button>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Active Leads &amp; Applications ({state.leads.length})
              </h3>
              {state.leads.map((l) => (
                <div
                  key={l.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-white">{l.organization}</span> —{' '}
                      <span className="text-slate-300">{l.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-emerald-300">
                        ₹{l.monthlyInr.toLocaleString('en-IN')}/mo
                      </span>
                      <select
                        value={l.status}
                        onChange={(e) =>
                          onUpdateLeadStatus(l.id, e.target.value as IncomeLead['status'])
                        }
                        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-white"
                      >
                        <option value="Planned">Planned</option>
                        <option value="Applied">Applied</option>
                        <option value="Interview / Test">Interview / Test</option>
                        <option value="Active / Won">Active / Won</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                      <button
                        onClick={() => onDeleteLead(l.id)}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400">
                    <span>{l.lane}</span>
                    <span className="font-mono">{l.dateSent}</span>
                  </div>
                  {l.learningNote && (
                    <div className="text-[11px] text-slate-300">{l.learningNote}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. SUNDAY 45-MINUTE COLD TEST RUBRIC */}
      {subTab === 'sunday' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-amber-400">
                Sunday 45-Min No-AI Self-Test
              </div>
              <h2 className="text-lg font-semibold text-white">
                Score Out of 10 (Below 7 Auto-Queues 48h Retest)
              </h2>
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Unseen problem attempted (e.g. Grouped SQL + Python CSV)..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="text-slate-400">Paper Approach (0–2)</label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    value={sApp}
                    onChange={(e) => setSApp(Math.min(2, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Working Code (0–4)</label>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={sCor}
                    onChange={(e) => setSCor(Math.min(4, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Edge Cases (0–2)</label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    value={sEdge}
                    onChange={(e) => setSEdge(Math.min(2, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400">Spoken English (0–2)</label>
                  <input
                    type="number"
                    min={0}
                    max={2}
                    value={sEng}
                    onChange={(e) => setSEng(Math.min(2, Math.max(0, Number(e.target.value))))}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-white"
                  />
                </div>
              </div>

              <input
                type="text"
                value={errFix}
                onChange={(e) => setErrFix(e.target.value)}
                placeholder="One specific error to repair on retest..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />

              <button
                disabled={taskTitle.trim().length < 4}
                onClick={() => {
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
                className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
              >
                Log Cold Test ({sApp + sCor + sEdge + sEng}/10)
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Recorded Sunday Cold Tests ({state.sundayTests.length})
              </h3>
              {state.sundayTests.length === 0 ? (
                <p className="text-xs text-slate-400">
                  First 45-minute no-AI cold test is scheduled for Sunday, 20 December 2026.
                </p>
              ) : (
                state.sundayTests.map((t) => {
                  const total =
                    t.approachScore + t.correctnessScore + t.edgeCaseScore + t.englishScore;
                  return (
                    <div
                      key={t.id}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">
                          {t.date} • {t.taskTitle}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono font-bold ${
                            total >= 7
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {total}/10 {total < 7 ? '• 48h Retest Queued' : '• Passed'}
                        </span>
                      </div>
                      <div className="text-slate-400">
                        Approach {t.approachScore}/2 • Code {t.correctnessScore}/4 • Edge{' '}
                        {t.edgeCaseScore}/2 • English {t.englishScore}/2 — Fix: {t.errorToFix}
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
