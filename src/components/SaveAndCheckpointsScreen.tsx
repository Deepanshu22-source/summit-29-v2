'use client';

import React, { useRef, useState } from 'react';
import { CAMPS } from '@/data/campsAndGuides';
import { ALL_SKILLS, SOFT_SKILLS } from '@/data/softSkills';
import { TECHNICAL_SKILLS } from '@/data/technicalSkills';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { RoadmapSaveState, RoadmapSkill } from '@/types/roadmap';
import { Award, Bookmark, Download, ExternalLink, Upload } from 'lucide-react';

interface Props {
  state: RoadmapSaveState;
  onOpenSkill: (skill: RoadmapSkill) => void;
  onReplaceState: (next: RoadmapSaveState) => void;
}

export default function SaveAndCheckpointsScreen({
  state,
  onOpenSkill,
  onReplaceState,
}: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const activeSkills = ALL_SKILLS.filter(
    (sk) => state.skillStatus[sk.id] === 'studying' || Boolean(state.skillNotes[sk.id])
  );

  const techDone = TECHNICAL_SKILLS.filter((s) => state.skillStatus[s.id] === 'done').length;
  const softDone = SOFT_SKILLS.filter((s) => state.skillStatus[s.id] === 'done').length;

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
    setMsg('Exported Summit29_Roadmap_Save.json! Load it on any browser or phone.');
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
          activeCampId: typeof parsed.activeCampId === 'number' ? parsed.activeCampId : 0,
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
        setMsg('Restored your Summit 29 roadmap progress, sprint steps, and checkpoints!');
        return;
      }
      // Support importing ChatGPT v1 Summit29_practice.json
      if (parsed?.v === 1 && parsed.done) {
        const nextStatus = { ...state.skillStatus };
        let count = 0;
        for (const [k, v] of Object.entries(parsed.done as Record<string, boolean>)) {
          if (v && ALL_SKILLS.some((s) => s.id === k)) {
            nextStatus[k] = 'done';
            count++;
          }
        }
        onReplaceState({ ...state, skillStatus: nextStatus });
        playQuestClearSfx();
        setMsg(`Imported ${count} matching skill completions from v1 JSON!`);
        return;
      }
      setMsg('Unrecognized backup JSON file.');
    } catch {
      setMsg('Could not read JSON file.');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Active Studying & Lecture Checkpoints */}
      <div className="space-y-4 lg:col-span-7">
        <div className="rpg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 font-pixel text-xs text-[#0b6b58]">
              <Bookmark className="h-4 w-4" />
              IN-PROGRESS SKILLS &amp; LECTURE CHECKPOINTS ({activeSkills.length})
            </div>
          </div>

          {activeSkills.length === 0 ? (
            <p className="text-xs font-medium leading-relaxed text-[#4a666a]">
              Click any skill on the Roadmap and open its locked lecture source or write a checkpoint note (e.g., <em>&ldquo;UDS 3.0 Phase 1 OOP Lecture 8 • CS50P Set 4&rdquo;</em>) — it will appear right here so you never lose your place.
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeSkills.map((sk) => (
                <div
                  key={sk.id}
                  className="rounded-2xl border-2 border-[#142e32] bg-[#fff9e6] p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      playClickSfx();
                      onOpenSkill(sk);
                    }}
                    className="text-left space-y-1 flex-1"
                  >
                    <div className="font-pixel text-[10px] text-[#8f5b00]">
                      {sk.id} • {sk.subjectGroup.toUpperCase()} •{' '}
                      {state.skillStatus[sk.id] === 'done' ? 'MASTERED ★' : 'STUDYING NOW'}
                    </div>
                    <div className="text-sm font-extrabold text-[#142e32]">{sk.title}</div>
                    <div className="text-[11px] font-bold text-[#0b6b58]">
                      🎥 {sk.lectureSource.expertOrOrg}
                    </div>
                    {state.skillNotes[sk.id] && (
                      <div className="text-xs font-semibold text-[#355256]">
                        📌 {state.skillNotes[sk.id]}
                      </div>
                    )}
                  </button>
                  <a
                    href={sk.lectureSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rpg-btn-gold inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                  >
                    Resume Lecture <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Summary Stats, Badges & Portable Save */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rpg-boss p-6 space-y-4">
          <div className="font-pixel text-xs text-[#ffcf56]">
            ★ EXPEDITION PROGRESS (2026–2029)
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] p-4">
              <div className="font-pixel text-[9px] text-[#b8dad5]">TECHNICAL</div>
              <div className="mt-1 font-pixel text-xl text-[#a6e22e]">
                {techDone} / {TECHNICAL_SKILLS.length}
              </div>
            </div>
            <div className="rounded-2xl border-2 border-[#142e32] bg-[#0b1b1e] p-4">
              <div className="font-pixel text-[9px] text-[#b8dad5]">SOFT SKILLS</div>
              <div className="mt-1 font-pixel text-xl text-[#ffcf56]">
                {softDone} / {SOFT_SKILLS.length}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-pixel text-[10px] text-[#c3ed92]">CAMP BADGES EARNED</div>
            <div className="flex flex-wrap gap-1.5">
              {CAMPS.map((c) => {
                const earned = Boolean(state.campMilestones[c.id]);
                return (
                  <span
                    key={c.id}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-pixel text-[9px] ${
                      earned
                        ? 'border-[#142e32] bg-[#ffcf56] text-[#142e32] font-bold'
                        : 'border-[#31585e] bg-[#0d2226] text-[#6d9499]'
                    }`}
                  >
                    <Award className="h-3 w-3" />
                    L{c.number} {c.milestoneBadge}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rpg-card p-6 space-y-3">
          <div className="font-pixel text-[10px] text-[#0b6b58]">
            📲 INSTALLABLE OFFLINE PWA + PERSISTENT STORAGE
          </div>
          <p className="text-xs font-medium leading-relaxed text-[#4a666a]">
            Summit 29 is an offline-capable <strong>Progressive Web App (PWA)</strong> with persistent storage enabled:
          </p>
          <ul className="space-y-1 text-xs font-semibold text-[#142e32]">
            <li>• <strong>Mac / Windows (Chrome, Edge, Brave):</strong> Click <strong>Install App</strong> in the top bar (or the install icon in your browser address bar) to pin Summit 29 to your Mac Dock.</li>
            <li>• <strong>Android (Chrome):</strong> Tap <strong>Install App</strong> / <strong>Add to Home Screen</strong>.</li>
            <li>• <strong>iPhone / iPad (Safari):</strong> Tap <strong>Share → Add to Home Screen</strong>.</li>
          </ul>
        </div>

        <div className="rpg-card p-6 space-y-3">
          <div className="font-pixel text-[10px] text-[#0b6b58]">
            🎒 BACKUP &amp; DEVICE SYNC (MAC ↔ PHONE)
          </div>
          <p className="text-xs font-medium text-[#4a666a]">
            Progress saves automatically in this browser. Export a JSON Save Scroll anytime to transfer your checkpoints to another device.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              className="rpg-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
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
              className="rpg-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 text-xs"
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
            <p className="rounded-xl border-2 border-[#0b6b58] bg-[#e6f5ed] p-3 text-xs font-bold text-[#093d32]">
              ★ {msg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
