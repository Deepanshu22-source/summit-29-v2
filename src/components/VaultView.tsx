'use client';

import React, { useRef, useState } from 'react';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { importLegacyV1Backup, sha256Hex, todayIso } from '@/lib/storage';
import { MistakeCategory, SummitState } from '@/types/summit';
import { Check, Download, KeyRound, Plus, ShieldAlert, Upload } from 'lucide-react';

interface Props {
  state: SummitState;
  onReplaceState: (next: SummitState) => void;
  onAddMistake: (topic: string, category: MistakeCategory, whatFailed: string, fixRule: string) => void;
  onToggleMistakeRetested: (id: string) => void;
  onLockNow: () => void;
}

export default function VaultView({
  state,
  onReplaceState,
  onAddMistake,
  onToggleMistakeRetested,
  onLockNow,
}: Props) {
  const [topic, setTopic] = useState('');
  const [cat, setCat] = useState<MistakeCategory>('edge-case');
  const [failed, setFailed] = useState('');
  const [rule, setRule] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function exportJson() {
    playClickSfx();
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Summit29_SaveScroll_${todayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setStatusMsg('Save Scroll exported! Keep it safe for switching between Mac and Phone.');
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed?.v === 2 && parsed.cgpa) {
        onReplaceState(parsed as SummitState);
        playQuestClearSfx();
        setStatusMsg('Summit 29 v2 Save Scroll restored!');
        return;
      }
      if (parsed?.v === 1 && parsed.done) {
        const { next, importedCount } = importLegacyV1Backup(state, parsed);
        onReplaceState(next);
        playQuestClearSfx();
        setStatusMsg(`Migrated ${importedCount} cleared quests from ChatGPT Summit 29 v1!`);
        return;
      }
      setStatusMsg('Unrecognized JSON save format.');
    } catch {
      setStatusMsg('Could not read JSON Save Scroll.');
    }
  }

  async function handleSetPin() {
    if (pinInput.trim().length < 4) return;
    const hash = await sha256Hex(pinInput.trim());
    onReplaceState({ ...state, pinHash: hash });
    playQuestClearSfx();
    setPinInput('');
    setStatusMsg('Camp Seal enabled! No external .txt key file needed.');
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Mistake Tome */}
      <div className="lg:col-span-7">
        <div className="rpg-card p-6 space-y-4">
          <div>
            <div className="font-pixel text-[10px] text-[#9e6b00]">
              📖 ADVENTURER&apos;S MISTAKE TOME ({state.mistakes.length} RUNES)
            </div>
            <h2 className="text-xl font-extrabold text-[#142e32]">
              Turn Every Defeat Into Permanent Armor
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Monster / Topic (e.g. SQL LEFT JOIN count)"
              className="rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs font-semibold"
            />
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value as MistakeCategory)}
              className="rounded-xl border-2 border-[#142e32] bg-white px-3 py-2 text-xs font-bold"
            >
              <option value="edge-case">Trap: Edge Case Missed</option>
              <option value="concept-gap">Trap: Concept Gap</option>
              <option value="planning-skip">Trap: Skipped Paper Plan</option>
              <option value="syntax-memory">Trap: Syntax / API Slip</option>
              <option value="ai-crutch">Trap: Reached for AI Too Early</option>
            </select>
          </div>

          <input
            type="text"
            value={failed}
            onChange={(e) => setFailed(e.target.value)}
            placeholder="What went wrong?"
            className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={rule}
            onChange={(e) => setRule(e.target.value)}
            placeholder="1-line armor rule for next battle..."
            className="w-full rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs font-semibold"
          />
          <button
            type="button"
            disabled={topic.trim().length < 3 || rule.trim().length < 5}
            onClick={() => {
              playQuestClearSfx();
              onAddMistake(topic.trim(), cat, failed.trim() || 'Battle slip', rule.trim());
              setTopic('');
              setFailed('');
              setRule('');
            }}
            className="rpg-btn-gold inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Plus className="h-4 w-4" />
            Carve Rune &amp; Schedule Day+2 Retest
          </button>

          <div className="space-y-2.5 pt-2">
            {state.mistakes.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl border-2 p-4 text-xs ${
                  m.retestedCold
                    ? 'border-[#0b6b58] bg-[#e6f5ed]'
                    : 'border-[#142e32] bg-[#fffaf0]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#142e32]">{m.topic}</span>
                      <span className="rounded-md border border-[#142e32] bg-white px-2 py-0.5 font-pixel text-[9px]">
                        {m.category}
                      </span>
                    </div>
                    <div className="text-[#4a666a]">Trap: {m.whatFailed}</div>
                    <div className="font-bold text-[#0b6b58]">Armor Rule: {m.fixRule}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playQuestClearSfx();
                      onToggleMistakeRetested(m.id);
                    }}
                    className={
                      m.retestedCold
                        ? 'rounded-xl border-2 border-[#142e32] bg-[#a6e22e] px-2.5 py-1 font-pixel text-[9px] font-bold'
                        : 'rpg-btn-ghost shrink-0 px-2.5 py-1 text-[11px]'
                    }
                  >
                    {m.retestedCold ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="h-3 w-3 stroke-[3]" />
                        CONQUERED
                      </span>
                    ) : (
                      'Mark Retested'
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Save Scrolls & Secret Seal */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rpg-card p-6 space-y-4">
          <div className="font-pixel text-[10px] text-[#0b6b58]">
            🎒 SAVE SCROLLS &amp; LEGACY MIGRATION
          </div>
          <h3 className="text-lg font-extrabold text-[#142e32]">
            Export / Load Game Save (Mac ↔ Phone)
          </h3>
          <p className="text-xs font-medium leading-relaxed text-[#4a666a]">
            Save your entire expedition to a JSON Scroll anytime, or load your old ChatGPT <code className="font-bold text-[#142e32]">Summit29_practice.json</code> backup directly.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={exportJson}
              className="rpg-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs"
            >
              <Download className="h-4 w-4" />
              Export Save Scroll
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSfx();
                fileInputRef.current?.click();
              }}
              className="rpg-btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-xs"
            >
              <Upload className="h-4 w-4" />
              Load v2 or v1 Save
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>

          {statusMsg && (
            <p className="rounded-xl border-2 border-[#0b6b58] bg-[#e6f5ed] p-3 text-xs font-bold text-[#093d32]">
              ★ {statusMsg}
            </p>
          )}
        </div>

        <div className="rpg-card p-6 space-y-3">
          <div className="flex items-center gap-2 font-pixel text-[10px] text-[#5e2ca5]">
            <KeyRound className="h-4 w-4" />
            CAMP PRIVACY SEAL (OPTIONAL)
          </div>
          <p className="text-xs font-medium text-[#4a666a]">
            Lock your browser camp with a secret passphrase — no fragile <code className="font-bold">Summit29-key.txt</code> file to lose.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Secret passphrase (4+ chars)..."
              className="flex-1 rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] px-3 py-2 text-xs"
            />
            <button
              type="button"
              disabled={pinInput.trim().length < 4}
              onClick={handleSetPin}
              className="rpg-btn-gold px-4 py-2 text-xs"
            >
              {state.pinHash ? 'Update' : 'Seal'}
            </button>
          </div>
          {state.pinHash && (
            <div className="flex items-center justify-between pt-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  playClickSfx();
                  onLockNow();
                }}
                className="inline-flex items-center gap-1 text-[#9e6b00] hover:underline"
              >
                <ShieldAlert className="h-4 w-4" />
                Lock Camp Now
              </button>
              <button
                type="button"
                onClick={() => {
                  onReplaceState({ ...state, pinHash: undefined });
                  setStatusMsg('Camp privacy seal removed.');
                }}
                className="text-[#c0392b] hover:underline"
              >
                Remove Seal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
