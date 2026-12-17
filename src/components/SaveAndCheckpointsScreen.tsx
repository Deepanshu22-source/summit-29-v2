'use client';

import React, { useRef, useState } from 'react';
import { CAMPS } from '@/data/campsAndGuides';
import { ALL_SKILLS, SOFT_SKILLS } from '@/data/softSkills';
import { TECHNICAL_SKILLS } from '@/data/technicalSkills';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill } from '@/types/roadmap';
import {
  Award,
  Bookmark,
  ChevronRight,
  Download,
  ExternalLink,
  Smartphone,
  Upload,
} from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onOpenSkill: (skill: RoadmapSkill) => void;
  onReplaceState: (next: RoadmapSaveState) => void;
}

type SectionId = 'checkpoints' | 'backup' | 'badges' | 'pwa';

export default function SaveAndCheckpointsScreen({
  state,
  onOpenSkill,
  onReplaceState,
}: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const [openSection, setOpenSection] = useState<SectionId | null>('checkpoints');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeSkills = ALL_SKILLS.filter(
    (sk) =>
      state.skillStatus[sk.id] === 'studying' ||
      Boolean(state.skillNotes[sk.id])
  );

  const techDone = TECHNICAL_SKILLS.filter(
    (s) => state.skillStatus[s.id] === 'done'
  ).length;
  const softDone = SOFT_SKILLS.filter(
    (s) => state.skillStatus[s.id] === 'done'
  ).length;

  function handleExport() {
    playClickSfx();
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Summit29_Roadmap_Save.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setMsg('Exported Summit29_Roadmap_Save.json!');
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.v === 3 && parsed.skillStatus) {
        onReplaceState({
          v: 3,
          activeCampId:
            typeof parsed.activeCampId === 'number' ? parsed.activeCampId : 0,
          activeSprintId:
            typeof parsed.activeSprintId === 'string' && parsed.activeSprintId
              ? parsed.activeSprintId
              : 'SP-01',
          skillStatus: parsed.skillStatus || {},
          skillNotes: parsed.skillNotes || {},
          campMilestones: parsed.campMilestones || {},
          sprintStepDone: parsed.sprintStepDone || {},
          dailySchedules: parsed.dailySchedules || {},
          dailyReflections: parsed.dailyReflections || {},
        });
        playQuestClearSfx();
        setMsg('Restored your Summit 29 roadmap progress, sprints & schedules!');
        return;
      }
      if (parsed?.v === 1 && parsed.done) {
        const nextStatus = { ...state.skillStatus };
        let count = 0;
        for (const [k, v] of Object.entries(
          parsed.done as Record<string, boolean>
        )) {
          if (v && ALL_SKILLS.some((s) => s.id === k)) {
            nextStatus[k] = 'done';
            count++;
          }
        }
        onReplaceState({ ...state, skillStatus: nextStatus });
        playQuestClearSfx();
        setMsg(`Imported ${count} matching skill completions!`);
        return;
      }
      setMsg('Unrecognized backup JSON file.');
    } catch {
      setMsg('Could not read JSON file.');
    }
  }

  function toggle(id: SectionId) {
    playClickSfx();
    setOpenSection((curr) => (curr === id ? null : id));
  }

  return (
    <div className="space-y-3.5">
      {/* Compact 2-Column Stats Banner */}
      <div className="rpg-boss p-4">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border-2 border-[#142e32] bg-[#0b1b1e] p-3">
            <div className="font-pixel text-[8px] sm:text-[9px] text-[#b8dad5]">
              TECHNICAL MASTERED
            </div>
            <div className="mt-1 font-pixel text-base sm:text-xl text-[#a6e22e]">
              {techDone} / {TECHNICAL_SKILLS.length}
            </div>
          </div>
          <div className="rounded-xl border-2 border-[#142e32] bg-[#0b1b1e] p-3">
            <div className="font-pixel text-[8px] sm:text-[9px] text-[#b8dad5]">
              SOFT SKILLS MASTERED
            </div>
            <div className="mt-1 font-pixel text-base sm:text-xl text-[#ffcf56]">
              {softDone} / {SOFT_SKILLS.length}
            </div>
          </div>
        </div>
      </div>

      {/* Accordion 1: Active Studying & Lecture Checkpoints */}
      <div className="rpg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('checkpoints')}
          className={`w-full px-4 py-3.5 flex items-center justify-between text-left ${
            openSection === 'checkpoints'
              ? 'bg-[#fff3c4] border-b-2 border-[#142e32]'
              : ''
          }`}
        >
          <span className="inline-flex items-center gap-2 font-pixel text-[10px] font-bold text-[#142e32]">
            <Bookmark className="h-4 w-4 text-[#0b6b58]" />
            ACTIVE LECTURE CHECKPOINTS ({activeSkills.length})
          </span>
          <ChevronRight
            className={`h-4 w-4 transition-transform ${
              openSection === 'checkpoints' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {openSection === 'checkpoints' && (
          <div className="p-4 bg-[#faf7ef] space-y-2">
            {activeSkills.length === 0 ? (
              <p className="text-xs font-medium text-[#4a666a]">
                Open any skill card and start its lecture or type a checkpoint note — it will appear right here so you can resume in 1 tap.
              </p>
            ) : (
              activeSkills.map((sk) => (
                <div
                  key={sk.id}
                  className="rounded-xl border-2 border-[#142e32] bg-white p-3 flex items-center justify-between gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      onOpenSkill(sk);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="font-pixel text-[9px] text-[#8f5b00]">
                      {sk.id} • {sk.lectureSource.expertOrOrg}
                    </div>
                    <div className="truncate text-xs sm:text-sm font-extrabold text-[#142e32]">
                      {sk.title}
                    </div>
                    {state.skillNotes[sk.id] && (
                      <div className="truncate text-[11px] font-semibold text-[#0b6b58]">
                        📌 {state.skillNotes[sk.id]}
                      </div>
                    )}
                  </button>
                  <a
                    href={sk.lectureSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rpg-btn-gold shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs"
                  >
                    Resume <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Accordion 2: Backup & Device Sync */}
      <div className="rpg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('backup')}
          className={`w-full px-4 py-3.5 flex items-center justify-between text-left ${
            openSection === 'backup'
              ? 'bg-[#fff3c4] border-b-2 border-[#142e32]'
              : ''
          }`}
        >
          <span className="inline-flex items-center gap-2 font-pixel text-[10px] font-bold text-[#142e32]">
            <Download className="h-4 w-4 text-[#0b6b58]" />
            EXPORT / LOAD BACKUP JSON (MAC ↔ PHONE)
          </span>
          <ChevronRight
            className={`h-4 w-4 transition-transform ${
              openSection === 'backup' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {openSection === 'backup' && (
          <div className="p-4 bg-[#faf7ef] space-y-3">
            <p className="text-xs font-medium text-[#4a666a]">
              All progress auto-saves locally on refresh. Export a JSON file anytime to back up or transfer between your Mac and phone.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="rpg-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Export Save JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  fileRef.current?.click();
                }}
                className="rpg-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Upload className="h-3.5 w-3.5" />
                Load Save JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
            {msg && (
              <p className="rounded-xl border-2 border-[#0b6b58] bg-[#e6f5ed] p-2.5 text-xs font-bold text-[#093d32]">
                ★ {msg}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Accordion 3: Camp Badges Earned */}
      <div className="rpg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('badges')}
          className={`w-full px-4 py-3.5 flex items-center justify-between text-left ${
            openSection === 'badges'
              ? 'bg-[#fff3c4] border-b-2 border-[#142e32]'
              : ''
          }`}
        >
          <span className="inline-flex items-center gap-2 font-pixel text-[10px] font-bold text-[#142e32]">
            <Award className="h-4 w-4 text-[#0b6b58]" />
            10 CAMP MILESTONE BADGES
          </span>
          <ChevronRight
            className={`h-4 w-4 transition-transform ${
              openSection === 'badges' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {openSection === 'badges' && (
          <div className="p-4 bg-[#faf7ef] flex flex-wrap gap-1.5">
            {CAMPS.map((c) => {
              const earned = Boolean(state.campMilestones[c.id]);
              return (
                <span
                  key={c.id}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-pixel text-[9px] ${
                    earned
                      ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32] font-bold'
                      : 'border-[#c7d2c9] bg-white text-[#567175]'
                  }`}
                >
                  <Award className="h-3 w-3" />
                  L{c.number} {c.milestoneBadge}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Accordion 4: Offline PWA & Persistent Storage */}
      <div className="rpg-card overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('pwa')}
          className={`w-full px-4 py-3.5 flex items-center justify-between text-left ${
            openSection === 'pwa'
              ? 'bg-[#fff3c4] border-b-2 border-[#142e32]'
              : ''
          }`}
        >
          <span className="inline-flex items-center gap-2 font-pixel text-[10px] font-bold text-[#142e32]">
            <Smartphone className="h-4 w-4 text-[#0b6b58]" />
            OFFLINE PWA &amp; INSTALL GUIDE
          </span>
          <ChevronRight
            className={`h-4 w-4 transition-transform ${
              openSection === 'pwa' ? 'rotate-90' : ''
            }`}
          />
        </button>

        {openSection === 'pwa' && (
          <div className="p-4 bg-[#faf7ef] space-y-1.5 text-xs font-semibold text-[#142e32]">
            <p>• Works 100% offline once opened — persistent storage is enabled.</p>
            <p>• <strong>Mac Chrome/Edge:</strong> Click <strong>Install App</strong> in top bar or browser URL bar.</p>
            <p>• <strong>Android Chrome:</strong> Tap <strong>Install App</strong> / <strong>Add to Home Screen</strong>.</p>
            <p>• <strong>iPhone Safari:</strong> Tap <strong>Share → Add to Home Screen</strong>.</p>
          </div>
        )}
      </div>
    </div>
  );
}
