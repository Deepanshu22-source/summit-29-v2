'use client';

import React, { useRef, useState } from 'react';
import { importLegacyV1Backup, sha256Hex, todayIso } from '@/lib/storage';
import { MistakeCategory, SummitState } from '@/types/summit';
import {
  CheckCircle2,
  Download,
  KeyRound,
  Plus,
  ShieldAlert,
  Upload,
} from 'lucide-react';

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
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Summit29_v2_backup_${todayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setStatusMsg('Exported full Summit 29 v2 backup JSON.');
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
        setStatusMsg('Restored Summit 29 v2 backup cleanly.');
        return;
      }
      if (parsed?.v === 1 && parsed.done) {
        const { next, importedCount } = importLegacyV1Backup(state, parsed);
        onReplaceState(next);
        setStatusMsg(`Imported ${importedCount} completed records from legacy Summit 29 v1 backup.`);
        return;
      }
      setStatusMsg('Unrecognized JSON backup format.');
    } catch {
      setStatusMsg('Could not parse JSON backup file.');
    }
  }

  async function handleSetPin() {
    if (pinInput.trim().length < 4) return;
    const hash = await sha256Hex(pinInput.trim());
    onReplaceState({ ...state, pinHash: hash });
    setPinInput('');
    setStatusMsg('Browser PIN lock enabled. No external .txt key file required!');
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Mistake Vault */}
      <div className="space-y-4 lg:col-span-7">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-amber-400">
              Engineering Mistake Vault
            </div>
            <h2 className="text-lg font-semibold text-white">
              Turn Every Bug Into a Permanent Rule ({state.mistakes.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic / Problem (e.g. SQL LEFT JOIN count)"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <select
              value={cat}
              onChange={(e) => setCat(e.target.value as MistakeCategory)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              <option value="edge-case">Edge Case Missed</option>
              <option value="concept-gap">Concept Gap</option>
              <option value="planning-skip">Skipped Paper Plan</option>
              <option value="syntax-memory">Syntax / API Slip</option>
              <option value="ai-crutch">Reached for AI Too Early</option>
            </select>
          </div>

          <input
            type="text"
            value={failed}
            onChange={(e) => setFailed(e.target.value)}
            placeholder="What went wrong?"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            type="text"
            value={rule}
            onChange={(e) => setRule(e.target.value)}
            placeholder="Prevention rule for next time..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <button
            disabled={topic.trim().length < 3 || rule.trim().length < 5}
            onClick={() => {
              onAddMistake(topic.trim(), cat, failed.trim() || 'Manual entry', rule.trim());
              setTopic('');
              setFailed('');
              setRule('');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Mistake &amp; Queue Day+2 Retest
          </button>

          <div className="space-y-2.5 pt-2">
            {state.mistakes.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 text-xs ${
                  m.retestedCold
                    ? 'border-slate-800 bg-slate-950/60 opacity-80'
                    : 'border-amber-500/30 bg-amber-950/15'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">{m.topic}</span>
                      <span className="rounded-full border border-slate-700 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {m.category}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">{m.createdAt}</span>
                    </div>
                    <div className="text-slate-400">Failed: {m.whatFailed}</div>
                    <div className="font-medium text-emerald-300">Rule: {m.fixRule}</div>
                  </div>
                  <button
                    onClick={() => onToggleMistakeRetested(m.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      m.retestedCold
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-200 hover:bg-emerald-500 hover:text-slate-950'
                    }`}
                  >
                    {m.retestedCold ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Retested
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

      {/* Right: Portable JSON Sync, v1 Importer & Optional PIN Lock */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Portable Sync &amp; Legacy Migration
          </div>
          <h3 className="text-base font-semibold text-white">
            Cross-Device Backup (Mac ↔ Phone) &amp; v1 Import
          </h3>
          <p className="text-xs leading-relaxed text-slate-400">
            Export a clean JSON snapshot before switching devices, or import an existing ChatGPT <code className="text-slate-200">Summit29_practice.json</code> file.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={exportJson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Import v2 or Legacy v1 JSON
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
            <p className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-200">
              {statusMsg}
            </p>
          )}
        </div>

        {/* Optional Passcode Gate */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sky-400">
            <KeyRound className="h-4 w-4" />
            Optional Private Passcode Gate
          </div>
          <p className="text-xs text-slate-400">
            Want privacy on a shared screen without juggling a fragile <code className="text-slate-300">Summit29-key.txt</code> file? Set a 4+ character passphrase.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Set or update passphrase (4+ chars)..."
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <button
              disabled={pinInput.trim().length < 4}
              onClick={handleSetPin}
              className="rounded-lg bg-sky-400 px-3.5 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
            >
              {state.pinHash ? 'Update' : 'Enable'}
            </button>
          </div>
          {state.pinHash && (
            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                onClick={onLockNow}
                className="inline-flex items-center gap-1 font-medium text-amber-300 hover:text-amber-200"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Lock Screen Now
              </button>
              <button
                onClick={() => {
                  onReplaceState({ ...state, pinHash: undefined });
                  setStatusMsg('Passcode gate removed.');
                }}
                className="text-slate-400 hover:text-rose-400"
              >
                Remove Passcode
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
