'use client';

import React, { useState } from 'react';
import { MODULES, PHASES } from '@/data/curriculum';
import { DepthSpike, ModuleSkill, SummitState } from '@/types/summit';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Layers,
  Shield,
  Sparkles,
  Terminal,
} from 'lucide-react';

interface Props {
  state: SummitState;
  onSelectPhase: (phaseId: number) => void;
  onSelectSpike: (spike: DepthSpike) => void;
  onCompleteModule: (mod: ModuleSkill, proofNote: string) => void;
  onPassScenario: (moduleId: string) => void;
  onOpenArena: (challengeId: string) => void;
}

const VERDICT_BADGE: Record<ModuleSkill['verdict'], { label: string; cls: string }> = {
  ironclad: {
    label: 'Ironclad Moat',
    cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  'new-2027': {
    label: 'Added 2027–2030 AI Moat',
    cls: 'border-purple-500/40 bg-purple-500/15 text-purple-200',
  },
  transforming: {
    label: 'Transforming Gate',
    cls: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  },
  'fast-pass': {
    label: 'Fast-Pass IITM Block',
    cls: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
};

const ZONE_BADGE: Record<ModuleSkill['aiZone'], string> = {
  cold: 'Zone 1: 0% AI Cold',
  socratic: 'Zone 2: Socratic Hint Only',
  'spec-supervised': 'Zone 3: Spec-First Supervised AI',
};

export default function RoadmapView({
  state,
  onSelectPhase,
  onSelectSpike,
  onCompleteModule,
  onPassScenario,
  onOpenArena,
}: Props) {
  const [viewPhaseId, setViewPhaseId] = useState<number>(state.activePhaseId);
  const [openModuleId, setOpenModuleId] = useState<string | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<Record<string, number>>({});
  const [proofDrafts, setProofDrafts] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const phase = PHASES.find((p) => p.id === viewPhaseId) || PHASES[0];

  const phaseModules = MODULES.filter((m) => {
    if (m.phaseId !== viewPhaseId) return false;
    if (m.spike && m.spike !== state.selectedSpike) return false;
    return true;
  });

  function isModuleComplete(m: ModuleSkill): boolean {
    const prog = state.modules[m.id];
    const arenaOk = m.arenaChallengeId ? Boolean(state.challenges[m.arenaChallengeId]?.passed) : true;
    return Boolean(prog?.completedAt) && arenaOk;
  }

  return (
    <div className="space-y-6">
      {/* 8-Phase Horizontal Selector */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
        {PHASES.map((p) => {
          const mods = MODULES.filter(
            (m) => m.phaseId === p.id && (!m.spike || m.spike === state.selectedSpike)
          );
          const done = mods.filter(isModuleComplete).length;
          const isCurrent = viewPhaseId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => {
                setViewPhaseId(p.id);
                setOpenModuleId(null);
              }}
              className={`rounded-xl border p-3 text-left transition ${
                isCurrent
                  ? 'border-emerald-500 bg-emerald-950/30'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>P0{p.id}</span>
                <span>
                  {done}/{mods.length}
                </span>
              </div>
              <div className="mt-1 line-clamp-2 text-xs font-semibold text-white">
                {p.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Phase Header */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              {phase.code} • {phase.window} • Badge: {phase.badge}
            </div>
            <h2 className="text-xl font-semibold text-white">{phase.title}</h2>
            <p className="max-w-3xl text-sm text-slate-300">{phase.mission}</p>
            <p className="text-xs text-slate-400">
              <strong className="text-slate-200">Completion Gate:</strong> {phase.gate}
            </p>
          </div>

          {state.activePhaseId !== phase.id ? (
            <button
              onClick={() => onSelectPhase(phase.id)}
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
            >
              Set as Active Today Phase
            </button>
          ) : (
            <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              ★ Active Phase
            </span>
          )}
        </div>

        {/* Selectable 2028 Depth Spike Switcher on Phase 6 */}
        {phase.id === 6 && (
          <div className="mt-5 rounded-xl border border-purple-500/30 bg-purple-950/20 p-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-300">
              <Layers className="h-4 w-4" />
              Choose Your 2028 Specialist Depth Spike (Switchable Based on Phase 3–5 Evidence)
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
              {(
                [
                  {
                    id: 'applied-ai',
                    name: 'Spike A: Applied AI & Post-Training',
                    desc: 'LoRA/DPO distillation, agent eval harnesses, full-stack streaming AI products.',
                  },
                  {
                    id: 'ai-infra',
                    name: 'Spike B: AI Infra & LLM Serving',
                    desc: 'vLLM, KV-cache, FP8/INT4 quantization, PyTorch profiler & CUDA fundamentals.',
                  },
                  {
                    id: 'data-systems',
                    name: 'Spike C: Distributed Backend & Data',
                    desc: 'Idempotent ELT pipelines, Redis stampede defense, worker queues & high-load APIs.',
                  },
                ] as const
              ).map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => onSelectSpike(sp.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    state.selectedSpike === sp.id
                      ? 'border-purple-400 bg-purple-500/20 text-white'
                      : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-semibold text-white">{sp.name}</div>
                  <div className="mt-1 text-[11px] leading-relaxed text-slate-300">
                    {sp.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Progressive-Disclosure Module Cards */}
      <div className="space-y-3">
        {phaseModules.map((mod) => {
          const isOpen = openModuleId === mod.id;
          const prog = state.modules[mod.id];
          const complete = isModuleComplete(mod);
          const vBadge = VERDICT_BADGE[mod.verdict];
          const arenaDone = mod.arenaChallengeId
            ? Boolean(state.challenges[mod.arenaChallengeId]?.passed)
            : true;
          const picked = selectedChoice[mod.id];
          const proofVal =
            proofDrafts[mod.id] !== undefined ? proofDrafts[mod.id] : prog?.proofNote || '';

          return (
            <div
              key={mod.id}
              className={`rounded-2xl border transition ${
                complete
                  ? 'border-emerald-500/40 bg-emerald-950/10'
                  : 'border-slate-800 bg-slate-900/70'
              }`}
            >
              <button
                onClick={() => setOpenModuleId(isOpen ? null : mod.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{mod.id}</span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${vBadge.cls}`}
                    >
                      {vBadge.label}
                    </span>
                    <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[11px] font-mono text-slate-300">
                      {ZONE_BADGE[mod.aiZone]}
                    </span>
                    {mod.iitmLink && (
                      <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] text-sky-300">
                        {mod.iitmLink}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-white">{mod.title}</h3>
                  <p className="text-xs text-slate-400">{mod.summary}</p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {complete ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-slate-500">Open</span>
                  )}
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="space-y-5 border-t border-slate-800/80 p-5">
                  {/* Canonical Resource + Deliverable */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        Single Canonical Resource (Zero Duplicates)
                      </div>
                      <a
                        href={mod.primaryResource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
                      >
                        {mod.primaryResource.title}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <div className="mt-0.5 text-xs text-slate-400">
                        {mod.primaryResource.provider} • {mod.primaryResource.note}
                      </div>
                      <div className="mt-2 text-[11px] font-mono text-slate-500">
                        Replaces v1 IDs: {mod.legacyIds}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                        Required Proof-of-Work Deliverable
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                        {mod.deliverable}
                      </p>
                      {mod.arenaChallengeId && (
                        <button
                          onClick={() => onOpenArena(mod.arenaChallengeId!)}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                        >
                          <Terminal className="h-3.5 w-3.5" />
                          {arenaDone
                            ? `Arena ${mod.arenaChallengeId} Passed ✓ (Re-open)`
                            : `Solve Required ${mod.arenaChallengeId} in Cold Arena`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Production Engineering Scenario Check */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-sky-400">
                        <Shield className="h-3.5 w-3.5" />
                        Engineering Judgment Check
                      </span>
                      {prog?.scenarioPassed && (
                        <span className="text-xs font-medium text-emerald-400">
                          ✓ Scenario Cleared
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-medium text-white">
                      {mod.scenario.question}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {mod.scenario.options.map((opt, idx) => {
                        const isPicked = picked === idx;
                        const isRight = idx === mod.scenario.correctIndex;
                        let style =
                          'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700';
                        if (picked !== undefined) {
                          if (isRight) {
                            style = 'border-emerald-500/60 bg-emerald-950/30 text-emerald-200';
                          } else if (isPicked) {
                            style = 'border-rose-500/60 bg-rose-950/30 text-rose-200';
                          }
                        }
                        return (
                          <button
                            key={idx}
                            onClick={() => {
                              setSelectedChoice((prev) => ({ ...prev, [mod.id]: idx }));
                              if (idx === mod.scenario.correctIndex) {
                                onPassScenario(mod.id);
                              }
                            }}
                            className={`rounded-lg border p-3 text-left text-xs leading-relaxed transition ${style}`}
                          >
                            <span className="mr-1.5 font-mono font-bold">
                              {['A', 'B', 'C', 'D'][idx]}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-300">
                        <strong className="text-white">Why:</strong> {mod.scenario.explanation}
                      </p>
                    )}
                  </div>

                  {/* Socratic Coach Prompt + Proof Submission */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-purple-300">
                          Socratic AI Drill Prompt (Use After Cold Attempt)
                        </span>
                        <button
                          onClick={async () => {
                            await navigator.clipboard.writeText(mod.socraticPrompt);
                            setCopiedId(mod.id);
                            window.setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedId === mod.id ? 'Copied ✓' : 'Copy'}
                        </button>
                      </div>
                      <p className="mt-2 text-xs italic leading-relaxed text-slate-300">
                        &ldquo;{mod.socraticPrompt}&rdquo;
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-2.5">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                        Lock Proof-of-Work Link / Commit / Verification Note
                      </div>
                      <input
                        type="text"
                        value={proofVal}
                        onChange={(e) =>
                          setProofDrafts((prev) => ({ ...prev, [mod.id]: e.target.value }))
                        }
                        placeholder="GitHub commit URL, benchmark metric, or local repo path..."
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                      />
                      <button
                        disabled={
                          !(prog?.scenarioPassed || picked === mod.scenario.correctIndex) ||
                          !arenaDone ||
                          proofVal.trim().length < 10
                        }
                        onClick={() => onCompleteModule(mod, proofVal.trim())}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {complete ? 'Update Proof Note' : 'Verify & Complete Module'}
                      </button>
                      {(!arenaDone || !prog?.scenarioPassed) && (
                        <div className="text-[11px] text-slate-400">
                          Requires: {mod.arenaChallengeId && !arenaDone ? `Pass ${mod.arenaChallengeId} in Arena • ` : ''}
                          {!prog?.scenarioPassed ? 'Pass Engineering Judgment Check • ' : ''}
                          10+ char proof note.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
