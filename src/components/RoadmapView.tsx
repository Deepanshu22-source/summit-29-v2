'use client';

import React, { useState } from 'react';
import PixelWorldMap from '@/components/PixelWorldMap';
import { getBiomeArt } from '@/components/TodayView';
import { MODULES, PHASES } from '@/data/curriculum';
import {
  playClickSfx,
  playDamageSfx,
  playQuestClearSfx,
  playTravelSfx,
  spawnPixelConfetti,
} from '@/lib/gameSfx';
import { DepthSpike, ModuleSkill, SummitState } from '@/types/summit';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  ExternalLink,
  Flag,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';

interface Props {
  state: SummitState;
  onSelectPhase: (phaseId: number) => void;
  onSelectSpike: (spike: DepthSpike) => void;
  onCompleteModule: (mod: ModuleSkill, proofNote: string) => void;
  onPassScenario: (moduleId: string) => void;
  onOpenArena: (challengeId: string) => void;
}

const VERDICT_PILL: Record<ModuleSkill['verdict'], { label: string; cls: string }> = {
  ironclad: {
    label: '★ IRONCLAD MOAT',
    cls: 'bg-[#dff3e8] text-[#0b6b58] border-[#0b6b58]',
  },
  'new-2027': {
    label: '✦ 2027–30 ARCANE SKILL',
    cls: 'bg-[#efe3ff] text-[#5e2ca5] border-[#5e2ca5]',
  },
  transforming: {
    label: '⚔️ HIRING GATE',
    cls: 'bg-[#e0f0ff] text-[#0f5499] border-[#0f5499]',
  },
  'fast-pass': {
    label: '⚡ FAST-PASS IITM',
    cls: 'bg-[#fff0c2] text-[#8f5b00] border-[#8f5b00]',
  },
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
  const biome = getBiomeArt(phase.id);

  function isModuleComplete(m: ModuleSkill): boolean {
    const prog = state.modules[m.id];
    const arenaOk = m.arenaChallengeId
      ? Boolean(state.challenges[m.arenaChallengeId]?.passed)
      : true;
    return Boolean(prog?.completedAt) && arenaOk;
  }

  const completedPhaseIds = PHASES.filter((p) => {
    const mods = MODULES.filter(
      (m) => m.phaseId === p.id && (!m.spike || m.spike === state.selectedSpike)
    );
    return mods.length > 0 && mods.every(isModuleComplete);
  }).map((p) => p.id);

  const phaseModules = MODULES.filter((m) => {
    if (m.phaseId !== viewPhaseId) return false;
    if (m.spike && m.spike !== state.selectedSpike) return false;
    return true;
  });

  const doneInPhase = phaseModules.filter(isModuleComplete).length;

  return (
    <div className="space-y-6">
      {/* Top Expedition Map + Camp Dossier Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PixelWorldMap
            selectedPhaseId={viewPhaseId}
            activePhaseId={state.activePhaseId}
            completedPhaseIds={completedPhaseIds}
            onSelectNode={(id) => {
              setViewPhaseId(id);
              setOpenModuleId(null);
            }}
          />
        </div>

        {/* Right: Illustrated Camp Dossier Card */}
        <div className="rpg-card overflow-hidden flex flex-col justify-between lg:col-span-5">
          <div>
            <div
              className="relative h-32 w-full bg-cover bg-center border-b-[2.5px] border-[#142e32] pixel-art"
              style={{ backgroundImage: `url(${biome.src})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#142e32]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <span className="font-pixel text-[10px] text-[#ffcf56]">
                  CAMP 0{phase.id + 1} • {phase.window}
                </span>
                <span className="rounded-md border border-[#142e32] bg-[#fffdf8] px-2 py-0.5 font-pixel text-[10px] text-[#142e32]">
                  {doneInPhase}/{phaseModules.length} QUESTS
                </span>
              </div>
            </div>

            <div className="p-5 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#142e32] bg-[#fff2bd] px-2.5 py-0.5 font-pixel text-[10px] text-[#142e32]">
                <Flag className="h-3 w-3" />
                BADGE: {phase.badge.toUpperCase()}
              </div>
              <h2 className="text-xl font-extrabold text-[#142e32]">{phase.title}</h2>
              <p className="text-xs font-medium leading-relaxed text-[#355256]">
                {phase.mission}
              </p>
              <div className="rounded-xl border-2 border-[#c7d2c9] bg-[#f8f5ec] p-3 text-xs text-[#142e32]">
                <span className="font-pixel text-[10px] text-[#0b6b58]">BOSS GATE: </span>
                {phase.gate}
              </div>
            </div>
          </div>

          <div className="border-t-2 border-[#e5e0d0] bg-[#faf7ef] px-5 py-3.5 flex items-center justify-between gap-2">
            {state.activePhaseId === phase.id ? (
              <span className="font-pixel text-xs text-[#0b6b58]">
                ⛺ YOUR ACTIVE BASECAMP
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTravelSfx();
                  onSelectPhase(phase.id);
                }}
                className="rpg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <Compass className="h-4 w-4" />
                Move Hiker to Camp 0{phase.id + 1}
              </button>
            )}
            <span className="font-pixel text-[10px] text-[#567175]">
              CLICK NODES 1–8 ON MAP
            </span>
          </div>
        </div>
      </div>

      {/* 2028 RPG Class Specialization Tree (Visible on Camp 7 / Phase 6) */}
      {phase.id === 6 && (
        <div className="rpg-card p-6 space-y-3 bg-[#fdf8ff]">
          <div className="font-pixel text-xs text-[#5e2ca5]">
            ✦ CHOOSE YOUR 2028 MASTER CLASS (SWITCHABLE ANYTIME)
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {(
              [
                {
                  id: 'applied-ai',
                  title: '🧙‍♂️ Applied AI & Post-Training Mage',
                  desc: 'LoRA/DPO model distillation, multi-agent CI evals, streaming AI products.',
                },
                {
                  id: 'ai-infra',
                  title: '⚒️ AI Infra & GPU Forge Master',
                  desc: 'vLLM serving, KV-cache memory math, FP8/INT4 quantization, CUDA profiler.',
                },
                {
                  id: 'data-systems',
                  title: '🏰 Distributed Systems Architect',
                  desc: 'Idempotent lakehouse pipelines, Redis stampede locks, high-load worker queues.',
                },
              ] as const
            ).map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  playTravelSfx();
                  onSelectSpike(sp.id);
                }}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  state.selectedSpike === sp.id
                    ? 'border-[#142e32] bg-[#ffcf56] shadow-[0_4px_0_#142e32]'
                    : 'border-[#c7d2c9] bg-white hover:border-[#142e32]'
                }`}
              >
                <div className="text-sm font-extrabold text-[#142e32]">{sp.title}</div>
                <div className="mt-1 text-xs font-medium text-[#355256]">{sp.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Camp Quest Scrolls */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-pixel text-sm text-[#142e32]">
            📜 CAMP 0{phase.id + 1} QUEST SCROLLS ({doneInPhase}/{phaseModules.length})
          </h3>
          <span className="text-xs font-medium text-[#4a666a]">
            Click any quest scroll to open its Field Guide, Riddle &amp; Dungeon Trial
          </span>
        </div>

        {phaseModules.map((mod, idx) => {
          const isOpen = openModuleId === mod.id;
          const prog = state.modules[mod.id];
          const complete = isModuleComplete(mod);
          const vPill = VERDICT_PILL[mod.verdict];
          const arenaDone = mod.arenaChallengeId
            ? Boolean(state.challenges[mod.arenaChallengeId]?.passed)
            : true;
          const picked = selectedChoice[mod.id];
          const proofVal =
            proofDrafts[mod.id] !== undefined ? proofDrafts[mod.id] : prog?.proofNote || '';

          return (
            <div
              key={mod.id}
              className={`rpg-card overflow-hidden transition ${
                complete ? 'bg-[#f1fbf5]' : 'bg-[#fffdf8]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  setOpenModuleId(isOpen ? null : mod.id);
                }}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#142e32] font-pixel text-xs font-bold ${
                      complete
                        ? 'bg-[#a6e22e] text-[#142e32]'
                        : 'bg-[#f4efe2] text-[#142e32]'
                    }`}
                  >
                    {complete ? '✓' : `Q${idx + 1}`}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-pixel text-[10px] text-[#567175]">{mod.id}</span>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-pixel text-[9px] ${vPill.cls}`}
                      >
                        {vPill.label}
                      </span>
                      <span className="rounded-md border border-[#c7d2c9] bg-[#f8f5ec] px-2 py-0.5 font-pixel text-[9px] text-[#142e32]">
                        {mod.aiZone === 'cold'
                          ? '0% AI COLD'
                          : mod.aiZone === 'socratic'
                          ? 'SOCRATIC HINT'
                          : 'SPEC-SUPERVISED'}
                      </span>
                    </div>
                    <h4 className="text-base font-extrabold text-[#142e32]">{mod.title}</h4>
                    <p className="text-xs font-medium text-[#4a666a]">{mod.summary}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {complete ? (
                    <span className="rounded-lg border-2 border-[#142e32] bg-[#a6e22e] px-2.5 py-1 font-pixel text-[10px] font-bold text-[#142e32]">
                      +50 XP ★
                    </span>
                  ) : (
                    <span className="font-pixel text-[10px] text-[#0b6b58]">OPEN</span>
                  )}
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-[#142e32]" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-[#142e32]" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="space-y-5 border-t-2 border-[#e5e0d0] bg-[#faf7ef] p-5">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* Canonical Training Scroll */}
                    <div className="rounded-2xl border-2 border-[#142e32] bg-[#132c30] p-4 text-white">
                      <div className="font-pixel text-[10px] text-[#ffcf56]">
                        📖 PRIMARY TRAINING SCROLL
                      </div>
                      <div className="mt-1.5 text-base font-bold text-white">
                        {mod.primaryResource.title}
                      </div>
                      <p className="mt-1 text-xs text-[#cde3df]">
                        {mod.primaryResource.provider} • {mod.primaryResource.note}
                      </p>
                      <a
                        href={mod.primaryResource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#a6e22e] px-3.5 py-1.5 text-xs font-extrabold text-[#142e32] hover:bg-[#b8f046]"
                      >
                        Open Resource Scroll
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    {/* Quest Objective & Linked Dungeon Monster */}
                    <div className="rounded-2xl border-2 border-[#142e32] bg-white p-4 flex flex-col justify-between">
                      <div>
                        <div className="font-pixel text-[10px] text-[#0b6b58]">
                          ⚔️ PROOF-OF-WORK OBJECTIVE
                        </div>
                        <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#142e32]">
                          {mod.deliverable}
                        </p>
                      </div>
                      {mod.arenaChallengeId && (
                        <button
                          type="button"
                          onClick={() => {
                            playClickSfx();
                            onOpenArena(mod.arenaChallengeId!);
                          }}
                          className="rpg-btn-gold mt-3 inline-flex items-center gap-1.5 self-start px-3.5 py-2 text-xs"
                        >
                          <Swords className="h-3.5 w-3.5" />
                          {arenaDone
                            ? `Dungeon ${mod.arenaChallengeId} Defeated ✓`
                            : `Fight Required Monster (${mod.arenaChallengeId})`}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Guardian Riddle (4-Option Engineering Scenario) */}
                  <div className="rounded-2xl border-2 border-[#142e32] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#0f5499]">
                        <Shield className="h-3.5 w-3.5" />
                        GUARDIAN ENGINEERING RIDDLE
                      </span>
                      {prog?.scenarioPassed && (
                        <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#0b6b58]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          RIDDLE SOLVED
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-extrabold text-[#142e32]">
                      {mod.scenario.question}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {mod.scenario.options.map((opt, cIdx) => {
                        const isPicked = picked === cIdx;
                        const isRight = cIdx === mod.scenario.correctIndex;
                        let cls =
                          'border-[#c7d2c9] bg-[#faf7ef] text-[#142e32] hover:border-[#142e32]';
                        if (picked !== undefined) {
                          if (isRight) {
                            cls = 'border-[#0b6b58] bg-[#dff3e8] text-[#093d32] font-bold';
                          } else if (isPicked) {
                            cls = 'border-[#c0392b] bg-[#fde8e6] text-[#7c1d13]';
                          }
                        }
                        return (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => {
                              setSelectedChoice((prev) => ({ ...prev, [mod.id]: cIdx }));
                              if (cIdx === mod.scenario.correctIndex) {
                                playQuestClearSfx();
                                onPassScenario(mod.id);
                              } else {
                                playDamageSfx();
                              }
                            }}
                            className={`rounded-xl border-2 p-3 text-left text-xs leading-relaxed transition ${cls}`}
                          >
                            <span className="mr-1.5 font-pixel">
                              {['A', 'B', 'C', 'D'][cIdx]}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <p className="mt-3 rounded-xl bg-[#f4efe2] p-3 text-xs font-medium text-[#142e32]">
                        <strong>Lore Explanation:</strong> {mod.scenario.explanation}
                      </p>
                    )}
                  </div>

                  {/* Sage Prompt + Claim Quest Reward */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border-2 border-[#c7d2c9] bg-white p-4">
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-[10px] text-[#5e2ca5]">
                          🧙‍♂️ SOCRATIC SAGE PROMPT
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            playClickSfx();
                            await navigator.clipboard.writeText(mod.socraticPrompt);
                            setCopiedId(mod.id);
                            window.setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="rpg-btn-ghost inline-flex items-center gap-1 px-2.5 py-1 text-[11px]"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedId === mod.id ? 'Copied!' : 'Copy Scroll'}
                        </button>
                      </div>
                      <p className="mt-2 text-xs italic leading-relaxed text-[#355256]">
                        &ldquo;{mod.socraticPrompt}&rdquo;
                      </p>
                    </div>

                    <div className="rounded-2xl border-2 border-[#142e32] bg-white p-4 space-y-2.5">
                      <div className="font-pixel text-[10px] text-[#0b6b58]">
                        🏆 CLAIM QUEST REWARD (+50 XP)
                      </div>
                      <input
                        type="text"
                        value={proofVal}
                        onChange={(e) =>
                          setProofDrafts((prev) => ({ ...prev, [mod.id]: e.target.value }))
                        }
                        placeholder="Paste GitHub commit, repo link, or what you tested unaided..."
                        className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs text-[#142e32] focus:border-[#142e32] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={
                          !(prog?.scenarioPassed || picked === mod.scenario.correctIndex) ||
                          !arenaDone ||
                          proofVal.trim().length < 10
                        }
                        onClick={() => {
                          onCompleteModule(mod, proofVal.trim());
                          playQuestClearSfx();
                          spawnPixelConfetti();
                        }}
                        className="rpg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {complete ? 'Update Quest Log' : 'Complete Quest • +50 XP'}
                      </button>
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
